import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lexicalRecall} from '../../api/services/memoryLexical.js';
import { setupTempCwd } from './setup.js';
test('old specific facts can be recalled without copying the entire enlarged memory pool',()=>{
 const old={text:'用户去年在腾冲旅游，住过温泉酒店',at:1};
 const recent={text:'用户今天工作很累',at:1000};
 assert.deepEqual(lexicalRecall([old,recent],'上次腾冲旅游的温泉酒店还记得吗',4),[old]);
 assert.deepEqual(lexicalRecall([old,recent],'你在吗',4),[]);
 assert.deepEqual(lexicalRecall([old,recent],'今天怎么样',4),[]);
});

test('a cold embedding model finds an expired plan only for its owner and character', async () => {
  setupTempCwd();
  const { longMemoryStore } = await import('../../api/services/longMemory.js');
  const { recallMemories } = await import('../../api/services/memoryRecall.js');
  const text = 'Meet by the lavender garden';
  longMemoryStore.addFacts('owner', [{ text, kind: 'plan', date: '2025-01-01' }], 60, 'friend');
  const lookup = (owner: string, character: string) => recallMemories(owner, character, 'lavender', '2026-01-01');
  const result = await lookup('owner', 'friend');
  assert.deepEqual(result?.facts.map(fact => fact.text), [text]);
  assert.equal(result?.hasStale, true);
  assert.equal(await lookup('other', 'friend'), null);
  assert.equal(await lookup('owner', 'other'), null);
});
test('English exact topic matching is bounded and a supplied isolated pool cannot leak another character',()=>{
 const facts=Array.from({length:20},(_,i)=>({text:`Favourite lavender garden ${i}`,at:i}));
 assert.equal(lexicalRecall(facts,'Lavender',4).length,4);
 assert.equal(lexicalRecall(facts,'You remember that?',4).length,0);
});
