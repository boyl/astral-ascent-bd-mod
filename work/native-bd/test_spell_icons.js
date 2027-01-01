// 模拟 2.8.0 图层内存，执行生产 spellIcons；图层步长 0x28960、空层头节点和长名称对象。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/runtime.js','utf8');
const memory=new Map(),bytes=new Map();
const at=address=>memory.get(address);
function put(address,value){memory.set(address,value);}
function putBytes(address,data){bytes.set(address,Buffer.from(data));}
function putText(address,text){putBytes(address,Buffer.from(text,'utf8'));}
function putDouble(address,value){const b=Buffer.alloc(8);b.writeDoubleLE(value);bytes.set(address,b);}
function putU64(address,value){const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(value));bytes.set(address,b);}
class Ptr{
 constructor(address){this.address=address;}
 add(offset){return new Ptr(this.address+offset);}
 equals(other){return other instanceof Ptr&&other.address===this.address;}
 isNull(){return this.address===0;}
 readPointer(){return new Ptr(at(this.address)||0);}
 readU64(){return {toNumber:()=>at(this.address)||0};}
 readU8(){const b=bytes.get(this.address);return b?b[0]:0;}
 readUtf8String(length){const b=bytes.get(this.address);return b?b.subarray(0,length).toString('utf8'):'';}
 readDouble(){const b=bytes.get(this.address);return b?b.readDoubleLE(0):0;}
}
const frame=0x100000,layers=0x200000,stride=0x28960,count=37;
let next=0x300000;
function layerBase(index){return layers+index*stride;}
function object(name,values,player=1,slot=1,current=0){
 const node=next,meta=next+0x100,data=next+0x200;next+=0x400;
 put(node+8,meta);put(node+0x38,data);put(data+0x880,0);putDouble(data+0x880,slot);putDouble(data+0x888,player);putDouble(data+0x8a8,current);
 putBytes(meta,[name.length<<1]);putText(meta+1,name);
 if(name==='obj_ui_spell_icon'){values.push({slot,player,current:new Ptr(data+0x8a8)});}
 return node;
}
function resetMemory(){memory.clear();bytes.clear();next=0x300000;}
function makeFrame(iconNodes,empty=false){
 put(frame+0x70,layers);put(frame+0x78,count);
 for(let i=0;i<count;i++){
  const base=layerBase(i),sentinel=base+0x10;
  if(empty){put(base+0x68,0);continue;}
  if(i!==17){put(base+0x68,sentinel);continue;}
  put(base+0x68,iconNodes[0]);
  for(let n=0;n<iconNodes.length;n++)put(iconNodes[n]+0x58,n+1<iconNodes.length?iconNodes[n+1]:sentinel);
 }
}
function iconsFor(ids){
 const values=[],nodes=[object('obj_ui_other',values,1,0,0)];
 for(let s=0;s<4;s++)nodes.push(object('obj_ui_spell_icon',values,1,s+1,ids[s]));
 nodes.push(object('obj_ui_spell_icon',values,2,1,999));
 // 长名称对象：flag 最低位为 1，长度位于 +8，文字指针位于 +16。
 const long=next,meta=next+0x100,buf=next+0x200;next+=0x400;
 put(long+8,meta);put(long+0x38,0);put(long+0x58,0);
 const longName='obj_ui_spell_icon'+' '.repeat(40);
 putBytes(meta,[1]);putU64(meta+8,longName.length);put(meta+16,buf);putText(buf,longName);
 return {values,nodes:[...nodes,long]};
}
const context=vm.createContext({requireFrame:()=>new Ptr(frame),t:(zh,en)=>en,Error,Number});
vm.runInContext(source.slice(source.indexOf('function spellIcons('),source.indexOf('function apply(')),context);
const ids=[101,102,103,104];resetMemory();const fixture=iconsFor(ids);makeFrame(fixture.nodes);
const icons=vm.runInContext('spellIcons()',context);
assert.deepEqual(Array.from(icons,p=>p.readDouble()),ids);
assert.equal(fixture.values.filter(v=>v.player===1).length,4);
// 其他图层必须真的为空（头等于本层哨兵）；步长错误会把未初始化内存读成空指针并报错。
makeFrame(fixture.nodes,true);
assert.throws(()=>vm.runInContext('spellIcons()',context),/Invalid spell icon object list/);
// 读到的任意对象不能离开本层链表；把最后一个节点的 next 改为空指针同样必须报错。
makeFrame(fixture.nodes);put(fixture.nodes[fixture.nodes.length-1]+0x58,0);
assert.throws(()=>vm.runInContext('spellIcons()',context),/Invalid spell icon object list/);
// 重复槽位或不完整四槽必须拒绝，不能返回部分图标。
resetMemory();const duplicateValues=[];
const duplicateNodes=[object('obj_ui_other',duplicateValues),object('obj_ui_spell_icon',duplicateValues,1,1,101),object('obj_ui_spell_icon',duplicateValues,1,1,102),object('obj_ui_spell_icon',duplicateValues,1,2,103),object('obj_ui_spell_icon',duplicateValues,1,3,104)];
makeFrame(duplicateNodes);
assert.throws(()=>vm.runInContext('spellIcons()',context),/Invalid or duplicate player spell icon/);
resetMemory();const partialValues=[];
const partialNodes=[object('obj_ui_other',partialValues),object('obj_ui_spell_icon',partialValues,1,1,101),object('obj_ui_spell_icon',partialValues,1,2,102),object('obj_ui_spell_icon',partialValues,1,3,103)];
makeFrame(partialNodes);
assert.throws(()=>vm.runInContext('spellIcons()',context),/Four spell icons are not ready/);
console.log('PASS: 2.8.0 37-layer 0x28960 traversal, empty layers, long names, null link, duplicate slot and partial icons');
