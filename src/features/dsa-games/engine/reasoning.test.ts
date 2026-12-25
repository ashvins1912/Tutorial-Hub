import { switchBank, switchLevels } from '../data/patternDrills';
import { switchTasks } from './coachDrills';
import { ALGORITHM_TUTOR_GUIDES } from '../../../data/algorithmTutorGuides';
import { ALGORITHMS_CATALOG } from '../../../data/algorithmsCatalog';
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMasteryCatalog } from './fullContentGameBuilder';
import { buildRounds, scoreKey, stages } from './reasoning';
import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';
import { patternDrills } from '../data/patternDrills';

test('Every mastery topic supports a complete session and replay', () => {
  const topics = buildMasteryCatalog();
  assert.ok(topics.length >= 370);
  for (const topic of topics)
    for (const variant of [0, 1, 5]) {
      const rounds = buildRounds(topic.id, variant);
      assert.equal(rounds.length, stages.length);
      for (const [i, r] of rounds.entries()) {
        const label = topic.id + ' / ' + i;
        assert.ok(r.rule && r.why?.trim() && r.prompt?.trim(), label);
        assert.doesNotMatch(JSON.stringify(r), /undefined|\[object Object\]/, label);
        if (i === 4) {
          assert.equal(r.answer, '');
          continue;
        }
        if (!r.options.length) {
          assert.equal(i, 3);
          assert.match(r.answer, /^-?\d+$/);
          continue;
        }
        assert.ok(r.options.length >= 2 && r.options.every((o) => o.trim()), label);
        assert.equal(new Set(r.options).size, r.options.length, label);
        assert.ok(r.options.includes(r.answer), label);
      }
    }
});
test('Every core pattern has a numeric trace and each problem has independent progress', () => {
  const keys = new Set<string>();
  assert.equal(DSA28_PATTERNS.length, 28);
  for (const p of DSA28_PATTERNS) {
    assert.ok(patternDrills[p.id]);
    p.problems.forEach((problem, i) => {
      const id = 'pattern:' + p.id;
      const rounds = buildRounds(id, i);
      assert.ok(rounds[2].prompt.includes(problem.title));
      assert.equal(rounds[2].answer, problem.keyIdea);
      assert.equal(rounds[3].options.length, 0);
      assert.ok(rounds[4].why.includes(problem.timeComplexity));
      const key = scoreKey(id, i);
      assert.ok(!keys.has(key), key);
      keys.add(key);
    });
  }
  assert.ok(keys.size >= 168);
});
test('Duplicate pairs and signed prefix totals agree with brute force', () => {
  const a = [3, 3, 3, 4],
    b = [1, -1, 1];
  const pairs = a.flatMap((x, i) => a.slice(i + 1).filter((y) => x + y === 6));
  const slices = b.flatMap((_, i) =>
    b.slice(i).map((_, j) => b.slice(i, i + j + 1).reduce((s, x) => s + x, 0)),
  );
  assert.equal(patternDrills['hashmap-hashset-lookup'][2], pairs.length);
  assert.equal(patternDrills['prefix-sum-difference-array'][2], slices.filter((x) => x === 1).length);
});

test('Constraint Switch has 44 additional linked problems and covers every pattern', () => {
  const catalog = new Set(buildMasteryCatalog().map(t => t.id));
  const old = new Set(DSA28_PATTERNS.flatMap(p => p.problems.map(q => Number(q.leetcodeNumber))));
  assert.equal(new Set(switchBank.map(q => q.url)).size,44);
  assert.equal(new Set(switchBank.map(q => q.number)).size,44);
  assert.deepEqual(new Set(switchBank.slice(8,36).map(c=>c.id)),new Set(DSA28_PATTERNS.map(p=>'pattern:'+p.id)));
  const visited: string[] = [];
  switchLevels.forEach((level,i) => {
    for (let j=0; j<level.sets; j++) {
      const tasks = switchTasks(i,j,0);
      assert.equal(tasks.length,8);
      assert.equal(new Set(tasks.map(t=>t.id)).size,4);
      for (let k=0;k<4;k++) {
        const c=switchBank[level.start+j*4+k];
        assert.ok(catalog.has(c.id),c.id);
        assert.ok(!old.has(c.number), c.title);
        assert.match(c.url,/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/(description\/)?$/);
        const [choice,trace] = tasks.slice(2*k,2*k+2);
        assert.deepEqual([choice.id,trace.id],[c.id,c.id]);
        assert.equal(new Set(choice.options).size,2);
        assert.ok(choice.options.includes(choice.answer) && choice.why && trace.why);
        assert.match(trace.answer,/^-?\d+$/);
        visited.push(c.title);
      }
    }
  });
  assert.equal(new Set(visited).size,44);
  assert.throws(()=>switchTasks(1,7,0));
});

