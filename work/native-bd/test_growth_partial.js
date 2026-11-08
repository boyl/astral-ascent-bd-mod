// 成长部分领取回归：五槽均为已知合法数字，只改变空槽数，不假设锁定字段表示。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/runtime.js','utf8');
const recipes=JSON.parse(fs.readFileSync(__dirname+'/recipes.json','utf8'));
class Field {
 constructor(value){this.value=value;}
 readU8(){return 0;} add(){return this;}
 readDouble(){return this.value;} writeDouble(value){this.value=value;}
}
let fields,events,saves,profiles;
const context=vm.createContext({recipes,L:{equipment:0},state:{},
 dictionary:()=>fields,requireFrame:()=>({}),Memory:{allocUtf8String:s=>s},
 refresh:()=>{},sameGrowthRun:()=>true,eligibility:()=>4,
 prepareCheckpoint:()=>({}),saveEquipment:()=>saves++,growthUI:()=>{},
 persist:()=>profiles.push(JSON.parse(JSON.stringify(context.growth))),
 notify:()=>{},send:m=>events.push(m),t:(zh,en)=>en,Number,Error});
context.auras=[];context.auraSlots=()=>{};context.auraAvailability=()=>{};
vm.runInContext(source.slice(source.indexOf('class AuraSlotError'),source.indexOf('function equipAura')),context);
vm.runInContext('var enabled=true,growth=null;',context);
vm.runInContext(source.slice(source.indexOf('function prepareGambit('),source.indexOf('function notify(')),context);
function reset(stage,empty){
 fields=Object.fromEntries([1,2,3,4,5].map(s=>['P1_relic_'+s,new Field(s<=empty?0:144)]));
 events=[];saves=0;profiles=[];context.growth={run:1,seed:123,recipe:0,stage,available:4};
}
// 只有一个空槽时应领取一件，保留余项；当前实现会完全不发放，回归应在此失败。
reset(1,1);vm.runInContext('claim()',context);
assert.equal(fields.P1_relic_1.value,recipes[0].auras[0],
 'one empty slot must receive the first pending aura');
assert.equal(context.growth.stage,1,'incomplete stage must not advance');
assert.equal(context.growth.auraClaimed,1,'partial progress must be persisted');
assert.equal(saves,1);
// 没有空槽时不能消耗或重复发放奖励。
const snapshot=JSON.stringify(fields),progress=JSON.stringify(context.growth);
vm.runInContext('claim()',context);
assert.equal(JSON.stringify(fields),snapshot);assert.equal(JSON.stringify(context.growth),progress);
assert.equal(saves,1);
// 模拟控制器将旧进度写盘、重读后恢复；腾出一槽后领取第二件而不是重复第一件。
context.growth=JSON.parse(JSON.stringify(profiles.at(-1)));
fields.P1_relic_2.value=0;vm.runInContext('claim()',context);
assert.equal(fields.P1_relic_2.value,recipes[0].auras[1]);
assert.equal(context.growth.stage,2);assert.equal(context.growth.auraClaimed||0,0);
// 三件阶段逐件领取，直到最后一件才推进。
reset(2,1);
for(let i=0;i<3;i++){
 fields.P1_relic_1.value=0;vm.runInContext('claim()',context);
 assert.equal(fields.P1_relic_1.value,recipes[0].auras[2+i]);
 assert.equal(context.growth.stage,i===2?3:2);
 context.growth=JSON.parse(JSON.stringify(profiles.at(-1)));
}
assert.equal(saves,3);
// 原来的批量领取不应变化。
for(const [stage,count] of [[1,2],[2,3]]){
 reset(stage,count);vm.runInContext('claim()',context);
 const expected=stage===1?recipes[0].auras.slice(0,2):recipes[0].auras.slice(2);
 assert.deepEqual(expected.map((_,i)=>fields['P1_relic_'+(i+1)].value),expected);
 assert.equal(context.growth.stage,stage+1);assert.equal(saves,1);
}
console.log('PASS: partial growth rewards, no-space retry, reload and full batches');
