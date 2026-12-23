const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = { window:{} };
vm.runInNewContext(
  fs.readFileSync("instruments.js","utf8") + "\n" + fs.readFileSync("communication-instruments.js","utf8") + "\nglobalThis.__catalog = INSTRUMENTS;",
  context
);
const catalog = context.__catalog;
const scorer = context.window.InstrumentScoring;

const expectedIds = [
  "DERS-16","LEC-5","PCL-5","ACES","POLA-ASUH","BULLYING",
  "PANAS-20","WHO-5","PHQ-9","GAD-7","DASS-21","KONDISI-TERKINI-25","WHODAS-2-12",
  "EKSPLORASI-AFEK-15","EKSPLORASI-MOOD-16","EKSPLORASI-TEMPERAMEN-15",
  "EKSPLORASI-KEPRIBADIAN-15","EKSPLORASI-RELASI-15","EKSPLORASI-DUKUNGAN-16",
  "EKSPLORASI-INTERPERSONAL-16","EKSPLORASI-KELUARGA-16","EKSPLORASI-RENCANA-DUKUNGAN-16",
  "EKSPLORASI-RELASI-SEKSUAL-28","PK-KKI-01","PK-KK-02","PK-KD-03","PK-AK-04","PK-HKI-05","PK-PIR-06","PK-KKD-07"
];

function boundaryAnswers(id, useMax) {
  const instrument = catalog[id];
  const values = instrument.scale.map(option => option.value).sort((a,b)=>a-b);
  const value = useMax ? (id === "EKSPLORASI-RELASI-SEKSUAL-28" ? 3 : values[values.length-1]) : values[0];
  return instrument.type === "dual-parent"
    ? instrument.items.map(() => ({ibu:value,ayah:value}))
    : instrument.items.map(() => value);
}

test("all configured general instruments have an active guarded scorer and a non-empty response scale", () => {
  assert.ok(scorer && typeof scorer.scoreInstrument === "function");
  assert.deepEqual(Array.from(Object.keys(catalog)), expectedIds);
  for (const id of expectedIds) {
    assert.ok(Array.isArray(catalog[id].items) && catalog[id].items.length > 0, id + " item bank");
    assert.ok(Array.isArray(catalog[id].scale) && catalog[id].scale.length > 1, id + " response scale");
    assert.equal(typeof catalog[id].score, "function", id + " guarded score function");
  }
});

test("every instrument rejects unanswered items before scoring", () => {
  for (const id of expectedIds) {
    const answers = boundaryAnswers(id,false);
    if (id === "POLA-ASUH") answers[0].ibu = null;
    else answers[0] = null;
    const result = scorer.scoreInstrument(id,answers);
    assert.equal(result.ok,false,id + " must reject missing response");
    assert.equal(result.score,null,id + " must not produce partial score");
    assert.ok(result.validation.missingCount > 0,id + " missing count");
    const direct = catalog[id].score(answers);
    assert.equal(direct.scoringStatus,"incomplete",id + " direct scorer is guarded");
    assert.equal(direct.total,null,id + " direct scorer does not return partial total");
  }
});

test("every instrument rejects fractional and out-of-scale values instead of coercing or clamping them", () => {
  for (const id of expectedIds) {
    const min = Math.min(...catalog[id].scale.map(option=>option.value));
    const fractional = boundaryAnswers(id,false);
    if (id === "POLA-ASUH") fractional[0].ayah = min + 0.5;
    else fractional[0] = min + 0.5;
    assert.equal(scorer.scoreInstrument(id,fractional).ok,false,id + " fractional response");

    const outOfRange = boundaryAnswers(id,false);
    if (id === "POLA-ASUH") outOfRange[0].ibu = min - 1;
    else outOfRange[0] = min - 1;
    const rejected = scorer.scoreInstrument(id,outOfRange);
    assert.equal(rejected.ok,false,id + " out-of-range response");
    assert.ok(rejected.validation.invalidCount > 0,id + " invalid count");
  }
});

test("minimum and maximum scoring boundaries are stable for all configured instruments", () => {
  const expected = {
    "DERS-16": {min:16,max:80},
    "LEC-5": {minDirect:0,maxDirect:17},
    "PCL-5": {min:0,max:80},
    "ACES": {min:0,max:10},
    "POLA-ASUH": {minWarmth:0,maxWarmth:12},
    "BULLYING": {min:0,max:15},
    "PANAS-20": {minPositive:10,maxPositive:50,minNegative:10,maxNegative:50},
    "WHO-5": {min:0,max:100},
    "PHQ-9": {min:0,max:27},
    "GAD-7": {min:0,max:21},
    "DASS-21": {min:0,max:42},
    "KONDISI-TERKINI-25": {min:0,max:15},
    "WHODAS-2-12": {min:0,max:100}
  };
  for (const id of expectedIds) {
    const low = scorer.scoreInstrument(id,boundaryAnswers(id,false));
    const high = scorer.scoreInstrument(id,boundaryAnswers(id,true));
    assert.equal(low.ok,true,id + " minimum is scoreable");
    assert.equal(high.ok,true,id + " maximum is scoreable");
    const boundary = expected[id];
    if (id === "DERS-16") {
      assert.equal(low.score.total,boundary.min);
      assert.equal(high.score.total,boundary.max);
    } else if (id === "LEC-5") {
      assert.equal(low.score.directCount,boundary.minDirect);
      assert.equal(high.score.directCount,boundary.maxDirect);
    } else if (id === "PCL-5" || id === "ACES" || id === "BULLYING" || id === "PHQ-9" || id === "GAD-7") {
      assert.equal(low.score.total,boundary.min);
      assert.equal(high.score.total,boundary.max);
    } else if (id === "POLA-ASUH") {
      assert.equal(low.score.warmthIbu,boundary.minWarmth);
      assert.equal(high.score.warmthIbu,boundary.maxWarmth);
    } else if (id === "PANAS-20") {
      assert.equal(low.score.positiveAffect,boundary.minPositive);
      assert.equal(low.score.negativeAffect,boundary.minNegative);
      assert.equal(high.score.positiveAffect,boundary.maxPositive);
      assert.equal(high.score.negativeAffect,boundary.maxNegative);
      assert.equal(high.score.total,undefined,"PANAS subscales must not be combined into a total");
    } else if (id === "WHO-5" || id === "WHODAS-2-12") {
      assert.equal(low.score.total,boundary.min);
      assert.equal(high.score.total,boundary.max);
    } else if (id === "DASS-21") {
      assert.equal(low.score.dep,boundary.min);
      assert.equal(high.score.dep,boundary.max);
      assert.equal(high.score.anx,boundary.max);
      assert.equal(high.score.str,boundary.max);
    } else if (id === "KONDISI-TERKINI-25") {
      assert.equal(low.score.na,boundary.min);
      assert.equal(high.score.na,boundary.max);
    }
    assert.equal(low.score.scoringStatus,"scored",id + " minimum result status");
    assert.equal(high.score.scoringStatus,"scored",id + " maximum result status");
  }
});


