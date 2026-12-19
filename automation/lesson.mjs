import {topics,lessonURL} from './catalog.mjs';
const $=s=>document.querySelector(s);
const id=new URLSearchParams(location.search).get('t')??'';
const index=topics.findIndex(t=>t.id===id);
const approvedResources={
  "2-1": [
    "https://phet.colorado.edu/uk/simulations/circuit-construction-kit-dc-virtual-lab",
    "PhET: лабораторія постійного струму",
    "Українська версія симулятора Університету Колорадо",
    "Як змінюється струм, коли опір зростає?",
    "У симуляторі зберіть замкнене коло з батареєю 9 В, амперметром і одним резистором. Виміряйте струм за опору 10, 20 і 30 Ом, не змінюючи напруги. Запишіть три пари «опір — струм» і порівняйте перші два покази."
  ],
  "2-2": [
    "https://makecode.microbit.org/lessons/blocks-conditions",
    "Microsoft MakeCode: умови на micro:bit",
    "Приклад із вбудованим симулятором · англійською",
    "Яка кнопка керує виходом?",
    "У прикладі спершу перевірте умову для кнопки A: натисніть A, B і не натискайте нічого. Потім в умові замініть A на B і повторіть перевірку. Запишіть, яка кнопка була входом і що з’являлося на світлодіодах. Тут використано micro:bit, а не Arduino."
  ],
  "3-1": [
    "https://makecode.microbit.org/lessons/blocks-conditions",
    "Microsoft MakeCode: умови на micro:bit",
    "Приклад if/else з вбудованим симулятором · англійською",
    "Що відбувається, коли умова хибна?",
    "Перед запуском прикладу з if/else передбачте два результати: поки A натиснута й після її відпускання. Перевірте їх у симуляторі, дочекавшись, поки повідомлення прокрутиться. Складіть дворядкову таблицю «умова — дія». Поясніть, навіщо тут гілка else."
  ],
  "3-3": [
    "https://docs.python.org/uk/3/tutorial/controlflow.html",
    "Python: умови, цикли й range()",
    "Офіційний посібник, розділ про керування виконанням",
    "Чи входить кінцева межа до range()?",
    "Спрогнозуйте, які числа перебере цикл для range(2, 6) і range(2, 7). Звірте прогноз із документацією; за можливості запустіть обидва цикли з print() у своєму Python. Поясніть, як вивести числа від 2 до 6 включно."
  ],
  "4-1": [
    "https://docs.arduino.cc/hardware/uno-rev3/",
    "Arduino Uno R3: документація плати",
    "Офіційна схема контактів і характеристики · англійською",
    "Чи всі цифрові контакти підтримують PWM?",
    "Відкрийте схему контактів UNO R3 (Pinout). Знайдіть D8 і D9 та порівняйте позначки біля них. Запишіть, який контакт підходить для PWM-регулювання яскравості, а який можна використати для простого вмикання і вимикання."
  ],
  "4-2": [
    "https://docs.arduino.cc/tutorials/uno-rev3/Blink/",
    "Arduino Blink: перший скетч",
    "Офіційний приклад із поясненням · англійською",
    "Що змінює одна затримка?",
    "У прикладі Blink простежте один цикл із двома паузами по 1000 мс. Уявно змініть лише паузу після вимкнення на 500 мс. Обчисліть тривалість нового циклу й порівняйте час увімкненого стану з часом вимкненого. Плата для цього досліду не потрібна."
  ]
};
function addResources(topicId){
 const cells=approvedResources[topicId], panel=$('#resources');
 if(!cells||!panel)return;
 const [href,name,credit,question,steps]=cells;
 const link=document.createElement('a');link.href=href;link.textContent=name+' ↗';
 link.target='_blank';link.rel='noopener noreferrer';$('#resource-link').append(link);
 $('#resource-credit').textContent=credit;
 $('#resource-task-title').textContent=question;
 $('#resource-task').textContent=steps;
 panel.hidden=false;
}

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
 addResources(id);
 const key=`kman-automation-notes/${id}`;
 try{$('#notes').value=localStorage.getItem(key)||'';}catch{}
 $('#record').addEventListener('submit',e=>{e.preventDefault();try{localStorage.setItem(key,$('#notes').value);$('#saved').textContent='Висновок збережено на цьому пристрої.';}catch{$('#saved').textContent='Браузер не зберіг висновок. Можна надрукувати його або зберегти як PDF.';}});
 $('[data-print]').addEventListener('click',()=>{printContent();window.print();});
 window.addEventListener('beforeprint',printContent);
 nav(topics[index-1],'left');nav(topics[index+1],'right');
}
show().catch(e=>{console.error(e);$('#lesson').hidden=true;$('#load').textContent='Тему не вдалося відкрити. Оновіть сторінку або поверніться до програми.';});
