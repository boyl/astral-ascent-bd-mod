// 执行实际检查点准备/保存函数，验证未解锁字段不被序列化成数字或凭空新增。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/runtime.js','utf8');
class Field{constructor(type,value){this.type=type;this.value=value;}readU8(){return this.type;}add(){return this;}readDouble(){return this.value;}writeDouble(v){this.value=v;}}
let fields,saveCalls=0,snapshot;
const cached={value:'',add(){return this;},readPointer(){return this;}};
const pending=new Field(0,0);
const context=vm.createContext({L:{checkpointCount:1,checkpointObject:2,equipment:3,savePending:4},
 b:{add:r=>r===1?{readU32:()=>2}:cached},dictionary:()=>fields,text:p=>p.value,
 requireFrame:()=>({add:()=>pending}),Memory:{allocUtf8String:s=>s},
 assign:(p,s)=>p.value=s,checkpointSave:()=>saveCalls++,t:(zh,en)=>en,
 Number,Error,JSON});
vm.runInContext(source.slice(source.indexOf('class AuraSlotError'),source.indexOf('function equipAura')),context);
vm.runInContext(source.slice(source.indexOf('function prepareCheckpoint'),source.indexOf('let selected=')),context);
function setup(count){
 fields={};const data={P1_relic_3:'',other:'preserve',P2_relic_1:392};
 for(let s=1;s<=count;s++){fields['P1_relic_'+s]=new Field(0,100+s);data['P1_relic_'+s]=0;}
 if(count===2)fields.P1_relic_3=new Field(1,'');
 for(let s=1;s<=4;s++){
  fields['P1_spell_'+s]=new Field(0,104);data['P1_spell_'+s]=160;
  fields['P1_spell_'+s+'_modificators']=new Field(1,'0*0x*0x*0x*1000');data['P1_spell_'+s+'_modificators']='old';
 }
 snapshot={playerSpells:{data},unrelated:{progress:123}};cached.value=JSON.stringify(snapshot);pending.value=0;saveCalls=0;
}
for(let count=2;count<=5;count++){
 setup(count);vm.runInContext('saveEquipment(prepareCheckpoint())',context);
 const saved=JSON.parse(cached.value);
 assert.deepEqual(saved.unrelated,{progress:123});assert.equal(saved.playerSpells.data.P2_relic_1,392);
 for(let s=1;s<=count;s++)assert.equal(saved.playerSpells.data['P1_relic_'+s],100+s);
 for(let s=count+1;s<=5;s++)assert.equal(saved.playerSpells.data['P1_relic_'+s],s===3?'':undefined);
 assert.equal(pending.value,1);assert.equal(saveCalls,1);
}
setup(2);delete snapshot.playerSpells.data.P1_relic_2;cached.value=JSON.stringify(snapshot);
assert.throws(()=>vm.runInContext('prepareCheckpoint()',context),/checkpoint equipment field/);assert.equal(saveCalls,0);
setup(2);fields.P1_relic_3=new Field(1,'unexpected');
assert.throws(()=>vm.runInContext('prepareCheckpoint()',context),/Aura slot unavailable/);assert.equal(saveCalls,0);
console.log('PASS: partial checkpoint preservation, missing required field and unknown-type no-write');
