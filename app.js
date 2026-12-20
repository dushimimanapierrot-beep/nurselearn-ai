import {SCHEMA,createCard,reviewCard,dueCards,statistics,validateState,initialState,makeId} from './core.js';
const $=id=>document.getElementById(id);
const KEY='nurselearn.v1';
let state=initialState(), noteEdit=null, cardEdit=null, queue=[], position=0, sessionCorrect=0, revealed=false;
const views={dashboard:'Mes révisions',notes:'Mes cours',cards:'Flashcards',practice:'Révisions'};
function notify(message,error=false){$('status').textContent=message;$('status').dataset.error=String(error);}
function save(next,message){
  try{const clean=validateState(next);localStorage.setItem(KEY,JSON.stringify(clean));state=clean;render();if(message)notify(message);return true;}
  catch(e){notify('Enregistrement impossible : '+e.message,true);return false;}
}
try{const stored=localStorage.getItem(KEY);if(stored)state=validateState(JSON.parse(stored));}catch(e){notify('Impossible de charger la sauvegarde locale. Tu peux importer une sauvegarde valide.',true);}
function el(tag,cls,text){const item=document.createElement(tag);if(cls)item.className=cls;if(text!==undefined)item.textContent=text;return item;}
function button(text,handler,cls='secondary'){const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;}
function empty(container,msg){container.append(el('div','empty',msg));}
function go(name){if(!Object.hasOwn(views,name))name='dashboard';for(const key of Object.keys(views))$(key).hidden=key!==name;document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===name);if(b.dataset.view===name)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});$('breadcrumb').textContent=views[name];if(location.hash!=='#'+name)location.hash=name;render();}
function tileNote(n,small=false){
  const tile=el('article','note-tile');tile.append(el('div','note-icon','▤'),el('h3','',n.title),el('p','',n.content.length>155?n.content.slice(0,155)+'…':n.content));
  const actions=el('div','actions');actions.append(button('Ouvrir',()=>{go('notes');editNote(n);},'secondary'));
  if(!small){actions.append(button('Créer une carte',()=>{go('cards');editCard(null,n.title);}),button('Supprimer',()=>{if(confirm('Supprimer ce cours ? Ses cartes seront conservées.'))save({...state,notes:state.notes.filter(x=>x.id!==n.id)},'Cours supprimé.');},'quiet'));}
  tile.append(actions);return tile;
}
function editNote(n=null){noteEdit=n?.id??null;$('note-form-title').textContent=n?'Modifier le cours':'Ajouter un cours';$('note-title').value=n?.title??'';$('note-content').value=n?.content??'';$('note-file').value='';$('note-form').hidden=false;$('note-title').focus();}
function editCard(c=null,deck=''){cardEdit=c?.id??null;$('card-form-title').textContent=c?'Modifier la carte':'Ajouter une carte';$('card-deck').value=c?.deck??deck;$('card-question').value=c?.question??'';$('card-answer').value=c?.answer??'';$('card-form').hidden=false;$('card-deck').focus();}
function render(){
  const stats=statistics(state);$('metric-notes').textContent=stats.notes;$('metric-due').textContent=stats.due;$('metric-rate').textContent=stats.rate===null?'—':stats.rate+' %';$('hero-text').textContent=stats.due?stats.due+' carte(s) à revoir aujourd’hui.':'Aucune carte échue. Tu peux aussi revoir toutes tes cartes.';
  const sorted=[...state.notes].sort((a,b)=>b.createdAt-a.createdAt);
  for(const [id,items,small] of [['recent-notes',sorted.slice(0,4),true],['notes-list',sorted,false]]){const box=$(id);box.replaceChildren();if(!items.length)empty(box,'Aucun cours. Ajoute tes premières notes.');else items.forEach(n=>box.append(tileNote(n,small)));}
  const decks=[...new Set(state.cards.map(c=>c.deck))].sort();
  for(const id of ['card-filter','practice-deck']){const field=$(id),old=field.value;field.replaceChildren(new Option('Toutes les matières',''));decks.forEach(d=>field.append(new Option(d,d)));if(decks.includes(old))field.value=old;}
  renderCards();
}
function renderCards(){const box=$('cards-list');box.replaceChildren();const filter=$('card-filter').value;const cards=state.cards.filter(c=>!filter||c.deck===filter);if(!cards.length)empty(box,'Aucune carte dans cette matière. Crée une première question-réponse.');for(const c of cards){const item=el('article','card-tile');item.append(el('span','tag',c.deck),el('h3','',c.question),el('p','',c.answer));const actions=el('div','actions');actions.append(button('Modifier',()=>editCard(c)),button('Supprimer',()=>{if(confirm('Supprimer définitivement cette carte de tes révisions ?'))save({...state,cards:state.cards.filter(x=>x.id!==c.id)},'Carte supprimée.');},'quiet'));item.append(actions);box.append(item);}}
document.querySelectorAll('[data-view],[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.view??b.dataset.go)));
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
$('new-note').addEventListener('click',()=>editNote());$('cancel-note').addEventListener('click',()=>{$('note-form').hidden=true;});
$('note-file').addEventListener('change',async()=>{const f=$('note-file').files?.[0];if(!f)return;if(f.size>300000){notify('Fichier trop volumineux (300 Ko maximum).',true);return;}try{$('note-content').value=await f.text();if(!$('note-title').value)$('note-title').value=f.name.replace(/\.[^.]+$/,'').slice(0,100);}catch{notify('Lecture du fichier impossible.',true);}});
$('note-form').addEventListener('submit',e=>{e.preventDefault();const title=$('note-title').value.trim(),content=$('note-content').value.trim();const n={id:noteEdit??makeId(),title,content,createdAt:Date.now()};const notes=noteEdit?state.notes.map(x=>x.id===noteEdit?n:x):[n,...state.notes];if(save({...state,notes},'Cours enregistré.'))$('note-form').hidden=true;});
$('new-card').addEventListener('click',()=>editCard());$('cancel-card').addEventListener('click',()=>{$('card-form').hidden=true;});$('card-filter').addEventListener('change',renderCards);
$('card-form').addEventListener('submit',e=>{e.preventDefault();const deck=$('card-deck').value.trim(),question=$('card-question').value.trim(),answer=$('card-answer').value.trim();const existing=state.cards.find(c=>c.id===cardEdit);let c=createCard(deck,question,answer,Date.now(),cardEdit??makeId());if(existing)c={...existing,deck,question,answer};const cards=existing?state.cards.map(x=>x.id===cardEdit?c:x):[...state.cards,c];if(save({...state,cards},'Carte enregistrée.'))$('card-form').hidden=true;});
function sessionStep(){while(position<queue.length&&!state.cards.some(c=>c.id===queue[position]))position++;if(position>=queue.length){$('session').hidden=true;$('session-result').hidden=false;$('session-result').replaceChildren(el('h2','',queue.length?'Session terminée !':'Aucune carte à réviser'),el('p','',queue.length?sessionCorrect+' réponse(s) connue(s) sur '+queue.length+'. Les cartes échues restent disponibles pour une prochaine session.':'Crée des cartes ou coche « Inclure aussi les cartes non échues ».'));return;}
  const c=state.cards.find(c=>c.id===queue[position]);revealed=false;$('session-result').hidden=true;$('session').hidden=false;$('session-tag').textContent=c.deck;$('session-count').textContent=(position+1)+' / '+queue.length;$('session-progress').max=queue.length;$('session-progress').value=position;$('session-question').textContent=c.question;$('session-answer').textContent=c.answer;$('reveal').hidden=false;$('answer-box').hidden=true;$('reveal').focus();
}
$('start-session').addEventListener('click',()=>{queue=dueCards(state.cards,Date.now(),$('practice-deck').value,$('all-cards').checked).map(c=>c.id);position=0;sessionCorrect=0;sessionStep();});
$('reveal').addEventListener('click',()=>{revealed=true;$('reveal').hidden=true;$('answer-box').hidden=false;$('again').focus();});
function grade(known){if(!revealed)return;const id=queue[position];const c=state.cards.find(c=>c.id===id);if(!c){position++;sessionStep();return;}const cards=state.cards.map(x=>x.id===id?reviewCard(x,known):x);if(save({...state,cards})){sessionCorrect+=Number(known);position++;sessionStep();}}
$('again').addEventListener('click',()=>grade(false));$('known').addEventListener('click',()=>grade(true));
$('backup-button').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='nurselearn-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$('restore-button').addEventListener('click',()=>$('restore-file').click());
$('restore-file').addEventListener('change',async()=>{const f=$('restore-file').files?.[0];if(!f)return;try{if(f.size>15_000_000)throw new Error('Sauvegarde trop volumineuse.');const next=validateState(JSON.parse(await f.text()));if(confirm('Cette importation remplacera tes cours et cartes locaux. Continuer ?')){if(save(next,'Sauvegarde importée.')){queue=[];position=0;$('session').hidden=true;$('session-result').hidden=true;}}}catch(e){notify('Import impossible : '+e.message,true);}finally{$('restore-file').value='';}});
go(location.hash.slice(1));
