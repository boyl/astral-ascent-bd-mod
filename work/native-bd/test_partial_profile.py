"""配置兼容：执行生产校验函数，不导入有原生运行时依赖的控制器。"""
import ast,copy,json
from pathlib import Path
source=Path(__file__).with_name('controller.py').read_text(encoding='utf-8')
node=next(n for n in ast.parse(source).body if isinstance(n,ast.FunctionDef) and n.name=='validate_profile')
namespace={'recipes':[None]*12}
exec(compile(ast.Module(body=[node],type_ignores=[]),'controller.py','exec'),namespace)
validate=namespace['validate_profile']
base={'selected':0,'mode':'growth','enabled':True,'appliedRun':1,'growth':{'run':1,'seed':123,'recipe':0,'stage':1,'available':4}}
assert validate(copy.deepcopy(base))==base
for stage,claimed in [(1,1),(2,1),(2,2)]:
 p=copy.deepcopy(base);p['growth'].update(stage=stage,auraClaimed=claimed)
 assert validate(json.loads(json.dumps(p)))==p
for stage,claimed in [(0,1),(1,0),(1,2),(2,3),(3,1),(4,1),(1,True),(2,1.5)]:
 p=copy.deepcopy(base);p['growth'].update(stage=stage,auraClaimed=claimed)
 try:validate(p)
 except ValueError:pass
 else:raise AssertionError((stage,claimed))
print('PASS: legacy growth profiles, persisted partial progress and invalid counters')

# 实际写盘/重读，同时确认 profile.json 仍满足旧版字段集合。
import tempfile
import growth_progress
with tempfile.TemporaryDirectory() as folder:
 path=Path(folder)/'profile.json'
 path.write_text(json.dumps(base),encoding='utf-8')
 assert growth_progress.load(path)==base
 for stage,claimed in [(1,1),(2,1),(2,2)]:
  p=copy.deepcopy(base);p['growth'].update(stage=stage,auraClaimed=claimed)
  growth_progress.save(path,p)
  disk=json.loads(path.read_text(encoding='utf-8'))
  assert 'auraClaimed' not in disk['growth']
  assert set(disk['growth'])==set(base['growth'])
  assert validate(growth_progress.load(path))==p
 # 新局/旧版覆盖原配置后，过期的旁文件不得串入新状态。
 next_run=copy.deepcopy(base);next_run['growth']['run']=2
 path.write_text(json.dumps(next_run),encoding='utf-8')
 assert growth_progress.load(path)==next_run
 growth_progress.save(path,base);assert growth_progress.load(path)==base
 extra=path.with_name('growth-progress.json');extra.write_text('{bad',encoding='utf-8')
 try:growth_progress.load(path)
 except json.JSONDecodeError:pass
 else:raise AssertionError('Corrupt sidecar must not be ignored')
print('PASS: real sidecar save/reload, unchanged legacy profile schema, stale and corrupt progress')
