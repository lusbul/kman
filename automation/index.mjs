import {modules,topics,lessonURL} from './catalog.mjs';
const grid=document.querySelector('#chapters');
grid.innerHTML=modules.map(([title,desc],i)=>{
 const n=i+1, list=topics.filter(t=>t.module===n);
 return `<article class="chapter" id="module-${n}"><header><div><p class="kicker">Розділ ${n} · ${list.length} ${list.length===2||list.length===3?'теми':'тем'}</p><h3>${title}</h3><p>${desc}</p></div><img loading="lazy" src="assets/${list[0].id}.webp" width="450" height="338" alt=""></header><ul>${list.map(t=>`<li data-search="${t.title.toLocaleLowerCase('uk-UA')}"><a href="${lessonURL(t.id)}"><span>${t.id.replace('-','.')}</span><span>${t.title}</span><span aria-hidden="true">→</span></a></li>`).join('')}</ul></article>`;
}).join('');
const filter=document.querySelector('#filter');
const stat=document.querySelector('#matches');
const norm=s=>s.normalize('NFC').toLocaleLowerCase('uk-UA').replace(/[\u2019\u02bc']/gu,'').trim();
filter.addEventListener('input',()=>{
 const f=norm(filter.value);let count=0;
 for(const group of grid.children){
   const moduleMatch=norm(group.querySelector('h3').textContent).includes(f);
   let show=0;
   for(const item of group.querySelectorAll('li')){item.hidden=!moduleMatch&&!norm(item.dataset.search).includes(f);if(!item.hidden)show++;}
   group.hidden=!show;count+=show;
 }
 stat.hidden=!f;
 stat.textContent=count?`Знайдено тем: ${count}.`:'Нічого не знайдено. Спробуйте інше слово.';
});
