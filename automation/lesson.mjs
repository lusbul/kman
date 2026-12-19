import {topics,lessonURL} from './catalog.mjs';
const $=s=>document.querySelector(s);
const id=new URLSearchParams(location.search).get('t')??'';
const index=topics.findIndex(t=>t.id===id);
const pages=[()=>import('./foundations.mjs'),()=>import('./foundations.mjs'),()=>import('./foundations.mjs'),()=>import('./arduino.mjs'),()=>import('./arduino.mjs'),()=>import('./car.mjs'),()=>import('./projects.mjs')];
function nav(t,direction){if(!t)return;const a=document.createElement('a');a.href=lessonURL(t.id);a.className='btn';a.textContent=direction==='left'?`← ${t.id.replace('-','.')} ${t.title}`:`${t.id.replace('-','.')} ${t.title} →`;$('#siblings').append(a);}
function printContent(){const notes=$('#notes').value.trim();$('#print-text').textContent=notes||'Висновок ще не додано.';const values=[...$('#exercise').querySelectorAll('.result,[role=status]')].filter(e=>!e.hidden&&e.textContent.trim()).map(e=>e.textContent.trim());const rt=$('#research-summary')?.textContent.trim();if(rt)values.push(rt);$('#print-result').textContent=[...new Set(values)].join('\n');$('#print-result-head').hidden=!values.length;}
async function show(){
 if(index<0){$('#load').textContent='Такої теми немає. Відкрийте потрібну тему з програми.';return;}
 const t=topics[index];
 const v=(await pages[t.module-1]()).default[id];
 if(!v||typeof v.mount!=='function')throw new Error('missing lesson: '+id);
 document.title=`${v.title} · Київська МАН`;
 $('#return').href=`index.html#module-${t.module}`;
 $('#part').textContent=`Розділ ${t.module}. ${t.section}`;
 $('#art').src=`assets/${id}.webp`;
 $('#art').alt=`Тематична ілюстрація: ${t.title}`;
 $('#label').textContent=`Тема ${id.replace('-','.')}`;
 for(const field of ['title','goal','task','hint','reflect'])$(`#${field}`).textContent=v[field];
 for(const line of v.theory){const p=document.createElement('p');p.textContent=line;$('#theory').append(p);}
 $('#lesson').hidden=false;
 const dispose=v.mount($('#exercise'));if(typeof dispose==='function')window.addEventListener('pagehide',ev=>{if(!ev.persisted)dispose();});
 $('#load').hidden=true;
 import('./research.mjs').then(r=>r.openLab(t,$('#research'))).catch(e=>{
   console.error(e);$('#research').querySelector('[role=status]').textContent='Міні-дослідження не завантажилось. Оновіть сторінку.';
 });
 const key=`kman-automation-notes/${id}`;
 try{$('#notes').value=localStorage.getItem(key)||'';}catch{}
 $('#record').addEventListener('submit',e=>{e.preventDefault();try{localStorage.setItem(key,$('#notes').value);$('#saved').textContent='Висновок збережено на цьому пристрої.';}catch{$('#saved').textContent='Браузер не зберіг висновок. Можна надрукувати його або зберегти як PDF.';}});
 $('[data-print]').addEventListener('click',()=>{printContent();window.print();});
 window.addEventListener('beforeprint',printContent);
 nav(topics[index-1],'left');nav(topics[index+1],'right');
}
show().catch(e=>{console.error(e);$('#lesson').hidden=true;$('#load').textContent='Тему не вдалося відкрити. Оновіть сторінку або поверніться до програми.';});
