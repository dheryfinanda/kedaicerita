const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const worker=fs.readFileSync("worker.js","utf8");
const bankSource=fs.readFileSync("personality-assessments.js","utf8");
const workflow=fs.readFileSync("psych-tools-workflow.js","utf8");
const bankContext={window:{}};
vm.runInNewContext(bankSource,bankContext);
const bank=bankContext.window.PERSONALITY_ASSESSMENTS;
const start=worker.indexOf("const PERSONALITY_EXPLORATORY_CONFIGS = Object.freeze({");
const end=worker.indexOf("\nconst PERSONALITY_MODULE_IDS",start);
assert.notEqual(start,-1,"Worker exploratory scoring configuration must exist");
assert.notEqual(end,-1,"Worker module registry must follow its scoring configuration");
const configContext={};
vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.configs=PERSONALITY_EXPLORATORY_CONFIGS;",configContext);
const configs=configContext.configs;

test("frontend item banks and Worker scoring configuration stay dimensionally identical",()=>{
  assert.deepEqual(Object.keys(bank).sort(),Object.keys(configs).sort());
  for(const id of Object.keys(bank)){
    const instrument=bank[id],config=configs[id];
    assert.equal(instrument.items.length,config.itemCount,id+" item count");
    assert.equal(instrument.itemCount,config.itemCount,id+" declared count");
    const frontendDimensions=JSON.parse(JSON.stringify(instrument.dimensions.map(d=>d.id)));
    const workerDimensions=JSON.parse(JSON.stringify(config.dimensions.map(d=>d.id)));
    assert.deepEqual(frontendDimensions,workerDimensions,id+" dimension IDs");
    for(const dimension of config.dimensions){
      const positions=JSON.parse(JSON.stringify(instrument.items.map((item,index)=>item.dimension===dimension.id?index:-1).filter(index=>index>=0)));
      assert.deepEqual(positions,Array.from({length:dimension.count},(_,i)=>dimension.start+i),id+" "+dimension.id+" item positions");
      const reverse=positions.filter(index=>instrument.items[index].reverse===true).map(index=>index-dimension.start);
      assert.deepEqual(reverse,JSON.parse(JSON.stringify(dimension.reverse||[])),id+" "+dimension.id+" reverse-keyed items");
    }
  }
});

test("frontend and Worker produce identical descriptive scores for all six modules",()=>{
  for(const id of Object.keys(bank)){
    const config=configs[id];
    const answers=Array.from({length:config.itemCount},(_,i)=>(i%5)+1);
    const frontend=bankContext.window.scorePersonalityAssessment(id,answers);
    const backend=JSON.parse(JSON.stringify(config.dimensions.map(dimension=>{
      const values=answers.slice(dimension.start,dimension.start+dimension.count)
        .map((value,index)=>(dimension.reverse||[]).includes(index)?6-value:value);
      const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
      return {id:dimension.id,label:dimension.label,itemCount:values.length,mean:Number(mean.toFixed(2)),scorePercent:Math.round(((mean-1)/4)*100)};
    })));
    assert.deepEqual(JSON.parse(JSON.stringify(frontend.scores)),backend,id+" score parity");
  }
});

test("Menu 6 workflow styles use only the approved white, purple, and blue palette",()=>{
  const block=workflow.match(/style\.textContent = \[([\s\S]*?)\]\.join\(""/);
  assert.ok(block,"Menu 6 style block must exist");
  const colors=[...block[1].matchAll(/#([0-9a-fA-F]{3,8})\b/g)].map(match=>"#"+match[1].toLowerCase());
  const allowed=new Set(["#ffffff","#53275f","#445eb3"]);
  assert.ok(colors.length>0,"palette colors must be declared");
  assert.deepEqual([...new Set(colors.filter(color=>!allowed.has(color)))],[]);
});
