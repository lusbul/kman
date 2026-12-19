const node=(tag,attrs={},...kids)=>{
 const el=document.createElement(tag);
 for(const [k,v] of Object.entries(attrs)){
  if(k==='on') Object.entries(v).forEach(([type,f])=>el.addEventListener(type,f));
  else if(k==='style') Object.assign(el.style,v);
  else if(k==='class') el.className=v;
  else if(v!==null&&v!==undefined) el.setAttribute(k,v);
 }
 el.append(...kids.flat()); return el;
};
const button=(text,fn,attrs={})=>node('button',{type:'button',on:{click:fn},...attrs},text);
const para=(text)=>node('p',{},text);
const result=(text='')=>node('div',{class:'result',role:'status','aria-live':'polite','aria-atomic':'true'},text);
const select=(options,prompt='Оберіть варіант')=>node('select',{},node('option',{value:''},prompt),options.map(([val,txt])=>node('option',{value:val},txt)));
const label=(caption,input)=>node('label',{style:{display:'grid',gap:'.35rem'}},node('strong',{},caption),input);
const group=(...kids)=>node('div',{class:'controls',style:{display:'flex',flexWrap:'wrap',gap:'.65rem',alignItems:'end'}},kids);
const show=(el,t,...kids)=>el.replaceChildren(node('strong',{},t),...kids.map(k=>typeof k==='string'?para(k):k));
const section=(body)=>node('div',{class:'simview',style:{display:'grid',gap:'.6rem',padding:'.8rem',minWidth:'0'}},body);
const labCases={
 line:{name:'Робот уздовж лінії',x:'ширина лінії',same:'колір поверхні та швидкість',good:'кількість сходжень із лінії за 3 заїзди',other:'колір корпусу робота',limit:'8, 12 і 16 мм'},
 light:{name:'Автоматичне світло',x:'поріг освітленості',same:'відстань до лампи та положення датчика',good:'кількість увімкнень за 10 однакових циклів',other:'назва моделі Arduino',limit:'30, 50 і 70 лк'},
 parking:{name:'Розумний паркінг',x:'відстань від датчика до макета авто',same:'кут датчика та матеріал макета',good:'частка правильних спрацювань із 10 спроб',other:'номер місця на парковці',limit:'5, 10 і 15 см'}
};
function questionBuilder(el){
 const proj=select(Object.entries(labCases).map(([k,v])=>[k,v.name]));
 const measure=select([]);
 const out=result('Спочатку оберіть систему.'); 
 const update=()=>{
   const c=labCases[proj.value];
   if(!c){measure.replaceChildren(...select([]).childNodes);measure.disabled=true;return}
   measure.replaceChildren(...select([['other',c.other],['good',c.good],['vague','чи працює система краще']]).childNodes);
   measure.disabled=false;show(out,'Що вимірюватимемо?', 'Змінна, яку варіюємо: '+c.x+'. Діапазон: '+c.limit+'.');
 };
 measure.disabled=true;proj.addEventListener('change',update);
 const build=button('Перевірити запитання',()=>{
   const c=labCases[proj.value];
   if(!c||!measure.value){show(out,'Оберіть систему й показник.');return}
   if(measure.value!=='good'){show(out,'Показник ще не дає відповіді.',measure.value==='vague'?'Слово «краще» не визначає, що саме порахувати.':'Ця характеристика не показує, як система спрацювала.');return}
   show(out,'Готове дослідницьке запитання',
   'Як зміна чинника «'+c.x+'» ('+c.limit+') впливає на показник «'+c.good+'»?',
   'Залишаємо незмінними: '+c.same+'.',
   'Запишіть прогноз окремо: «Якщо …, то очікую …, тому що …».');
 });
 el.append(section([group(label('Система',proj),label('Що вимірюємо',measure),build),out]));
}
const charts={
 line:{title:'Робот на лінії',x:'Ширина лінії, мм',labels:['8','12','16'],sets:[[4,3,5],[2,3,1],[1,0,2]],unit:'сходжень за заїзд',good:'У цих заїздах на лінії 16 мм було в середньому менше сходжень, ніж на лінії 8 мм.',wrong:'Лінія 16 мм підходить для всіх роботів і поверхонь.'},
 parking:{title:'Точність паркувального датчика',x:'Відстань до макета, см',labels:['5','10','15'],sets:[[8,8,9],[9,10,8],[6,7,8]],unit:'правильних спрацювань із 10',good:'У цій серії найбільше правильних спрацювань у середньому отримали на відстані 10 см.',wrong:'Датчик завжди безпомилково працює на відстані 10 см.'}
};
function showcase(el){
 const ds=select(Object.entries(charts).map(([k,v])=>[k,v.title]));
 const graph=node('div',{}); const out=result('Оберіть набір даних.');
 const draw=()=>{
   const d=charts[ds.value];
   graph.replaceChildren(); if(!d){show(out,'Оберіть набір даних.');return}
   const averages=d.sets.map(a=>a.reduce((u,v)=>u+v,0)/a.length);
   const bars=node('div',{style:{display:'grid',gap:'.45rem'}});
   const table=node('table',{style:{width:'100%',borderCollapse:'collapse',textAlign:'left'}},
      node('caption',{},'Три повтори, '+d.unit),
      node('thead',{},node('tr',{},...([d.x,'Повтор 1','Повтор 2','Повтор 3','Середнє'].map(t=>node('th',{scope:'col',style:{padding:'.2rem'}},t))))),
      node('tbody',{},d.sets.map((v,i)=>node('tr',{},node('th',{scope:'row'},d.labels[i]),v.map(n=>node('td',{},String(n))),node('td',{},averages[i].toFixed(1).replace('.',','))))));
   averages.forEach((n,i)=>bars.append(
      node('div',{style:{display:'grid',gridTemplateColumns:'2rem 1fr 2.5rem',gap:'.45rem',alignItems:'center'}},
      node('span',{},d.labels[i]),node('div',{style:{background:'#e5eaf1',borderRadius:'6px',overflow:'hidden',height:'1.1rem'},'aria-hidden':'true'},
      node('div',{style:{width:100*n/(ds.value==='parking'?10:5)+'%',height:'100%',background:'#087e92',borderRadius:'6px'}})),node('strong',{},n.toFixed(1).replace('.',',')))));
   const verdict=select([['over',d.wrong],['yes',d.good],['none','За цими даними неможливо порівняти середні значення.']]);
   const check=button('Оцінити висновок',()=>{
    if(verdict.value==='yes')show(out,'Висновок відповідає даним.','Вкажіть обсяг вибірки: по три повтори за кожної умови. Щоб перевірити, чи результат відтворюється, повторіть дослід на іншій поверхні або іншому обладнанні.');
    else if(verdict.value==='over')show(out,'Надто широко.','Таблиця показує результати лише для конкретного макета та умов.');
    else if(verdict.value==='none')show(out,'Середні можна порівняти.','Для цього в останньому стовпці показано середнє трьох повторів.');
    else show(out,'Спочатку оберіть висновок.');
   });
   graph.append(node('strong',{},'Середнє за трьома повторами'),bars,node('div',{style:{overflowX:'auto'}},table),group(label('Який висновок обґрунтований?',verdict),check));
   show(out,'Порівняйте середні й виберіть висновок.');
 };
 ds.addEventListener('change',draw);el.append(section([label('Навчальний набір вимірювань',ds),graph,out]));
}
const sources=[
 ['Документація виробника','Версія 2.1, автор і дата є. Описано межі живлення та умови вимірювання.','Належить до первинних джерел для параметрів компонента.'],
 ['Стаття зі звітом про експеримент','Є автори, методика, умови та повтори. Використано іншу модель датчика.','Підходить для порівняння методик, але результат не можна автоматично переносити на інший датчик.'],
 ['Відеоблог з оглядом','Показано одну спробу. Не зазначено моделі або відстані.','Корисний як ідея для пошуку, не доказ точності конкретного датчика.'],
 ['Відповідь чатбота','Авторитетних посилань немає. Відповідь містить конкретні числа.','Не замінює першоджерело. Числа потрібно знайти й перевірити окремо.']
];
function sourceLab(el){
 const assign=select([['0','Яке живлення дозволено для конкретного датчика?'],['1','Як скласти методику для власної серії повторів?']]);
 const selection=select(sources.map((s,i)=>[String(i),s[0]]));
 const out=result('Описи карток нижче змодельовані для вправи.');
 const cards=sources.map((s,i)=>node('article',{style:{border:'1px solid #d0dde5',background:'#f6fafb',color:'#15334a',padding:'.75rem',borderRadius:'.65rem'}},node('strong',{},'Картка '+(i+1)+'. '+s[0]),para(s[1])));
 const check=button('Перевірити вибір',()=>{
   if(assign.value===''||selection.value===''){show(out,'Оберіть дослідницьке запитання й джерело.');return}
   const ok=assign.value===selection.value;
   show(out,ok?'Аргументований вибір.':'Для цього запитання є краще джерело.',sources[Number(selection.value)][2],
   ok?'Для свого списку джерел збережіть автора або організацію, назву, версію, дату й посилання.':'Підказка: звірте, чи картка містить саме те, що хочете підтвердити.');
 });
 el.append(section([node('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,14rem),1fr))',gap:'.5rem'}},cards),group(label('Мета пошуку',assign),label('Ваше джерело',selection),check),out]));
}
const defense=[
 ['Чому ваша проблема важлива?','Назвіть користувача системи й конкретну ситуацію.'],
 ['Що було незалежною змінною?','Назвіть один чинник, який ви змінювали свідомо.'],
 ['Чому вашому вимірюванню можна довіряти?','Назвіть кількість повторів, сталі умови й спосіб фіксації.'],
 ['Де ваш висновок може не спрацювати?','Наведіть одну умову, якої не перевіряли.'],
 ['Що ви змінили б у наступному прототипі?','Запропонуйте одну зміну та опис перевірки її ефекту.']
];
function rehearsal(el){
 let n=0,timer=null,remaining=45;
 const countdown=node('span',{style:{fontVariantNumeric:'tabular-nums'}},'45 с');
 const titular=node('strong',{},defense[0][0]); const out=result('Спочатку відповідайте вголос. Мікрофон не потрібен.');
 const notes=node('textarea',{rows:3,placeholder:'Мій доказ або коротка теза…',style:{width:'100%',boxSizing:'border-box'}});
 const stop=()=>{if(timer!==null) window.clearInterval(timer);timer=null;};
 const start=button('Старт 45 с',()=>{
   stop();const end=Date.now()+45000;remaining=45;countdown.textContent='45 с';
   timer=window.setInterval(()=>{remaining=Math.max(0,Math.ceil((end-Date.now())/1000));countdown.textContent=remaining+' с';if(!remaining){stop();show(out,'Час вийшов.','Звірте відповідь з орієнтиром або зробіть ще одну спробу.');}},250);
 });
 const next=button('Наступне запитання',()=>{stop();n=(n+1)%defense.length;remaining=45;countdown.textContent='45 с';titular.textContent=defense[n][0];show(out,'Запитання '+(n+1)+' із '+defense.length+'.');});
 el.append(section([titular,para('Таймер: '),countdown,group(start,button('Зупинити',()=>{stop();show(out,'Пауза.','Залишалося '+remaining+' с. Наступний старт дасть нові 45 с.');}),button('Показати орієнтир',()=>show(out,'Опора для відповіді',defense[n][1])),next),label('Нотатка для власного захисту (за бажанням)',notes),out]));
 return stop;
}
const aiCases=[
 {title:'Порада щодо структури',story:'У вас є власні вимірювання й нотатки. Потрібна порада, як чіткіше організувати розділи.',options:[['0','Попросити структуру, потім самостійно звірити її з вимогами конкурсу.'],['1','Передати чатботу весь звіт і подати отримане як свою роботу.'],['2','Залишити запропоновані цифри, бо вони гарно узгоджуються.']],answer:'0',why:'Порада не замінює авторську роботу. Перевірте правила конкурсу та, якщо вони вимагають, опишіть, як використано ШІ.'},
 {title:'Посилання від ШІ',story:'ШІ назвав статтю з красивою назвою, якої ви не знаходите в каталозі чи на сайті видання.',options:[['0','Додати назву без посилання до списку літератури.'],['1','Знайти джерело у видавця або вилучити непідтверджене посилання.'],['2','Вказати прізвище іншого автора на власний розсуд.']],answer:'1',why:'Використовуйте лише джерела, які справді змогли знайти та перевірити. Не приписуйте авторства навмання.'},
 {title:'Журнал випробувань',story:'У таблиці з тестами робота є імена учасників. Ви хочете попросити ШІ запропонувати діаграму.',options:[['0','Передати таблицю з іменами й результатами.'],['1','Попросити ШІ доповнити відсутні вимірювання правдоподібними.'],['2','Прибрати імена та інші ознаки, за якими можна впізнати учасників.']],answer:'2',why:'Для діаграми потрібні показники, а не імена. Не завантажуйте персональні дані. Відсутні вимірювання позначайте, а не вигадуйте.'}
];
function ethics(el){
 const pick=select(aiCases.map((s,i)=>[String(i),s.title]));
 const story=node('div',{});const out=result('Оберіть одну з трьох ситуацій.');
 pick.addEventListener('change',()=>{
  story.replaceChildren();show(out,pick.value===''?'Оберіть ситуацію.':'Оберіть дію та поясніть свій вибір.');
  if(pick.value==='')return;
  const c=aiCases[Number(pick.value)];const q=select(c.options);
  story.append(para(c.story),group(label('Ваше рішення',q),button('Звіритися',()=>{if(q.value===''){show(out,'Спочатку оберіть дію.');return}show(out,q.value===c.answer?'Вдалий вибір.':'Перегляньте свій варіант.',c.why);})));
 });
 el.append(section([label('Ситуація',pick),story,out]));
}
const steps=[
 ['rules','Звірити формат, дедлайн і вимоги','Почніть із чинного регламенту конкурсу.'],
 ['criteria','Визначити критерій та межі безпеки','Перш ніж випробувати модель, запишіть, що вважатимете успіхом.'],
 ['tests','Провести кілька пробних запусків','Зафіксуйте умови й повтори в журналі. Потрібен заздалегідь визначений критерій.'],
 ['revise','Доопрацювати вузьке місце','Спирайтеся на результати пробних запусків.'],
 ['recheck','Повторити випробування','Інакше ви не дізнаєтеся, чи зміна допомогла.'],
 ['pack','Зібрати демо, резервні файли й документи','Перевірте комплект матеріалів за чинними вимогами.']
];
function contest(el){
 const initial=[2,4,0,5,3,1];let order=initial.slice(), focus=null;
 const list=node('ol',{style:{margin:'0',paddingInlineStart:'1.8rem',display:'grid',gap:'.45rem'}});
 const out=result('Переміщуйте кроки кнопками зі стрілками.');
 const render=()=>{
  list.replaceChildren();
  order.forEach((k,i)=>{
   const move=(delta)=>{const j=i+delta;
     if(j<0||j>=order.length)return;
     [order[j],order[i]]=[order[i],order[j]];
     focus=[k,j===0?1:j===order.length-1?-1:delta];render();
     show(out,'Оновлено: «'+steps[k][1]+'» тепер на позиції '+(j+1)+'.');
   };
   const up=button('↑',()=>move(-1),{'aria-label':'Вище: '+steps[k][1],disabled:i===0?'':null});
   const down=button('↓',()=>move(1),{'aria-label':'Нижче: '+steps[k][1],disabled:i===order.length-1?'':null});
   const li=node('li',{style:{padding:'.4rem',borderBottom:'1px solid #c8d8df'}},group(node('strong',{},steps[k][1]),up,down));
   list.append(li);if(focus&&focus[0]===k)(focus[1]===-1?up:down).focus();
  });
  focus=null;
 };
 render();
 el.append(section([list,group(button('Перевірити порядок',()=>{
  const bad=order.findIndex((n,i)=>n!==i);
  if(bad<0)show(out,'План готовий.','Скопіюйте кроки до власного календаря: додайте дедлайн, відповідального і резерв часу перед поданням.');
  else show(out,'Перегляньте крок '+(bad+1)+'.',steps[bad][2]);
 }),button('Спочатку',()=>{order=initial.slice();render();show(out,'Порядок скинуто.');})),out]));
}
export default {
 '7-1':{title:'Постановка проблеми та вибір теми дослідження',goal:'Перетворити загальну ідею на вимірюване запитання.',theory:['Дослідження починається з конкретного запитання й умов, у яких його можна перевірити.','Змінюємо один чинник, вимірюємо результат, а решту важливих умов залишаємо сталими.'],task:'Оберіть один із трьох макетів. Побудуйте запитання, на яке відповість серія вимірювань.',hint:'Шукайте показник, який можна виміряти або порахувати за однаковою процедурою.',reflect:'Який чинник найважче буде втримати сталим у вашому досліді?',mount:questionBuilder},
 '7-2':{title:'Оформлення та представлення результатів',goal:'Пов’язати вимірювання, діаграму й висновок.',theory:['На діаграмі підписують змінні й одиниці. Кілька повторів допомагають побачити, наскільки відрізняються вимірювання.','Висновок спирається на дані й не виходить за межі випробуваних умов.'],task:'Перегляньте дані трьох повторів. Виберіть висновок, що відповідає таблиці й діаграмі.',hint:'Порівняйте середні, а потім звірте, на які умови поширюється твердження.',reflect:'Яку додаткову серію вимірювань ви зробили б, щоб перевірити висновок?',mount:showcase},
 '7-3':{title:'Пошук літератури за темою дослідження',goal:'Обрати джерело під конкретне запитання і пояснити вибір.',theory:['Найдоречніше джерело залежить від мети: параметри приладу перевіряють у документації, методику можна шукати в експериментальній статті.','Перевіряйте автора, дату, версію, опис умов і відповідність своєму макету.'],task:'Оберіть запитання та картку-джерело. Перевірте обидва запитання.',hint:'Шукайте не найпопулярніше джерело, а те, що дає перевірювану відповідь.',reflect:'Які ключові слова та назву моделі ви додали б до реального пошуку?',mount:sourceLab},
 '7-4':{title:'Підготовка до захисту проєкту',goal:'Стисло відповідати на запитання журі з конкретним доказом.',theory:['Починайте відповідь із висновку, далі назвіть доказ: вимірювання, спостереження або результати тестів.','Якщо певну умову не перевіряли, прямо скажіть про це й запропонуйте наступну перевірку.'],task:'Запустіть таймер і дайте відповідь вголос. Перевірте себе за орієнтиром, а далі перейдіть до нового запитання.',hint:'В одному реченні дайте відповідь, у другому назвіть доказ або обмеження.',reflect:'До якого запитання вам варто підготувати ще один приклад або ілюстрацію?',mount:rehearsal},
 '7-5':{title:'ШІ в дослідницькій роботі: етика й перевірка',goal:'Використовувати допомогу ШІ без підміни авторства, доказів та джерел.',theory:['ШІ може допомогти зі структурою чи редактурою, але авторство, перевірка фактів і висновки залишаються за вами.','Дотримуйтеся вимог конкурсу щодо використання ШІ. Не передавайте персональні дані й не доповнюйте вимірювання вигадками.'],task:'Розв’яжіть три ситуації. Після кожної сформулюйте правило своїми словами.',hint:'У кожній ситуації перевірте три речі: хто автор, де доказ, що саме ви передаєте.',reflect:'Що ви запишете в журналі роботи про допомогу ШІ, якщо скористаєтесь нею?',mount:ethics},
 '7-6':{title:'Підготовка до змагань і конкурсів',goal:'Зібрати послідовний план підготовки та передбачити резервний варіант.',theory:['Спершу звіряють чинний регламент, а до випробувань визначають критерій успіху.','Доопрацювання має спиратися на пробні запуски та завершуватися повторною перевіркою.'],task:'Розставте кроки в порядку від правил до готового комплекту для змагання.',hint:'Запитайте себе, що потрібно мати до кожного кроку. Наприклад, чи можна оцінити успіх без критерію?',reflect:'Що варто мати в резерві, якщо під час демонстрації розрядиться батарея або не відкриється файл?',mount:contest}
};
