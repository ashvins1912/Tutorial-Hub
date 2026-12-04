import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateWilsonInterval, evaluateRetrievalRanking, validateEvaluationDataset, validateEvaluationManifest, validateStructuredOutput } from '../src/features/ai-academy/services/aiAcademyTestingPatterns.ts';

const dataset={id:'golden',version:'1.0.0',sourceDescription:'Synthetic fixture',purpose:'Regression test',consentBasis:'Synthetic only',cases:[{id:'q1',query:'Question?',expectedFacts:['fact'],relevantDocumentIds:['d1'],risk:'high'}]};
test('validates versioned evaluation dataset provenance and stable case identity',()=>{
  assert.deepEqual(validateEvaluationDataset(dataset),[]);
  assert.ok(validateEvaluationDataset({...dataset,version:'latest',cases:[...dataset.cases,dataset.cases[0]]}).some(x=>x.includes('semantic version')));
  assert.ok(validateEvaluationDataset({...dataset,consentBasis:'',cases:[]}).length>=2);
});
test('strict structured output rejects missing, wrong-type and unexpected fields',()=>{
  const schema={required:{answer:'string',score:'number',citations:'array' as const},allowAdditionalProperties:false};
  assert.deepEqual(validateStructuredOutput({answer:'ok',score:0.8,citations:[]},schema),[]);
  assert.ok(validateStructuredOutput({answer:3,score:NaN,citations:{},extra:true},schema).length>=4);
  assert.ok(validateStructuredOutput(null,schema).length>0);
});
test('Wilson interval is bounded and wider for smaller samples',()=>{
  const small=calculateWilsonInterval(7,8),large=calculateWilsonInterval(700,800);
  assert.ok(small.lower>=0&&small.upper<=1);
  assert.ok((small.upper-small.lower)>(large.upper-large.lower));
  assert.throws(()=>calculateWilsonInterval(2,0),/positive sample size/);
});
test('retrieval metrics reward relevant documents near the top and deduplicate IDs',()=>{
  const good=evaluateRetrievalRanking(['d1','d2'],['d1','d2','d3'],3);
  const poor=evaluateRetrievalRanking(['d1','d2'],['d3','d1','d2'],3);
  assert.equal(good.precisionAtK,2/3);
  assert.equal(good.recallAtK,1);
  assert.equal(good.reciprocalRank,1);
  assert.ok(good.ndcgAtK>poor.ndcgAtK);
  assert.equal(evaluateRetrievalRanking(['d1'],['d1','d1'],3).precisionAtK,1/3);
  assert.throws(()=>evaluateRetrievalRanking(['d1'],['d1'],0),/positive integer/);
});
test('manifest requires versioned provenance and deterministic seed',()=>{
  const manifest={runId:'r1',datasetId:'d1',datasetVersion:'1.0.0',commitSha:'a1b2c3d',modelVersion:'fake-v1',promptVersion:'p1',configFingerprint:'cfg1',seed:42};
  assert.deepEqual(validateEvaluationManifest(manifest),[]);
  assert.ok(validateEvaluationManifest({...manifest,commitSha:'not-a-sha',seed:-1}).length>=2);
});
