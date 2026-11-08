"""部分领取进度旁文件；保持 profile.json 原有字段与旧版可读性。"""
import hashlib
import json
from pathlib import Path


def _fingerprint(profile):
    return hashlib.sha256(json.dumps(profile, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode('utf-8')).hexdigest()


def _write(path, document):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(document, ensure_ascii=False, indent=2), encoding='utf-8')
    temporary.replace(path)


def save(path, profile):
    path = Path(path)
    document = json.loads(json.dumps(profile))
    growth = document.get('growth')
    claimed = growth.pop('auraClaimed', 0) if growth else 0
    # 先写旁文件，再更新 profile；旧 profile 不匹配时不会误用另一个阶段的计数。
    _write(path.with_name('growth-progress.json'), {'version': 1, 'profileHash': _fingerprint(document), 'auraClaimed': claimed})
    _write(path, document)


def load(path):
    path = Path(path)
    profile = json.loads(path.read_text(encoding='utf-8'))
    extra = path.with_name('growth-progress.json')
    if not extra.exists():
        return profile
    state = json.loads(extra.read_text(encoding='utf-8'))
    if not isinstance(state, dict) or set(state) != {'version', 'profileHash', 'auraClaimed'} or state['version'] != 1:
        raise ValueError('成长部分领取进度文件格式无效')
    claimed = state['auraClaimed']
    if type(claimed) is not int or not 0 <= claimed <= 2 or not isinstance(state['profileHash'], str):
        raise ValueError('成长部分领取计数无效')
    if state['profileHash'] != _fingerprint(profile):
        return profile  # 新局、切换构筑或旧版写入后，原有旁文件不再适用。
    if claimed:
        growth = profile.get('growth')
        if not growth or growth.get('stage') not in (1, 2) or claimed >= (2 if growth['stage'] == 1 else 3):
            raise ValueError('成长部分领取阶段不匹配')
        growth['auraClaimed'] = claimed
    return profile
