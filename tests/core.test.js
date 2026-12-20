import test from 'node:test';
import assert from 'node:assert/strict';
import {DAY,createCard,reviewCard,dueCards,statistics,validateState,initialState} from '../core.js';
const now=1_000_000_000;
test('new card is due immediately and whitespace is trimmed',()=>{
  const card=createCard(' Anatomie ',' Question ',' Réponse ',now,'c1');
  assert.equal(card.deck,'Anatomie');assert.equal(card.question,'Question');assert.equal(card.due,now);assert.equal(card.attempts,0);
});
test('correct reviews grow intervals and incorrect ones reset',()=>{
  const card=createCard('A','Q','R',now,'c1');
  const first=reviewCard(card,true,now);assert.equal(first.due,now+DAY);assert.equal(first.correct,1);
  const second=reviewCard(first,true,now+DAY);assert.equal(second.interval,2);assert.equal(second.streak,2);
  const reset=reviewCard(second,false,now+3*DAY);assert.equal(reset.interval,0);assert.equal(reset.streak,0);assert.equal(reset.attempts,3);assert.equal(reset.correct,2);
  assert.equal(card.attempts,0);
});
test('interval capped at 60 days',()=>{let card=createCard('A','Q','R',now,'c');for(let i=0;i<20;i++)card=reviewCard(card,true,now);assert.equal(card.interval,60);});
test('filters due cards by date and deck without mutating input',()=>{
  const a=createCard('A','Q1','R',now,'a'),b=createCard('B','Q2','R',now+DAY,'b'),c=createCard('A','Q3','R',now,'c');
  assert.deepEqual(dueCards([b,a,c],now).map(x=>x.id),['a','c']);assert.deepEqual(dueCards([b,a,c],now,'B',true).map(x=>x.id),['b']);
});
test('statistics correctly handles empty and populated sessions',()=>{
  const s=initialState(now); assert.deepEqual(statistics(s,now),{notes:1,due:3,total:0,correct:0,rate:null});
  s.cards[0]=reviewCard(s.cards[0],true,now);s.cards[1]=reviewCard(s.cards[1],false,now);
  assert.equal(statistics(s,now).rate,50);assert.equal(statistics(s,now).due,2);
});
test('validated backup round trips and rejects invalid or duplicate records',()=>{
  const state=initialState(now);assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))),state);
  assert.throws(()=>validateState({version:2,notes:[],cards:[]}));
  assert.throws(()=>validateState({...state,cards:[state.cards[0],state.cards[0]]}));
  assert.throws(()=>validateState({...state,cards:[{...state.cards[0],attempts:1,correct:2}]}));
  assert.throws(()=>validateState({...state,notes:[{...state.notes[0],title:' '}]}));
});
test('unknown fields are dropped when importing backups',()=>{
  const state=initialState(now);state.cards[0].secret='irrelevant';assert.equal('secret' in validateState(state).cards[0],false);
});
