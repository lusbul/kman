'use strict';
const $=(s,root=document)=>root.querySelector(s);
const node=(tag,text,css)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(css)e.className=css;return e};
const prefix='kman-architecture-1:';
function read(key){try{return JSON.parse(localStorage.getItem(prefix+key))}catch{return null}}
function write(key,value){try{localStorage.setItem(prefix+key,JSON.stringify(value));return true}catch{return false}}
const done=new Set(read('done')||[]);
const years=window.ARCH_YEARS||[];
let year=0;
const picker=$('#year-picker'), modules=$('#units'), filter=$('#filter'), progress=$('#progress');
function markProgress(){
 const all=years[year].modules.reduce((a,m)=>a+m.topics.length,0);
 const n=[...done].filter(x=>x.startsWith(year+'-')).length;
 progress.textContent='Самоперевірка рівня: '+n+' із '+all;
}
function question(item,id,onCorrect){
 const group=node('fieldset',null,'question');
 group.append(node('legend',item.question));
 const opts=node('div',null,'options'), feedback=node('p',null,'feedback');
 feedback.setAttribute('role','status');feedback.setAttribute('aria-atomic','true');
 for(const [i,opt] of item.options.entries()){
  const b=node('button',opt);b.type='button';b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{
   const correct=i===item.correct;
   for(const other of opts.children){
    other.classList.remove('right-choice','wrong-choice');other.setAttribute('aria-pressed','false');
   }
   b.setAttribute('aria-pressed','true');b.classList.add(correct?'right-choice':'wrong-choice');
   feedback.textContent=correct?'Так. '+item.why:'Не зовсім. Спробуйте ще раз.';
   if(correct)onCorrect?.();
  });
  opts.append(b);
 }
 feedback.id='feedback-'+id;
 group.append(opts,feedback);
 return group;
}
function render(){
 if(!years.length){modules.textContent='Не вдалося завантажити зміст курсу.';return}
 const selected=years[year];picker.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===year)));
 const match=filter.value.trim().toLocaleLowerCase('uk');modules.replaceChildren();
 const desc=node('p',selected.summary,'section-intro');modules.append(desc);
 let visible=0;
 selected.modules.forEach((mod,j)=>{
  const topics=mod.topics.map((t,i)=>[t,i]).filter(([t])=>!match||[mod.title,t.title,t.what].join(' ').toLocaleLowerCase('uk').includes(match));
  if(!topics.length)return;
  const disclosure=node('details',null,'unit');disclosure.open=!!match||visible===0;
  disclosure.append(node('summary',(j+1)+'. '+mod.title));
  const content=node('div',null,'unit-body');content.append(node('p',mod.description));
  topics.forEach(([t,i])=>{
   const key=[year,j,i].join('-');
   const topic=node('details',null,'topic');
   const title=node('summary',(j+1)+'.'+(i+1)+' '+t.title+(done.has(key)?' ✓':''));
   topic.append(title);
   const body=node('div',null,'topic-body');body.append(node('p',t.what));
   body.append(node('p','Практика. '+t.practice,'practice'));
   body.append(question(t,key,()=>{done.add(key);write('done',[...done]);title.textContent=(j+1)+'.'+(i+1)+' '+t.title+' ✓';markProgress()}));
   topic.append(body);content.append(topic);
  });
  disclosure.append(content);modules.append(disclosure);visible++;
 });
 if(!visible)modules.append(node('p','Нічого не знайшлося в цьому році. Спробуйте інше слово або виберіть інший рівень.','empty'));
 markProgress();
}
years.forEach((y,i)=>{
 const b=node('button',y.title);b.type='button';
 if(y.hours)b.append(node('small',y.hours+' год'));
 b.addEventListener('click',()=>{year=i;filter.value='';render()});picker.append(b);
});
filter.addEventListener('input',render);
render();
for(const [i,g] of (window.ARCH_GALLERY||[]).entries()){
 const card=node('figure');const im=new Image();
 im.loading='lazy';im.decoding='async';im.src='img/'+g.id+'.webp';im.alt=g.alt;im.width=640;im.height=480;card.append(im);
 const cap=node('figcaption');cap.append(node('h3',g.title));
 cap.append(question(g,'photo-'+i));
 const details=node('details',null,'photo-credit');details.append(node('summary','Авторство і ліцензія'));
 const p=node('p');p.append(document.createTextNode(g.author+' · '));
 const source=node('a','Оригінал');source.href=g.commons;
 const lic=node('a',g.license);lic.href=g.license_url;
 p.append(source,document.createTextNode(' · '),lic,document.createTextNode(' · копію зменшено й перетворено у WebP, на сторінці кадровано.'));
 details.append(p);cap.append(details);card.append(cap);$('#gallery-items').append(card);
}
const fields=['place','problem','idea','evidence'].map(id=>document.getElementById(id));
const memo=read('journal')||{};
for(const f of fields){f.value=memo[f.id]||'';f.addEventListener('input',()=>{
 const result=write('journal',Object.fromEntries(fields.map(x=>[x.id,x.value])));
 $('#saved').textContent=result?'Збережено в браузері':'Браузер не дозволив зберегти записи. Скористайтеся друком.';
})}
const printout=$('#printout');
$('#print').addEventListener('click',()=>{
 if(!fields.some(f=>f.value.trim())){$('#saved').textContent='Спершу заповніть хоча б одне поле.';fields[0].focus();return}
 printout.replaceChildren(node('h2','Проєктний щоденник'),node('p','Архітектура та дизайн · Київська МАН'));
 for(const f of fields.filter(x=>x.value.trim()))printout.append(node('h3',f.labels[0].textContent),node('p',f.value));
 document.body.classList.add('print-journal');window.print();
});
window.addEventListener('afterprint',()=>document.body.classList.remove('print-journal'));
