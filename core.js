// Pure data helpers. No network calls.
export const DAY = 86_400_000;
export const SCHEMA = 1;
export const makeId = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
export function createCard(deck, question, answer, now = Date.now(), id = makeId()) {
  return {id, deck: deck.trim(), question: question.trim(), answer: answer.trim(), due: now, streak: 0, interval: 0, attempts: 0, correct: 0};
}
export function reviewCard(card, known, now = Date.now()) {
  const streak = known ? card.streak + 1 : 0;
  const interval = known ? Math.min(60, Math.max(1, card.interval * 2)) : 0;
  return {...card, streak, interval, due: now + interval * DAY, attempts: card.attempts + 1, correct: card.correct + Number(known)};
}
export function dueCards(cards, now = Date.now(), deck = '', all = false) {
  return cards.filter(c => (!deck || c.deck === deck) && (all || c.due <= now)).sort((a,b) => a.due-b.due || a.question.localeCompare(b.question));
}
export function statistics(state, now = Date.now()) {
  let total=0, correct=0;
  for (const card of state.cards) { total+=card.attempts; correct+=card.correct; }
  return {notes:state.notes.length,due:dueCards(state.cards,now).length,total,correct,rate:total ? Math.round(correct/total*100) : null};
}
const str = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const integer = (v, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= 0 && v <= max;
export function validateState(input) {
  if (!input || input.version !== SCHEMA || !Array.isArray(input.notes) || !Array.isArray(input.cards) || input.notes.length>1000 || input.cards.length>10000) throw new Error('Format de sauvegarde invalide.');
  const notes=input.notes.map(n => {
    if (!n || !str(n.id,100)||!str(n.title,100)||!str(n.content,300000)||!integer(n.createdAt)) throw new Error('Cours invalide.');
    return {id:n.id,title:n.title,content:n.content,createdAt:n.createdAt};
  });
  const cards=input.cards.map(c => {
    if (!c || !str(c.id,100)||!str(c.deck,100)||!str(c.question,2000)||!str(c.answer,4000)||!integer(c.due)||!integer(c.streak)||!integer(c.interval,60)||!integer(c.attempts)||!integer(c.correct)||c.correct>c.attempts||c.streak>c.correct) throw new Error('Carte invalide.');
    return {id:c.id,deck:c.deck,question:c.question,answer:c.answer,due:c.due,streak:c.streak,interval:c.interval,attempts:c.attempts,correct:c.correct};
  });
  if (new Set(notes.map(n=>n.id)).size!==notes.length || new Set(cards.map(c=>c.id)).size!==cards.length) throw new Error('Identifiants en double.');
  return {version:SCHEMA,notes,cards};
}
export function initialState(now = Date.now()) {
  const title = 'Méthode de révision';
  return {version:SCHEMA,notes:[{id:'demo-note',title,content:'Le rappel actif consiste à essayer de retrouver une information de mémoire avant de consulter la réponse.\n\nLa répétition espacée consiste à revoir les notions à des intervalles progressivement plus longs.\n\nCette fiche de démonstration peut être modifiée ou supprimée.',createdAt:now}],cards:[
    createCard(title,'En quoi consiste le rappel actif ?','Essayer de retrouver une notion de mémoire avant de consulter la réponse.',now,'demo-1'),
    createCard(title,'Quel est le principe de la répétition espacée ?','Revoir une notion à des intervalles progressivement plus longs.',now,'demo-2'),
    createCard(title,'Que faire après une erreur pendant une révision ?','Vérifier la réponse, comprendre son erreur, puis revoir la notion.',now,'demo-3')
  ]};
}
