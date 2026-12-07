import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVerifiedCareerEvidence, CAREER_ROLES, buildProjectWalkthroughTemplate } from '../src/features/ai-academy/services/aiAcademyCareerEvidence.ts';

const sha='a'.repeat(40);
const capstone=(overrides={})=>({id:'ev-1',milestoneId:'m1',kind:'test_report',title:'CI report',uri:'https://example.com/report',commitSha:sha,owner:'reviewer',capturedAt:'2026-12-01T00:00:00.000Z',tenantId:'tenant-a',status:'verified',...overrides});
const assessment=(overrides={})=>({attemptId:'attempt-1',objectiveId:'rag.retrieval',passed:true,score:90,reviewStatus:'verified',reviewerId:'reviewer-1',...overrides});

test('role maps are defined for four distinct AI career paths',()=>{
 assert.deepEqual(CAREER_ROLES.map(x=>x.id),['ai-engineer','llm-application-engineer','ml-engineer','ai-platform-engineer']);
 assert.notDeepEqual(CAREER_ROLES[0].competencies,CAREER_ROLES[3].competencies);
});

test('verified capstone and reviewed passing assessment records create traceable evidence links',()=>{
 const result=buildVerifiedCareerEvidence('ai-engineer',[capstone()],[assessment()]);
 const rag=result.competencies.find(x=>x.id==='rag-engineering');
 assert.equal(rag.verified,true);
 assert.deepEqual(rag.evidence.map(x=>x.sourceId),['ev-1','attempt-1']);
 assert.equal(result.verifiedCompetencies,3);\n assert.deepEqual(result.competencies.filter(x=>x.verified).map(x=>x.id).sort(),['coding-quality','portfolio','rag-engineering']);
});

test('self-reported, pending, failed, unreviewed and malformed evidence never count',()=>{
 const result=buildVerifiedCareerEvidence('ai-engineer',[
  capstone({id:'draft',status:'draft'}),
  capstone({id:'bad-sha',commitSha:'abc'}),
  capstone({id:'unsafe',uri:'javascript:alert(1)'}),
 ],[
  assessment({attemptId:'pending',reviewStatus:'pending'}),
  assessment({attemptId:'failed',passed:false}),
  assessment({attemptId:'no-reviewer',reviewerId:undefined}),
 ]);
 assert.equal(result.verifiedCompetencies,0);
 assert.equal(result.evidenceCounts.rejectedCapstone,3);
 assert.equal(result.evidenceCounts.rejectedAssessment,3);
});

test('role-specific competency scope and missing evidence are explicit',()=>{
 const result=buildVerifiedCareerEvidence('ai-platform-engineer');
 assert.equal(result.verifiedPercentage,0);
 assert.ok(result.unverifiedCompetencies.includes('reliability'));
 assert.ok(result.disclaimer.includes('not a validated hiring score'));
});

test('project walkthrough covers problem, decisions, implementation, evaluation, security and operations',()=>{
 const prompts=buildProjectWalkthroughTemplate();
 assert.equal(prompts.length,7);
 for(const id of ['context','decisions','implementation','evaluation','security','operations','reflection']) assert.ok(prompts.some(x=>x.id===id));
});

test('unknown career role is rejected',()=>{
 assert.throws(()=>buildVerifiedCareerEvidence('unknown'),/Unsupported career role/);
});
