import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCapstoneImplementationBlueprint, CAPSTONE_PROJECTS, getCapstoneProject, validateCapstoneProjectDefinition } from '../src/features/ai-academy/services/aiAcademyIndustryCapstones.ts';

test('all capstone project definitions have valid milestone graphs',()=>{
  for(const project of CAPSTONE_PROJECTS) assert.deepEqual(validateCapstoneProjectDefinition(project),[]);
});
test('rejects duplicate milestone ids and unknown dependencies',()=>{
  const project=getCapstoneProject('enterprise-rag');
  const duplicate={...project,milestones:[project.milestones[0],{...project.milestones[1],id:project.milestones[0].id}]};
  assert.ok(validateCapstoneProjectDefinition(duplicate).some(x=>x.includes('Duplicate milestone')));
  const unknown={...project,milestones:[{...project.milestones[0],dependsOn:['missing']}]};
  assert.ok(validateCapstoneProjectDefinition(unknown).some(x=>x.includes('Unknown milestone')));
});
test('rejects cyclic milestone dependencies',()=>{
  const project=getCapstoneProject('enterprise-rag');
  const cyclic={...project,milestones:[{...project.milestones[0],dependsOn:['answer']},{...project.milestones[1],dependsOn:['scope']},{...project.milestones[2],dependsOn:['ingest']}]};
  assert.ok(validateCapstoneProjectDefinition(cyclic).some(x=>x.includes('cycle')));
});
test('builds distinct repository trees and API contracts for all three industries',()=>{
  const rag=buildCapstoneImplementationBlueprint(getCapstoneProject('enterprise-rag'));
  const media=buildCapstoneImplementationBlueprint(getCapstoneProject('multimodal-support'));
  const agent=buildCapstoneImplementationBlueprint(getCapstoneProject('agent-ops'));
  assert.ok(rag.repositoryTree.some(x=>x.includes('retrieval')));
  assert.ok(rag.apiContracts.some(x=>x.path==='/api/v1/answers'));
  assert.ok(media.repositoryTree.some(x=>x.includes('media')));
  assert.ok(media.apiContracts.some(x=>x.path.includes('/approve')));
  assert.ok(agent.repositoryTree.some(x=>x.includes('planner')));
  assert.ok(agent.apiContracts.some(x=>x.path.includes('/approvals/')));
});
test('includes local-first fake services, test pyramid, security and recovery steps',()=>{
  const blueprint=buildCapstoneImplementationBlueprint(getCapstoneProject('agent-ops'));
  assert.ok(blueprint.localServices.some(x=>x.includes('fake model adapter')));
  assert.ok(blueprint.acceptanceSuite.some(x=>x.includes('Adversarial')));
  assert.ok(blueprint.securityControls.some(x=>x.includes('tenant')));
  assert.ok(blueprint.operationsRunbook.some(x=>x.includes('Rollback')));
  assert.ok(blueprint.environmentTemplate.some(x=>x.includes('AI_PROVIDER_MODE=fake')));
});
test('refuses to generate a blueprint from an invalid project definition',()=>{
  const project=getCapstoneProject('agent-ops');
  assert.throws(()=>buildCapstoneImplementationBlueprint({...project,milestones:[]}),/Invalid capstone definition/);
});
