const groups={
 '1':()=>import('./research-foundations.mjs'),'2':()=>import('./research-foundations.mjs'),'3':()=>import('./research-foundations.mjs'),
 '4':()=>import('./research-arduino.mjs'),'5':()=>import('./research-arduino.mjs'),'6':()=>import('./research-car.mjs'),'7':()=>import('./research-projects.mjs')
};
const number=new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2});
const n=v=>number.format(v);
const letters=['А','Б','В','Г'];
const colors=['#007a66','#3958bb','#ad5a12','#723c9a'];
function e(type,text,attrs={}){
 const x=document.createElement(type);
 if(text!==undefined)x.textContent=text;
 for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);
 return x;
}
function add(parent,type,text,attrs){const x=e(type,text,attrs);parent.append(x);return x;}
function button(parent,label,fn,cls){const x=add(parent,'button',label,{type:'button',...(cls?{class:cls}:{})});x.addEventListener('click',fn);return x;}
function chart(where,values,opt){
 const svgNS='http://www.w3.org/2000/svg';
 const chart=document.createElementNS(svgNS,'svg');
 chart.setAttribute('viewBox','0 0 390 155');chart.setAttribute('role','img');
 chart.setAttribute('aria-label','Середні значення умов: '+values.map(([i,a])=>letters[i]+' '+n(a)).join('; '));
 const make=(tag,a)=>{const q=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(a))q.setAttribute(k,v);chart.append(q);return q;};
 const scale=Math.max(...values.map(([,k])=>k),0)-Math.min(...values.map(([,k])=>k),0)||1;
 const min=Math.min(...values.map(([,k])=>k),0),zero=48+(-min/scale)*235;
 const x=v=>48+(v-min)/scale*235;
 make('line',{x1:zero,x2:zero,y1:7,y2:values.length*41+4,stroke:'#aabbd1','stroke-width':2});
 values.forEach(([i,avg],j)=>{
   const top=10+41*j, here=x(avg);
   make('text',{x:18,y:top+21,'font-size':17,'font-weight':750,fill:'#142949'}).textContent=letters[i];
   make('rect',{x:Math.min(zero,here),y:top,width:Math.max(2,Math.abs(here-zero)),height:28,rx:5,fill:colors[i]});
   make('text',{x:294,y:top+20,'font-size':14,'font-weight':700,fill:'#142949'}).textContent=n(avg)+' '+(opt.unit||'');
 });
 where.replaceChildren(chart);
}
function dataUI(host,opts,stat,summary,chosen,feedback){
 const state=opts.options.map(()=>[]);
 const ctrl=add(host,'div',undefined,{class:'controls research-controls'});
 const lab=add(ctrl,'label','Умова ',{for:'research-condition'});const sel=add(lab,'select',undefined,{id:'research-condition'});
 opts.options.forEach(({label},i)=>add(sel,'option',letters[i]+' · '+label,{value:String(i)}));
 const start=button(ctrl,'Зняти показник',measure,'research-action');
 button(ctrl,'Почати заново',()=>{
   state.forEach(x=>x.length=0);
   start.disabled=false;stat.textContent='Дані скинуто. Зніміть показник у вибраній умові.';feedback.textContent='';chosen.textContent='';paint();
 });
 const wrap=add(host,'div',undefined,{class:'research-output'});
 const graphic=add(wrap,'div',undefined,{class:'research-chart'});graphic.hidden=true;
 const tablewrap=add(wrap,'div',undefined,{class:'research-table'});
 const table=add(tablewrap,'table');
 const cap=add(table,'caption','');
 const hdr=add(add(table,'thead'),'tr');
 ['Умова','Показники','Середнє'].forEach(x=>add(hdr,'th',x,{scope:'col'}));
 const body=add(table,'tbody');
 sel.addEventListener('change',()=>{
   const i=Number(sel.value);const k=state[i].length;
   start.disabled=k>=opts.options[i].values.length;
   stat.textContent=start.disabled?'Для цієї умови вже є всі показники. Виберіть іншу умову.':'Умова вибрана. Можна зняти наступний показник.';
 });
 function measure(){
   const i=Number(sel.value),o=opts.options[i],k=state[i].length;
   if(k===o.values.length)return;
   const v=o.values[k];state[i].push(v);
   stat.textContent=`${letters[i]}, спроба ${k+1}: ${n(v)} ${opts.unit||''}`.trim();
   start.disabled=state[i].length===o.values.length;
   feedback.textContent=o.feedback||'';
   paint();
   if(state.filter((x,j)=>x.length===opts.options[j].values.length).length>=2)chosen.textContent=opts.conclusion||'Порівняйте середні значення. Чи підтвердилася гіпотеза?';
 }
 function paint(){
   cap.textContent=`Змодельовані дані: ${opts.metric}${opts.unit?', '+opts.unit:''}`;
   body.replaceChildren();
   const av=[], lines=[];
   opts.options.forEach((o,i)=>{
     const tr=add(body,'tr');
     add(tr,'th',letters[i]+' · '+o.label,{scope:'row'});
     add(tr,'td',state[i].length?state[i].map(n).join(' · '):'—');
     const avg=state[i].length?state[i].reduce((a,b)=>a+b,0)/state[i].length:null;
     add(tr,'td',avg===null?'—':n(avg));
     if(avg!==null){av.push([i,avg]);lines.push(`${letters[i]} · ${o.label}: ${state[i].map(n).join(', ')}; середнє ${n(avg)}${opts.unit?' '+opts.unit:''}`);}
   });
   graphic.hidden=!av.length;
   if(av.length)chart(graphic,av,opts);
   summary.textContent=lines.length?opts.metric+' — змодельовані дані\n'+lines.join('\n'):'';
 }
 stat.textContent='Дані навчальні. Почніть з умови А, потім змініть умову.';
 paint();
}
function decisionUI(host,opts,stat,summary,chosen,feedback){
 const field=add(host,'fieldset',undefined,{class:'research-options'});
 add(field,'legend','Оберіть один варіант');
 opts.options.forEach(({label},i)=>{
   const row=add(field,'label',undefined,{class:'research-option'});
   add(row,'input',undefined,{type:'radio',name:'research-choice',value:String(i)});
   add(row,'span',label);
 });
 button(host,'Перевірити рішення',()=>{
   const opt=field.querySelector('input:checked');
   if(!opt){stat.textContent='Спочатку оберіть варіант.';return;}
   const i=Number(opt.value),good=i===opts.answer;
   stat.textContent=good?'Рішення підтверджено.':'Варто переглянути рішення. Спробуйте інший варіант.';
   feedback.textContent=opts.options[i].feedback||'';
   chosen.textContent=good?opts.conclusion||'':'';
   summary.textContent=good?opts.options[i].label+'\n'+feedback.textContent:'';
 },'research-action');
 field.addEventListener('change',()=>{feedback.textContent='';chosen.textContent='';summary.textContent='';stat.textContent='Варіант обрано. Перевірте рішення.';});
}
export async function openLab(topic,target){
 const load=groups[topic.module];if(!load)throw new Error('Немає розділу');
 const item=(await load()).default[topic.id];if(!item)throw new Error('Немає даних для '+topic.id);
 const extra=item.extra;
 target.replaceChildren();
 add(target,'p','Від гіпотези до висновку',{class:'kicker'});
 add(target,'h2','Міні-дослідження',{id:'research-title'});
 add(target,'p',item.question,{class:'research-question'});
 const h=add(target,'div',undefined,{class:'research-hypothesis'});
 add(h,'label',item.hypothesis,{for:'research-hypothesis'});
 const hypo=add(h,'input',undefined,{id:'research-hypothesis',type:'text',maxlength:'300',placeholder:'Мій прогноз…'});
 const key='kman-automation-hypothesis/'+topic.id;
 try{hypo.value=localStorage.getItem(key)||'';}catch{}
 hypo.addEventListener('input',()=>{try{localStorage.setItem(key,hypo.value);}catch{}});
 const list=add(target,'ol',undefined,{class:'research-steps'});item.steps.forEach(s=>add(list,'li',s));
 add(target,'p',item.record,{class:'research-record'});
 const trial=add(target,'div',undefined,{class:'research-trial',id:'research-practice'});
 add(trial,'p',extra.mode==='data'?'Друга практика · навчальна модель':'Друга практика · розбір ситуації',{class:'kicker'});
 add(trial,'h3',extra.title);
 add(trial,'p',extra.prompt);
 const work=add(trial,'div',undefined,{class:'research-work'});
 const stat=add(trial,'p','',{role:'status',class:'research-feedback'});
 const feedback=add(trial,'p','',{class:'research-feedback'});
 const chosen=add(trial,'p','',{class:'research-conclusion'});
 const summary=add(trial,'span','',{id:'research-summary',hidden:''});
 if(extra.mode==='data')dataUI(work,extra,stat,summary,chosen,feedback);
 else if(extra.mode==='decision')decisionUI(work,extra,stat,summary,chosen,feedback);
 else throw new Error('Невідомий вид другої практики');
 button(trial,'Додати матеріал у щоденник',()=>{
   const notes=document.querySelector('#notes'), vals=summary.textContent.trim(), h=hypo.value.trim(), info=document.querySelector('#saved');
   if(!notes)return;
   if(!vals&&!h){stat.textContent='Спочатку зробіть прогноз або виконайте вправу.';return;}
   const a=[h?'Гіпотеза: '+h:'',vals?'Друга практика: '+extra.title+'\n'+vals:''].filter(Boolean).join('\n');
   if(notes.value.includes(a)){stat.textContent='Цей матеріал уже в щоденнику.';return;}
   const next=[notes.value.trim(),a].filter(Boolean).join('\n\n');
   if(next.length>notes.maxLength){stat.textContent='У щоденнику бракує місця. Скоротіть наявний запис.';return;}
   notes.value=next;
   try{localStorage.setItem('kman-automation-notes/'+topic.id,next);info.textContent='Матеріал додано до щоденника та збережено на цьому пристрої.';}
   catch{info.textContent='Матеріал додано до щоденника. Для збереження надрукуйте або створіть PDF.';}
   notes.focus();
 });
 return item;
}
