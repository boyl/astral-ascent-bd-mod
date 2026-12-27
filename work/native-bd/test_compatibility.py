"""针对真实 EXE 的离线兼容边界回归；不会启动或修改游戏。"""
import json
import hashlib
import re
import struct
import sys
import unittest
from pathlib import Path
import compatibility


class NativeCompatibilityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.image = Path(sys.argv[1]).read_bytes()
        cls.spec = json.loads(Path(__file__).with_name('compatibility.json').read_text(encoding='utf-8'))
        pe = struct.unpack_from('<I', cls.image, 0x3c)[0]
        optional_size = struct.unpack_from('<H', cls.image, pe + 20)[0]
        cls.text_header = pe + 24 + optional_size
        cls.text_raw = struct.unpack_from('<I', cls.image, cls.text_header + 20)[0]
        cls.text_size = struct.unpack_from('<I', cls.image, cls.text_header + 16)[0]

    def pattern(self, name):
        anchor = self.spec['anchors'][name]
        raw = bytes.fromhex(anchor['bytes'])
        pattern = b''.join(re.escape(bytes([v])) if fixed == '1' else b'.' for v, fixed in zip(raw, anchor['mask']))
        return anchor, raw, re.compile(pattern, re.DOTALL)

    def test_real_layout(self):
        result = compatibility.resolve_image(self.image)
        fixtures = {
            # 2026-12-27：2.8.0 本机 EXE，19 个锚点唯一命中并经函数表/代码语义核对。
            '8db495ae87066480f40cd333a98a943f641541fd32c5089678a8d74475cf755c':
                (0x152bcb0, 0x3444f70, 0xc8046a0, 0x1c4980),
        }
        fingerprint = hashlib.sha256(self.image).hexdigest()
        self.assertIn(fingerprint, fixtures, '新 EXE 需要独立核对测试预期；运行时不按指纹拦截')
        self.assertEqual(tuple(result[k] for k in ('refresh', 'runStart', 'equipment', 'runField')), fixtures[fingerprint])

    def test_unrelated_executable_change_remains_compatible(self):
        self.assertEqual(compatibility.resolve_image(self.image + b'UNRELATED_FILE_CONTENT_CHANGE'), compatibility.resolve_image(self.image))

    def test_missing_interface_fails(self):
        anchor, _, pattern = self.pattern('refresh')
        changed = bytearray(self.image)
        match = pattern.search(changed, self.text_raw, self.text_raw + self.text_size)
        changed[match.start()] ^= 0xff
        with self.assertRaisesRegex(compatibility.CompatibilityError, 'refresh'):
            compatibility.resolve_image(changed)

    def test_ambiguous_interface_fails(self):
        _, raw, _ = self.pattern('refresh')
        changed = bytearray(self.image)
        changed[self.text_raw + 0x2000:self.text_raw + 0x2000 + len(raw)] = raw
        with self.assertRaisesRegex(compatibility.CompatibilityError, '歧义.*refresh'):
            compatibility.resolve_image(changed)

    def test_call_into_middle_of_function_fails(self):
        anchor, _, pattern = self.pattern('assign')
        changed = bytearray(self.image)
        match = pattern.search(changed, self.text_raw, self.text_raw + self.text_size)
        offset = match.start() + anchor['instructionOffset'] + anchor['operandOffset']
        displacement = struct.unpack_from('<i', changed, offset)[0]
        struct.pack_into('<i', changed, offset, displacement + 1)
        with self.assertRaisesRegex(compatibility.CompatibilityError, '完整函数.*assign'):
            compatibility.resolve_image(changed)


if __name__ == '__main__':
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(NativeCompatibilityTests))
    sys.exit(0 if result.wasSuccessful() else 1)