test('Each algorithm defense uses the matching tutor and cost guidance',()=>{
  assert.equal(ALGORITHMS_CATALOG.length,113);
  for(const a of ALGORITHMS_CATALOG){
    const g=ALGORITHM_TUTOR_GUIDES[a.id];
    assert.equal(g.algorithmId,a.id);
    assert.ok(g.followUpTwists.length);
    g.followUpTwists.forEach((t,i)=>{
      const r=buildRounds('algo:'+a.id,i)[4];
      assert.ok(r.prompt.includes(t.question) && r.why.includes(t.invariantShift) && r.why.includes(t.complexityImpact),a.id);
    });
  }
});

test('Distinct pattern traces with reference counts for generated variants',()=>{
  const prompts=new Set<string>();
  for(const p of DSA28_PATTERNS){
    for(let i=0;i<p.problems.length;i++){
      const t=buildRounds('pattern:'+p.id,i)[3];
      prompts.add(t.prompt);
      if(!i)continue;
      const a=JSON.parse(t.prompt.match(/\[-?\d+(?:,-?\d+)*\]/)?.[0]??'[]') as number[];
      const sums=a.flatMap((_,j)=>a.slice(j).map((_,k)=>({length:k+1,total:a.slice(j,j+k+1).reduce((x,y)=>x+y,0)})));
      let expected: number;
      switch(p.id){
        case 'hashmap-hashset-lookup':expected=a.flatMap((x,j)=>a.slice(j+1).filter(y=>x+y===4)).length;break;
        case 'prefix-sum-difference-array':expected=sums.filter(x=>x.total===0).length;break;
        case 'two-pointers-opposite-ends':expected=a.length-1;break;
        case 'two-pointers-same-direction':expected=a.filter((v,j)=>a.slice(0,j).filter(x=>x===v).length<i).length;break;
        case 'fixed-sliding-window':expected=Math.max(...sums.filter(x=>x.length===i).map(x=>x.total));break;
        case 'dynamic-sliding-window':{
          const str=t.prompt.split(' in ')[1].slice(0,-1);
          expected=0;
          for(let l=0;l<str.length;l++)for(let r=l+1;r<=str.length;r++)
            if(new Set(str.slice(l,r)).size===r-l)expected=Math.max(expected,r-l);
          break;
        }
        case 'kadanes-algorithm':expected=Math.max(...sums.map(x=>x.total));break;
        case 'cyclic-sort':expected=1;while(a.includes(expected))expected++;break;
        case 'merge-intervals':expected=t.prompt.includes('half-open')?i+2:1;break;
        case 'matrix-traversal-simulation':expected=(i+2)*(i+3)-2*(i+2)-2*(i+1);break;
        case 'fast-slow-pointers':{
          const step=(x:number)=>x===i+3?2:x+1;
          let slow=0,fast=0;
          expected=0;
          do{ slow=step(slow);fast=step(step(fast));expected++; }while(slow!==fast);
          break;
        }
        case 'in-place-linked-list-reversal':{
          const list=[1,2,3,4,5,6,7,8];
          list.splice(1,i+1,...list.slice(1,i+2).reverse());
          expected=list[list.indexOf(2)+1];
          break;
        }
        case 'monotonic-stack':expected=a.findIndex(x=>x>a[0]);break;
        case 'monotonic-deque':expected=Math.max(...a.slice(1,i+3));break;
        case 'modified-binary-search':expected=a.filter(x=>x<=5).length;break;
        case 'binary-search-on-answer':expected=1;while(2*Math.floor(expected/2)<2*i+1)expected++;break;
        case 'top-k-elements-heap':expected=a.sort((x,y)=>y-x)[i-1];break;
        case 'two-heaps':a.sort((x,y)=>x-y);expected=(a[1]+a[2])/2;break;
        case 'k-way-merge':expected=[1,4,9,2,4,7,3,8].sort((x,y)=>x-y)[i+1];break;
        case 'tree-dfs':expected=[7,9,11,13,15][i-1];break;
        case 'tree-bfs':expected=[2,4,8,16,32][i-1];break;
        case 'trie-prefix-tree':expected=['a','ab','abc','abcd','abcde','abcdef','b'].filter(w=>w.startsWith('abcdef'.slice(0,i))).length;break;
        case 'graph-bfs-multi-source':{
          const end=2*i+5;
          expected=Math.max(...Array.from({length:end+1},(_,j)=>Math.min(j,end-j)));
          break;
        }
        case 'topological-sort':expected=[2,3,4,5,6][i-1];break;
        case 'union-find-disjoint-set':expected=[3,4,5,6,7][i-1];break;
        case 'shortest-path-weighted':expected=[-1,3,0,0,0][i-1];break;
        case 'backtracking':{
          expected=0;
          for(let mask=0;mask<2**(i+2);mask++)if(mask.toString(2).split('1').length===3)expected++;
          break;
        }
        case 'dynamic-programming':{
          const target=Number(t.prompt.match(/make (\d+)/)![1]);
          expected=0;
          for(let x=0;x<=target;x++)for(let y=0;y<=target;y++)for(let z=0;z<=target;z++)if(x+2*y+3*z===target)expected++;
          break;
        }
        default:throw new Error('Missing trace reference '+p.id);
      }
      assert.equal(Number(t.answer),expected,t.prompt);
    }
  }
  assert.equal(prompts.size,168);
});
