const seq=[['↑','Вперед',0,-1],['←','Ліворуч',-1,0],['■','Стоп',0,0],['→','Праворуч',1,0],['↓','Назад',0,1]];
const ctrl=(el)=>{el.innerHTML='<div class="simview"></div><div class="controls"></div><p class="result" role="status" aria-live="polite"></p>';return [...el.children]};
const b=(box,text,go)=>{let e=document.createElement('button');e.type='button';e.textContent=text;e.onclick=go;box.append(e);return e};
function slider(box,name,min,max,v,fn){const l=document.createElement('label');let t=document.createTextNode(name+' '),i=document.createElement('input'),n=document.createElement('output');i.type='range';Object.assign(i,{min,max,value:v});n.textContent=v;i.oninput=()=>{n.textContent=i.value;fn(+i.value)};l.append(t,i,n);box.append(l)}
function table(v,x,y,opts={}){
const {goal=[5,1],blocks=[],line=false,heading=0}=opts;
const cell=(z)=>40+56*z;
v.innerHTML='<svg viewBox="0 0 420 345" role="img" aria-label="Ігрове поле: робот, маршрут і ціль" style="width:100%;max-height:345px"><rect width="420" height="345" rx="22" fill="#102737"/>'+Array.from({length:35},(_,i)=>'<rect x="'+(cell(i%7)-24)+'" y="'+(cell(Math.floor(i/7))-24)+'" width="48" height="48" rx="8" fill="#204454"/>').join('')+(line?'<path d="M40 264 H208 V152 H320" stroke="#fff5cc" stroke-width="8" fill="none"/>':'')+blocks.map(([a,b])=>'<rect x="'+(cell(a)-21)+'" y="'+(cell(b)-21)+'" width="42" height="42" rx="6" fill="#f5a856"/>').join('')+'<circle cx="'+cell(goal[0])+'" cy="'+cell(goal[1])+'" r="17" fill="none" stroke="#8df1bd" stroke-width="4"/><g transform="translate('+cell(x)+' '+cell(y)+') rotate('+heading+')"><rect x="-19" y="-13" width="7" height="27" fill="#111a23" rx="3"/><rect x="12" y="-13" width="7" height="27" fill="#111a23" rx="3"/><rect x="-14" y="-19" width="28" height="38" rx="7" fill="#49dbda"/><path d="M0 -13 l7 9 h-14z" fill="#102737"/><circle cy="8" r="4" fill="#fff3b8"/></g></svg>';
}
function lesson(title,goal,theory,task,hint,reflect,mount){return {title,goal,theory,task,hint,reflect,mount}}
function build(el){
const [v,c,r]=ctrl(el);
const items=[['Шасі','Несе всі деталі'],['Двигун','Обертає колеса'],['Датчик','Вимірює відстань'],['Контролер','Виконує алгоритм'],['Джерело живлення','Постачає енергію']];let idx=0;
function view(){table(v,3,2,{goal:[3,2]});c.replaceChildren();if(idx===items.length){b(c,'Почати знову',()=>{idx=0;view()});return}const p=document.createElement('p');p.textContent='Потрібна деталь: '+items[idx][1].toLowerCase()+'.';c.append(p);items.forEach(([label],i)=>b(c,label,()=>{if(i===idx){idx++; r.textContent=idx===items.length?'Готово: усі 5 деталей на місці.':'Правильно. Оберіть наступну деталь.';view()}else r.textContent='Ця деталь виконує іншу роль. Спробуйте ще.'}))}view();
}
function motors(el){
const [v,c,r]=ctrl(el);let l=0,h=0;
function view(){const dir=(n)=>n<0?'назад':n?'вперед':'стоп';table(v,3,2,{heading:(l-h)*.7});r.textContent='Лівий: '+dir(l)+' ('+Math.abs(l)+'%). Правий: '+dir(h)+' ('+Math.abs(h)+'%). '+(l===h?(l===0?'Не рухається.':'Прямолінійний рух.'):(l===-h?'Розворот на місці.':'Рух з поворотом.'))}
slider(c,'Лівий двигун, %',-100,100,0,n=>{l=n;view()}); slider(c,'Правий двигун, %',-100,100,0,n=>{h=n;view()});view();
}
function driving(el,mode){
const [v,c,r]=ctrl(el);let x=0,y=3,angle=0,ready=mode!=='bt',q=[],entry=null,score=0;const goal=[5,1],blocks=[[1,2],[3,2],[4,1]];let message='Зелений контур — фініш. Помаранчеві клітинки — перешкоди.';
const btns=[];
const view=()=>{table(v,x,y,{goal,blocks,heading:angle});r.textContent=message+' Позиція: '+(x+1)+', '+(y+1)+'.'+(mode==='plan'?' План: '+(q.map(i=>seq[i][0]).join(' ')||'ще немає команд'):'');btns.forEach(bb=>bb.disabled=!ready)};
function move(i){let [,d,dx,dy]=seq[i], xx=x+dx,yy=y+dy;if(i===2){message='Робот зупинений.';view();return true}
if(!ready){message='Спочатку з’єднайте пульт і макет.';view();return false}
angle={0:0,1:270,3:90,4:180}[i];
if(xx<0||xx>6||yy<0||yy>4||blocks.some(([a,b])=>a===xx&&b===yy)){message='Рух заблоковано. Спробуйте іншу команду.';view();return false}
x=xx;y=yy;message=x===goal[0]&&y===goal[1]?'Фініш! Робот досяг цілі.':'Виконано: '+d.toLowerCase()+'.';view();return true}
const code=['F','L','S','R','B'],ir=['0x18','0x08','0x1C','0x5A','0x52'];
function buttonset(label,go){seq.forEach(([sym,name],i)=>btns.push(b(c,label(i,sym,name),()=>go(i))))}
if(mode==='plan'){
buttonset((i,s,n)=>s+' '+n,i=>{if(q.length===16){message='Ліміт: 16 команд.'}else{q.push(i);message='Додано '+seq[i][1].toLowerCase()+'.'}view()});
b(c,'Прибрати останню',()=>{q.pop();view()});
let timer=null;
b(c,'Виконати по кроках',()=>{clearInterval(timer); x=0;y=3;angle=0; if(!q.length){message='Додайте хоча б одну команду.';view();return} const plan=q.slice();let i=0;move(plan[i++]);timer=setInterval(()=>{if(i===plan.length){clearInterval(timer);return}if(!move(plan[i++]))clearInterval(timer)},340)});
el._rcClear=()=>clearInterval(timer);
}else if(mode==='pc'){
const lb=document.createElement('label');lb.textContent='Введіть один символ F, L, S, R або B: ';entry=document.createElement('input');entry.maxLength=4;entry.setAttribute('autocomplete','off');lb.append(entry);c.append(lb);
const send=()=>{let i=code.indexOf(entry.value.trim().toUpperCase());if(i<0){message='Немає такої команди. Робот залишається на місці.';view()}else move(i)};
b(c,'Надіслати',send);entry.onkeydown=(e)=>{if(e.key==='Enter'){e.preventDefault();send()}};
buttonset((i,s,n)=>code[i]+' · '+n,i=>{entry.value=code[i];entry.focus()});
}else if(mode==='ir'){
let viewable=true;b(c,'Промінь відкритий',e=>{});const tog=c.lastChild;tog.setAttribute('aria-pressed','true');
tog.onclick=()=>{viewable=!viewable;tog.textContent=viewable?'Промінь відкритий':'Промінь перекритий';tog.setAttribute('aria-pressed',String(viewable));message=viewable?'Є пряма видимість.':'Екран між пультом і приймачем.';view()};
buttonset((i,s,n)=>s+' '+n+' · '+ir[i],i=>{if(viewable)move(i);else{message='Приймач не зчитав '+ir[i]+'.';view()}});
}else if(mode==='bt'){
const pair=b(c,'З’єднатися з «Робот КМАН»',()=>{ready=!ready;pair.textContent=ready?'Роз’єднати макет':'З’єднатися з «Робот КМАН»';message=ready?'Навчальне з’єднання встановлено.':'З’єднання втрачено. Робот зупинений.';view()});buttonset((i,s,n)=>s+' '+n,move);
}else if(mode==='voice'){
let confidence=70;slider(c,'Поріг упевненості, %',0,100,70,n=>{confidence=n;message='Поріг: '+n+'%. Оберіть умовну фразу.';view()});
[['«рухайся вперед»',0,92],['«ліворуч»',1,84],['«стій»',2,99],['«праворуч»',3,88],['«назад»',4,83],['«…руч» (шум)',3,48]].forEach(([w,i,p])=>b(c,w,()=>{if(p>=confidence){move(i);message='Розпізнано: '+p+'%. '+message}else message='Лише '+p+'%. Не рухаємося: попросіть повторити.';view()}));
}else if(mode==='gest'){
let dx=0,dy=0;slider(c,'Нахил ліворуч / праворуч, °',-45,45,0,n=>{dx=n;message='Нахил: '+dx+'°, '+dy+'°.';view()});slider(c,'Нахил вперед / назад, °',-45,45,0,n=>{dy=n;message='Нахил: '+dx+'°, '+dy+'°.';view()});
b(c,'Застосувати нахил',()=>move(Math.max(Math.abs(dx),Math.abs(dy))<15?2:Math.abs(dx)>Math.abs(dy)?dx<0?1:3:dy<0?0:4));
}
b(c,'На старт',()=>{el._rcClear?.();x=0;y=3;angle=0;message='Робот на старті.';view()});view();return ()=>{el._rcClear?.();delete el._rcClear};
}
function line(el){
const [v,c,r]=ctrl(el);const route=[[0,4],[1,4],[2,4],[3,4],[3,3],[3,2],[4,2],[5,2]];const readings=[[200,790],[210,770],[190,740],[760,190],[770,180],[180,740],[190,760]];let k=0,t=500;let msg='Зчитайте показники обох датчиків.';
function view(){const [x,y]=route[k];table(v,x,y,{line:true,goal:[5,2],heading:k>2&&k<6?0:90});const z=readings[k];r.textContent=msg+(z?' Лівий: '+z[0]+', правий: '+z[1]+'.':' Маршрут пройдено.')}
slider(c,'Поріг білого та чорного',0,1023,t,n=>{t=n;view()});b(c,'Один крок контролера',()=>{if(k===7)return;const [a,h]=readings[k].map(n=>n<t);if(a===h){msg='Робот зупинився: обидва датчики дали однаковий результат.'}else {k++;msg='Датчики різні: робот скоригував рух.'}view()});b(c,'На старт',()=>{k=0;msg='На старті.';view()});view();
}
function distance(el){
const [v,c,r]=ctrl(el);let t=35,x=0,lane=2, status='Далекомір готовий.';const blocks=[[4,2],[5,4]],dist=()=>lane===2?Math.max(0,(4-x)*12):lane===4?Math.max(0,(5-x)*12):120;
function view(){table(v,x,lane,{goal:[6,1],blocks,heading:90});r.textContent=status+' Попереду: '+dist()+' см.'}
slider(c,'Дистанція зупинки, см',6,60,t,n=>{t=n;view()});
b(c,'Крок алгоритму',()=>{const d=dist();if(d<=t){lane=Math.max(0,lane-1);status='Близько: зміна смуги.'}else if(x>=6){status='Тест завершено.'}else if(d<=12){status='Не вистачило безпечного кроку вперед.'}else{x++;status=x===6&&lane===1?'Фініш: перешкоду об’їхано.':'Рух уперед.'}view()});
b(c,'Повторити',()=>{x=0;lane=2;status='На старті.';view()});view();
}
export default {
'6-1':lesson('Будова робота-автомобіля','Розрізняти п’ять частин навчального робота.',['Шасі, привід і колеса забезпечують рух.','Датчики дають дані контролеру, а джерело живлення постачає енергію.'],'Знайдіть деталь за її призначенням.', 'Почніть з частини, на якій тримається весь макет.','Що робот міг би робити, якби втратив датчик?',build),
'6-2':lesson('Двигуни постійного струму','Передбачати рух двоколісного шасі за сигналами на двигунах.',['У навчальній моделі знак визначає напрямок, а модуль числа — рівень керування через ШІМ.','Для зміни полярності використовують драйвер; двигуни не живлять від цифрових виводів.'],'Задайте розворот на місці, а потім рух по дузі.','Порівняйте напрями й модулі.','Що станеться, якщо зменшити сигнал лише одного двигуна?',motors),
'6-3':lesson('Програмування руху','Скласти послідовність команд для маршруту.',['Послідовність — упорядкований набір команд.','У цій моделі стрілки задають кроки відносно поля.'],'Запрограмуйте маршрут до зеленого кільця, минаючи перешкоди.','Спочатку сплануйте кроки вправо по нижчому ряду.','Який один крок найпростіше перевірити окремо?',e=>driving(e,'plan')),
'6-4':lesson('Керування роботом з комп’ютера','Працювати з умовним протоколом команд.',['Комп’ютер надсилає код, а контролер визначає дію.','Невідомий код не має запускати рух.'],'Передайте дві різні команди та перевірте, що станеться з X.','Зібрати код перед надсиланням допоможуть підписані кнопки.','Який зворотний сигнал від робота був би корисним?',e=>driving(e,'pc')),
'6-5':lesson('Інфрачервоний пульт','Перевірити, як перешкода впливає на приймання сигналу.',['Кнопка генерує умовний код, а приймач передає його контролеру.','Непрозора перешкода може перекрити сигнал.'],'Надішліть однакову команду за відкритого й перекритого променя.','Перекрийте промінь кнопкою та повторіть дослід.','Що потрібно перевірити, якщо робот не реагує?',e=>driving(e,'ir')),
'6-6':lesson('Автономний рух уздовж лінії','Підібрати поріг для двох оптичних датчиків.',['За порогом окремі вимірювання перетворюються на дві категорії.','Реальні значення залежать від освітлення та висоти над поверхнею; модель показує спрощену корекцію.'],'Знайдіть поріг, за якого робот проходить усі повороти. Потім посуньте його до крайнього значення.','Обидва датчики мають класифікувати різні поверхні по-різному.','Чому на реальній трасі варто почати з калібрування?',line),
'6-7':lesson('Керування через Bluetooth','Розділити з’єднання та виконання команд.',['Без з’єднання до макета команди не потрапляють.','Якщо зв’язок обірвався, безпечно не продовжувати останній рух.'],'Встановіть навчальне з’єднання, виконайте крок і перевірте роз’єднання.','Почніть із кнопки з назвою робота. Це симуляція, не справжнє сполучення.','Як повідомити користувача, що керування втрачено?',e=>driving(e,'bt')),
'6-8':lesson('Голосові команди','Пояснити значення порога впевненості.',['Розпізнавач перетворює мовлення на ймовірну команду.','За низької впевненості система може попросити повторити; мікрофон у вправі не використовується.'],'Порівняйте реакцію на чітку фразу та шум за двох різних порогів.','Зміна порога впливає на рішення, а не на якість уже отриманого запису.','Які команди не варто виконувати, якщо система сумнівається?',e=>driving(e,'voice')),
'6-9':lesson('Об’їзд перешкод за далекоміром','Дослідити вплив порога дистанції на маршрут.',['Ультразвуковий датчик оцінює відстань за часом повернення відбитого сигналу.','У цій моделі один крок відповідає 12 см; дистанція у 120 см позначає вільну смугу.'],'Порівняйте кілька дистанцій зупинки й проведіть робота до фінішу.','Безпечніше змінити смугу, поки ще є місце для наступного кроку.','Яке обмеження одного переднього датчика варто враховувати?',distance),
'6-10':lesson('Керування роботом жестами','Перетворити нахили на команди з мертвою зоною.',['Малі нахили всередині мертвої зони не мають запускати рух.','У симуляторі обирається вісь з більшим нахилом; за рівних ненульових нахилів пріоритет має рух вперед або назад. Камера не потрібна.'],'Перевірте нейтральне положення та нахили у двох осях.','Щоб спровокувати крок, оберіть нахил щонайменше 15°.','Як мертва зона впливає на помилкові команди?',e=>driving(e,'gest'))
};
