"""测试专用 DLL 驱动生产手柄处理器；无需游戏或全局按键。"""
import ctypes as C,json
from pathlib import Path
dll=C.CDLL(str(Path(__file__).resolve().parents[1]/'ui-fixture/astral_bd_overlay.dll'))
dll.BDUIState.restype=C.c_char_p
dll.BDAura(144,b'test',b'test',1,0)
dll.BDRecipe(0,b'test',b'test')
def slot():return json.loads(dll.BDUIState())['slot']
def press(button):
 dll.BDTestPadInput(0);dll.BDTestPadInput(button)
for count in range(2,6):
 dll.BDAuraAvailability((1<<count)-1);dll.BDTestPage(1)
 start=slot()
 visited=[]
 for _ in range(count):
  press(8);visited.append(slot())
 assert sorted(visited)==list(range(1,count+1)),visited
 assert slot()==start
 press(4);assert 1<=slot()<=count
 press(0x1000);assert dll.BDCommand()==0x400000+(slot()-1)*1024+144
 press(0x8000);assert dll.BDCommand()==0x400000+(slot()-1)*1024
 dll.BDTestPage(2);press(0x4000)
 assert dll.BDCommand()==(0x500000 if count==5 else 0)
dll.BDAuraAvailability(0)
for page in (0,1,2):
 dll.BDTestPage(page)
 for button in (0x1000,0x8000,0x4000):
  # BD 页 Y 是切换语言，并非装备动作。
  if button==0x8000 and page!=1:continue
  press(button);assert dll.BDCommand()==0,(page,button)
dll.BDAuraAvailability(3);dll.BDTestPage(0);press(0x1000)
assert dll.BDCommand()==1
print('PASS: controller skips unavailable slots, wraps within capacity and blocks unavailable actions')
