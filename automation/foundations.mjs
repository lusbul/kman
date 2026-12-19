const lesson=(title,goal,theory,task,hint,reflect,mount)=>({title,goal,theory,task,hint,reflect,mount});
const style='display:flex;flex-wrap:wrap;gap:.65rem;align-items:center';
const button=(name,text)=>'<button type="button" data-'+name+'>'+text+'</button>';
function renderer(el,body){
 el.innerHTML=body+'<p class="result" role="status" aria-live="polite"></p>';
 const q=s=>el.querySelector(s); const qa=s=>[...el.querySelectorAll(s)];
 return {q,qa,status:t=>{q('.result').textContent=t},on:(s,fn)=>q(s).addEventListener('click',fn)};
}
const slider=(name,label,min,max,val,step=1)=>'<label style="display:grid;gap:.2rem;min-width:8rem">'+label+'<input aria-label="'+label+'" type="range" data-'+name+' min="'+min+'" max="'+max+'" value="'+val+'" step="'+step+'"><output data-val-'+name+'></output></label>';
const controls=(html)=>'<div class="controls" style="'+style+'">'+html+'</div>';
const svg=(alt,body,w=420,h=150)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'" style="width:100%;max-width:42rem;display:block;margin:auto">'+body+'</svg>';
const select=(name,label,options)=>'<label style="display:grid;gap:.2rem">'+label+'<select data-'+name+'>'+options.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>';
const node=(x,y,w,h,t,color='#dff5fd')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" fill="'+color+'" stroke="#35607b"/><text x="'+(x+w/2)+'" y="'+(y+h/2+4)+'" text-anchor="middle" fill="#14334b" font-size="13" font-family="system-ui" font-weight="650">'+t+'</text>';
export default {
'1-1':lesson('Автоматизація, Industry 4.0 та IoT','Розрізняти місцеве керування та дистанційний моніторинг.',
 ['Автоматизація зменшує кількість повторюваних дій людини: датчик вимірює, контролер вирішує, виконавчий пристрій діє. IoT додає можливість обміну даними між пристроями через мережу.',
 'Від механічних регуляторів і програмованих контролерів розвиток дійшов до гнучких виробництв, де мережеві дані допомагають налагоджувати процес, а не замінюють місцеву автоматику.'],
 'Налаштуйте вентиляцію теплиці. Перевірте, що робить локальний контролер при 28 °C без мережі, і порівняйте з моделлю, де рішення ухвалює сервер.',
 'Межа в моделі: вентилятор увімкнено за температури 26 °C або вище. Без зв’язку сервер не отримує нових показів.',
 'Які дії у Вашому проєкті повинні працювати без інтернету?',el=>{
 const {q,status}=renderer(el,controls(slider('temp','Температура, °C',15,38,22)+select('place','Хто керує?', [['local','Локальний контролер'],['cloud','Віддалений сервер']])+'<label><input type="checkbox" data-net checked> Є зв’язок</label>')+'<div class="simview"></div>');
 const draw=()=>{const t=Number(q('[data-temp]').value), online=q('[data-net]').checked, local=q('[data-place]').value==='local', on=(local||online)&&t>=26;
 q('[data-val-temp]').textContent=t+' °C';
 q('.simview').innerHTML=svg('Датчик, рішення, вентилятор та панель', '<path d="M106 50H158 M258 50H310 M208 68V103" stroke="'+(online?'#087b76':'#bb5040')+'" stroke-width="4" stroke-dasharray="5 3"/>'+node(7,31,99,38,t+' °C')+node(158,31,100,38,local?'Контролер':'Сервер')+node(310,31,104,38,on?'Вентилює':'Вимкнено',on?'#bff3dd':'#ffe6d2')+node(158,103,102,35,online?'Панель онлайн':'Панель офлайн',online?'#bff3dd':'#ffe6d2'));
 status((on?'Вентиляція працює. ':'Вентиляція вимкнена. ')+(online?'Покази доступні на панелі.':local?'Локальне керування не залежить від мережі.':'У цій моделі без мережі сервер не видає команду; застосовано стан «вимкнено».'));};
 el.addEventListener('input',draw); el.addEventListener('change',draw);draw();return()=>{el.removeEventListener('input',draw);el.removeEventListener('change',draw)};
 }),
'1-2':lesson('Робот і його складові','Зібрати ланцюг від вимірювання до фізичної дії.',
 ['Робот виконує запрограмовані фізичні дії; датчики перетворюють зміни довкілля на сигнали, а контролер обробляє їх за програмою.',
 'Двигун рухає механізм, живлення забезпечує енергію, а шасі тримає компоненти. Наявність двигуна сама по собі не робить пристрій роботом.'],
 'Підберіть ролі компонентів мобільного робота, який виявляє перешкоду та зупиняється. Натисніть «Перевірити комплект».',
 'Шукайте компонент, який вимірює відстань, а не той, який лише створює звук.',
 'Що зміниться, якщо вимірювана перешкода є прозорою?',el=>{
 const {q,on,status}=renderer(el,controls(select('r1','Виміряти відстань',[['b','Зумер'],['a','Далекомір'],['c','Мотор']])+select('r2','Ухвалити рішення',[['a','Акумулятор'],['b','Шасі'],['c','Контролер']])+select('r3','Виконати рух',[['a','Колісний мотор'],['c','Далекомір'],['b','Джерело живлення']])+select('r4','Подати енергію',[['a','Світлодіод'],['b','Акумулятор'],['c','Шасі']])+button('check','Перевірити комплект'))+'<div class="simview"></div>');
 on('[data-check]',()=>{const key=['a','c','a','b']; const jobs=['виявлення перешкоди','обробка даних','рух механізму','живлення'];
 const ok=key.map((k,i)=>q('[data-r'+(i+1)+']').value===k);q('.simview').innerHTML=svg('Наявність чотирьох функцій робота', '<path d="M10 70H400" stroke="#62889f" stroke-width="3"/>'+['Датчик','Логіка','Привід','Живлення'].map((t,i)=>node(8+i*104,50,96,40,t,ok[i]?'#bcf3dc':'#ffe4d8')).join(''));
 status(ok.every(Boolean)?'Комплект придатний: далекомір передає сигнал контролеру, а той зупиняє мотор.':'Ще перевірте компоненти для таких функцій: '+jobs.filter((_,i)=>!ok[i]).join(', ')+'.');});
 }),
'1-3':lesson('Промислові та мобільні роботи','Підібрати конструкцію за умовою задачі.',
 ['Стаціонарний маніпулятор переміщує інструмент у робочій зоні. Мобільний робот переміщує всю платформу.',
 'Одна машина може поєднувати обидві ознаки: маніпулятор можна встановити на мобільну базу. Потрібний тип залежить від способу взаємодії та середовища.'],
 'Випробуйте три платформи у трьох режимах. Знайдіть найпростішу придатну платформу для кожної місії.',
 'Якщо місія потребує і пересування, і точного захоплення, шукайте комбіновану конструкцію.',
 'Наведіть приклад задачі, для якої брати складнішу платформу було б зайвим.',el=>{
 const {q,on,status}=renderer(el,controls(select('mission','Місія',[['arm','Перекласти деталь на столі'],['wheels','Перевезти контейнер між кімнатами'],['both','Зібрати деталі у різних зонах']])+select('robot','Платформа',[['arm','Маніпулятор'],['wheels','Колісна платформа'],['both','Мобільний маніпулятор']])+button('go','Випробувати'))+'<div class="simview"></div>');
 on('[data-go]',()=>{const goal=q('[data-mission]').value,r=q('[data-robot]').value,ok=r===goal||r==='both', arm=r!=='wheels',wheel=r!=='arm';
 q('.simview').innerHTML=svg(wheel?'Мобільна платформа':'Стаціонарний робот','<path d="M20 118H400" stroke="#6b91a0" stroke-width="3"/><path d="M30 40V118M390 40V118" stroke="#a8c1d0" stroke-dasharray="4"/><rect x="124" y="92" width="169" height="19" rx="8" fill="#22698c"/>'+(wheel?'<circle cx="153" cy="112" r="12" fill="#0e3d53"/><circle cx="263" cy="112" r="12" fill="#0e3d53"/>':'<rect x="182" y="110" width="45" height="8" fill="#0e3d53"/>')+(arm?'<path d="M204 94L189 48L248 27L283 46" fill="none" stroke="#c45d30" stroke-width="12" stroke-linecap="round"/><path d="M283 46l0 15m0-8l10 8m-10-8l-10 8" stroke="#2c4654" stroke-width="4"/>':'<rect x="184" y="72" width="55" height="20" fill="#db8538"/>'));
 status(ok?(r===goal?'Придатна платформа без зайвих компонентів.':'Придатна, але є простіша платформа для цієї місії.'):(goal==='arm'?'Потрібний механізм точного захоплення.':goal==='wheels'?'Потрібне шасі, здатне переміщатися.':'Потрібні рух між зонами й захоплення деталей.'));});
 }),
'2-1':lesson('Основи електроніки','Побачити зв’язок між напругою, опором і струмом у замкненому колі.',
 ['Для ідеального резистора залежність описує закон Ома: I = U / R.',
 'У розімкненому колі струму немає. За тієї самої напруги більший опір дає менший струм. Це модель одного резистора, не схема під’єднання до мережі.'],
 'Знайдіть два різні значення опору, за яких струм із джерелом 5 В не перевищує 10 мА. Порівняйте зі станом розімкненого кола.',
 'Для перетворення амперів у міліампери помножте значення на 1000.',
 'Що зробити з опором, щоб удвічі зменшити струм при незмінній напрузі?',el=>{
 const {q,status}=renderer(el,controls(slider('u','Напруга, В',1,9,5)+slider('r','Опір, Ом',100,1000,330,10)+'<label><input type="checkbox" data-closed checked> Коло замкнено</label>')+'<div class="simview"></div>');
 const draw=()=>{const v=+q('[data-u]').value,r=+q('[data-r]').value,c=q('[data-closed]').checked,i=c?1000*v/r:0;
 q('[data-val-u]').textContent=v+' В';q('[data-val-r]').textContent=r+' Ом';
 q('.simview').innerHTML=svg('Схема кола з джерелом, вимикачем і резистором','<path d="M69 46V31H153 M218 31H345V112H69V80" fill="none" stroke="'+(c?'#087b76':'#67849a')+'" stroke-width="4"/><path d="M153 31L218 '+(c?31:12)+' M44 50H95M56 69H83" stroke="#173b52" stroke-width="5" stroke-linecap="round"/>'+node(306,53,78,33,r+' Ом')+node(122,87,142,39,i.toFixed(1).replace('.',',')+' мА',c?'#bff3dd':'#ffe6d2'));
 status((c?'Коло замкнено: ':'Коло розімкнено: ')+i.toFixed(1).replace('.',',')+' мА. '+(c?(i<=10?'Межу 10 мА дотримано.':'Струм перевищує 10 мА.'):'Без замкненого шляху струм не тече.'));
 };el.addEventListener('input',draw);draw();return()=>el.removeEventListener('input',draw);
 }),
'2-2':lesson('Перший мікроконтролер','Встановити поріг і простежити виконання програми пристроєм.',
 ['Мікроконтролер об’єднує процесор, пам’ять і доступ до входів та виходів у мікросхемі.',
 'Програма може почергово читати аналогове значення, порівнювати його з порогом і виставляти цифровий сигнал. Нові покази не вплинуть на вихід, доки програма їх не обробить.'],
 'Змініть уявну освітленість і поріг. Виконайте по кроках програму нічника та поясніть, коли змінюється сигнал на виході.',
 'Крок 1 читає показ, крок 2 порівнює його з порогом, крок 3 оновлює вихід. Потім цикл повторюється.',
 'Що станеться, якщо зовнішні умови змінюються швидше, ніж контролер читає датчик?',el=>{
 const {q,on,status}=renderer(el,controls(slider('sensor','Освітленість, ум. од.',0,100,23)+slider('threshold','Поріг, ум. од.',0,100,40)+button('step','Виконати крок')+button('reset','Спочатку'))+'<div class="simview"></div>');
 let pos=0,last=null,below=false,led=false;
 function draw(){q('[data-val-sensor]').textContent=q('[data-sensor]').value;q('[data-val-threshold]').textContent=q('[data-threshold]').value;
 q('.simview').innerHTML=svg('Схема: датчик, мікроконтролер, нічник','<path d="M115 72H308" stroke="#42778d" stroke-width="3"/>'+node(7,53,108,40,'Датчик: '+q('[data-sensor]').value)+node(149,53,119,40,last===null?'Контролер':'Зчитано: '+last)+node(307,53,103,40,led?'Нічник: так':'Нічник: ні',led?'#fff2a5':'#dfebf2'));
 }
 on('[data-step]',()=>{if(pos===0){last=Number(q('[data-sensor]').value);status('Зчитано значення '+last+'. Вихід поки не змінено.');}
 else if(pos===1){const threshold=Number(q('[data-threshold]').value);below=last<threshold;status(last+(below?' < ':' ≥ ')+threshold+'. Умову перевірено: '+(below?'так.':'ні.'));}
 else{led=below;status(led?'Записано 1. Нічник працює.':'Записано 0. Нічник вимкнено.');}pos=(pos+1)%3;draw();});
 on('[data-reset]',()=>{last=null;pos=0;below=led=false;draw();status('Стан скинуто. Почніть зі зчитування.');});
 el.addEventListener('input',draw);draw();return()=>el.removeEventListener('input',draw);
 }),
'3-1':lesson('Алгоритмізація задач','Відновити порядок команд і перевірити алгоритм на граничних значеннях.',
 ['Алгоритм має виконувані, однозначні кроки. Дія, яка залежить від показу датчика, потребує умови.',
 'Варто тестувати значення нижче межі, на межі й вище неї. Формулювання «менше» не охоплює рівність.'],
 'Складіть алгоритм автоматичного поливу. Перевірте його для вологості 29, 30 і 31.',
 'Потрібен порядок «зчитати → перевірити умову → виконати дію». Полив працює тільки при вологості менш ніж 30.',
 'Яку умову Ви додасте перед вмиканням насоса, щоб він не працював без води?',el=>{
 const chips={read:'Зчитати вологість',test:'Перевірити: значення < 30',act:'Якщо так, поливати; інакше вимкнути'};
 const {q,qa,on,status}=renderer(el,controls(Object.entries(chips).map(([k,v])=>'<button type="button" data-chip="'+k+'">'+v.replace('<','&lt;')+'</button>').join(''))+'<ol data-order class="simview" aria-label="Послідовність команд"></ol>'+controls(slider('m','Вологість, ум. од.',0,60,30)+button('run','Перевірити')+button('undo','Скасувати останній крок')));
 let steps=[];const draw=()=>{q('[data-val-m]').textContent=q('[data-m]').value;q('[data-order]').replaceChildren(...steps.map(k=>{const li=document.createElement('li');li.textContent=chips[k];return li;}));qa('[data-chip]').forEach(b=>{b.disabled=steps.includes(b.dataset.chip)});};
 qa('[data-chip]').forEach(b=>b.onclick=()=>{steps.push(b.dataset.chip);draw()});
 on('[data-undo]',()=>{steps.pop();draw();status('Змініть послідовність або перевірте її.');});
 on('[data-run]',()=>{if(steps.join(',')!=='read,test,act')status('Перед порівнянням потрібне зчитування, а перед дією потрібен результат порівняння.'); else {const m=Number(q('[data-m]').value);status('Вологість: '+m+'. Умова «менше ніж 30» '+(m<30?'істинна: полив увімкнено.':'хибна: полив вимкнено.'));}});
 const input=q('[data-m]');input.addEventListener('input',draw);draw();
 }),
'3-2':lesson('Перші команди C++','Перевірити умову C++ у навчальній моделі сигналізації.',
 ['У C++ умова в if береться в круглі дужки, а блоки команд — у фігурні. Присвоєння записують як =; перевірку рівності — як ==.',
 'Порівняння >= включає межове значення. Для виводу тексту в типовій консольній програмі можна використати std::cout.'],
 'Виберіть оператор, щоб сигнал «Увага» з’являвся від 70 включно. Перевірте набір тестів і змініть дані повзунком.',
 'Потрібний оператор має спрацювати і на рівності, і на значенні вище за 70.',
 'Чим відрізнятимуться результати для 69, 70 і 71, якщо використати >?',el=>{
 const ops={ge:'>=',gt:'>',eq:'==',le:'<='};
 const {q,on,status}=renderer(el,controls(select('op','Оператор',[['gt','>'],['ge','≥ (>=)'],['eq','=='],['le','≤ (<=)']])+slider('cpp','Рівень, ум. од.',55,85,70)+button('test','Запустити 3 тести'))+'<pre class="simview" style="white-space:pre-wrap;overflow-wrap:anywhere"><code data-code></code></pre><ol data-tests aria-label="Результати тестування"></ol>');
 const compare=(x,k)=>({ge:x>=70,gt:x>70,eq:x===70,le:x<=70})[k];
 function draw(){const k=q('[data-op]').value,x=Number(q('[data-cpp]').value);
 q('[data-val-cpp]').textContent=x;
 q('[data-code]').textContent='#include <iostream>\n\nint main() {\n  int level = '+x+';\n  if (level '+ops[k]+' 70) {\n    std::cout << "Увага";\n  } else {\n    std::cout << "Норма";\n  }\n}';
 q('[data-tests]').replaceChildren();status('Імітація виводу: '+(compare(x,k)?'Увага':'Норма')+'.');}
 on('[data-test]',()=>{const k=q('[data-op]').value;let count=0;q('[data-tests]').replaceChildren(...[69,70,71].map(x=>{const li=document.createElement('li'), actual=compare(x,k),expected=x>=70;if(actual===expected)count++;li.textContent=x+': '+(actual?'Увага':'Норма')+'; '+(actual===expected?'як очікували.':'очікували «'+(expected?'Увага':'Норма')+'».');return li;}));status(count+' із 3 тестів пройдено.');});
 el.addEventListener('input',draw);el.addEventListener('change',draw);draw();return()=>{el.removeEventListener('input',draw);el.removeEventListener('change',draw)};
 }),
'3-3':lesson('Перші команди Python','Порівняти проходження списком та підрахунок показів за умовою.',
 ['У Python після for або if ставлять двокрапку, а відступ показує, які команди входять до блоку.',
 'Цикл for може перебрати покази датчика у списку. Лічильник збільшується лише для значень, які відповідають умові.'],
 'Переберіть покази 18, 21, 25, 20 і 28 по одному. Для порога 25 порівняйте підсумок із власним прогнозом.',
 'У цій програмі поріг входить до діапазону: 25 «зараховується», якщо поріг дорівнює 25.',
 'Які зміни потрібні, щоб програма виводила не кількість, а самі покази вище порога?',el=>{
 const series=[18,21,25,20,28];
 const {q,on,status}=renderer(el,controls(slider('limit','Поріг, °C',16,30,25)+button('one','Наступний показ')+button('again','Почати заново'))+'<div class="simview"></div><pre style="white-space:pre-wrap"><code data-script></code></pre>');
 let i=0,count=0,flag=[];
 function draw(){const lim=Number(q('[data-limit]').value);
 q('[data-val-limit]').textContent=lim+' °C';
 q('[data-script]').textContent='values = [18, 21, 25, 20, 28]\ncount = 0\nfor value in values:\n    if value >= '+lim+':\n        count += 1\nprint(count)';
 q('.simview').innerHTML=svg('Стрічка показів: оброблено '+i+' з 5',series.map((x,j)=>node(4+j*83,44,77,45,x+' °C',j>=i?'#e3eef6':flag[j]?'#bff3dd':'#ffe6d2')).join(''),420,122);
 q('[data-one]').disabled=i===series.length;}
 function reset(){i=0;count=0;flag=[];draw();status('Новий запуск. Лічильник: 0.');}
 on('[data-one]',()=>{const x=series[i],lim=Number(q('[data-limit]').value);flag[i]=x>=lim;if(flag[i])count++;i++;draw();status(x+' °C — '+(flag[i]?'досягнуто поріг':'нижче порога')+'. '+(i===series.length?'Підсумок':'Лічильник')+': '+count+'.');});
 on('[data-again]',reset);q('[data-limit]').addEventListener('input',reset);reset();
 })
};