test("Session 15 has 28 original inclusive exploratory items and omits not-applicable responses from domain averages",()=>{
  const id="EKSPLORASI-RELASI-SEKSUAL-28";
  const instrument=catalog[id];
  assert.equal(instrument.items.length,28);
  assert.equal(instrument.scale.length,5);
  assert.equal(instrument.allowNotApplicable,true);
  assert.deepEqual(Array.from(instrument.notApplicableIndexes),[20,21,22,23]);
  const answers=Array(28).fill(2);
  [20,21,22,23].forEach(index=>{answers[index]=4;});
  const result=scorer.scoreInstrument(id,answers);
  assert.equal(result.ok,true);
  assert.equal(result.score.domains.length,7);
  const sexual=result.score.domains.find(domain=>domain.name==="Kualitas pengalaman keintiman seksual");
  assert.equal(sexual.average,null);
  assert.equal(sexual.itemCount,0);
  assert.equal(sexual.notApplicableCount,4);
  assert.equal(result.score.total,undefined);
  const invalid=answers.slice();invalid[0]=4;
  assert.equal(scorer.scoreInstrument(id,invalid).ok,false);
  assert.match(result.score.interpretationNote,/belum tervalidasi|belum divalidasi|bukan diagnosis/i);
});

test("Session 14 communication scales use 20 items, five options, reverse keys and descriptive-only scoring",()=>{
  const ids=["PK-KKI-01","PK-KK-02","PK-KD-03","PK-AK-04","PK-HKI-05","PK-PIR-06","PK-KKD-07"];
  for(const id of ids){
    const instrument=catalog[id];
    assert.equal(instrument.items.length,20,id+" item count");
    assert.equal(instrument.scale.length,5,id+" scale count");
    assert.equal(instrument.exploratory,true,id+" exploratory flag");
    const result=scorer.scoreInstrument(id,Array(20).fill(3));
    assert.equal(result.ok,true,id+" accepts a complete response set");
    assert.equal(result.score.total,60,id+" midpoint answers produce descriptive total 60");
    assert.equal(result.score.domains.length,4,id+" reports four dimensions");
    assert.ok(result.score.domains.every(domain=>domain.total===15&&domain.range==="5–25"));
    assert.equal(result.score.scoringStatus,"scored");
    assert.equal(result.score.severity,"descriptive");
    assert.match(result.score.interpretationNote,/belum divalidasi secara psikometrik/);
    assert.match(result.score.level,/norma|ambang klinis|cut-off/i);
  }
});

test("PCL-5 cluster algorithm and WHO-5 suggested threshold are labelled as screening guidance", () => {
  const pcl = scorer.scoreInstrument("PCL-5",Array(20).fill(2)).score;
  assert.equal(pcl.provisionalClusterRuleMet,true);
  assert.equal(pcl.total,40);
  assert.equal(pcl.severity,"screen-positive");
  const whoLow = scorer.scoreInstrument("WHO-5",Array(5).fill(2)).score;
  const whoBoundary = scorer.scoreInstrument("WHO-5",[3,3,3,2,2]).score;
  assert.equal(whoLow.total,40);
  assert.equal(whoLow.severity,"screen-positive");
  assert.equal(whoBoundary.total,52);
  assert.equal(whoBoundary.severity,"descriptive");
});

test("extra answers are rejected and not silently ignored", () => {
  const answers = boundaryAnswers("PHQ-9",false);
  answers.push(0);
  const result = scorer.scoreInstrument("PHQ-9",answers);
  assert.equal(result.ok,false);
  assert.equal(result.validation.extraCount,1);
});

test("PANAS reports the two ten-item subscales separately and never combines them", () => {
  const positiveOnly = [5,1,5,1,5,1,1,1,5,5,1,5,1,5,1,5,5,1,5,1];
  const scored = scorer.scoreInstrument("PANAS-20",positiveOnly);
  assert.equal(scored.ok,true);
  assert.equal(scored.score.positiveAffect,50);
  assert.equal(scored.score.negativeAffect,10);
  assert.equal(scored.score.severity,"descriptive");
  assert.equal(scored.score.total,undefined);
  assert.match(scored.score.interpretationNote,/belum merupakan adaptasi psikometrik yang tervalidasi/);
});
