(() => {
  const section = document.getElementById('workshop');
  if (!section) return;
  const q = id => section.querySelector('#' + id);
  const format = new Intl.NumberFormat('uk-UA', {maximumFractionDigits: 1});
  const eye = q('lab-eye'), vp = q('lab-vp'), guides = q('lab-guides');
  const angle = q('lab-angle'), awning = q('lab-awning');
  const seg = (a,b,stroke,width=1,extra='') => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const poly = (points,fill,stroke,width=1) => `<polygon points="${points.map(x=>x.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (p,r,fill,stroke='none') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const label = (x,y,t,c='#214745') => `<text x="${x}" y="${y}" fill="${c}" font-size="14" font-family="system-ui,sans-serif">${t}</text>`;
  const pm = (a,b,k) => [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  function perspective() {
    const x = 480 * Number(vp.value)/100, y = 275 * Number(eye.value)/100, V = [x,y];
    q('lab-eye-val').value = Number(eye.value) < 33 ? 'високо' : Number(eye.value) > 53 ? 'низько' : 'посередині';
    q('lab-vp-val').value = x < 225 ? 'ліворуч' : x > 255 ? 'праворуч' : 'посередині';
    const ink='#456563', ground='#dbcdb1', road='#799b92';
    const l=[122,275], r=[358,275];
    let content = `<rect width="480" height="275" fill="#f3eee1"/><rect y="${y}" width="480" height="${275-y}" fill="${ground}"/>`;
    content += poly([l,r,V],road,'none');
    const shapes = [[[-8,44],[-8,263],[28,243],[28,48], '#b96547'],[[488,32],[488,262],[450,239],[450,44], '#33746d']];
    for (const [A,B,C,D,color] of shapes) {
      const frontTop=D, frontBottom=C;
      const farTop=pm(D,V,.74), farBottom=pm(C,V,.74);
      content += poly([A,B,C,D],color,ink,1.2);
      content += poly([frontTop,frontBottom,farBottom,farTop], color,ink,1.2);
      for (const k of [.23,.41,.55,.67]) content += seg(pm(D,V,k),pm(C,V,k),'#f4e6c9',1.4);
      for (const k of [.16,.47,.74]) {
        const b=pm(D,C,k);
        content += seg(pm(b,V,.08),pm(b,V,.73),'#f4e6c9',1.5);
      }
    }
    for (const k of [.04,.25,.44,.60,.74,.84]) content += seg(pm(l,V,k),pm(r,V,k),'#ecf1eb',1.3);
    if(guides.checked){
      content += seg([0,y],[480,y],'#783517',1.6,'stroke-dasharray="7 5"');
      for(const p of [l,r,shapes[0][3],shapes[0][2],shapes[1][3],shapes[1][2]]) content+=seg(p,V,'#783517',1.4,'stroke-dasharray="5 4"');
      content += dot(V,5,'#783517','#fff4d9') + label(x+10,y-10,'Точка сходження','#6c3219');
    }
    q('lab-perspective').innerHTML=content;
  }
  [eye,vp,guides].forEach(e=>e.addEventListener('input',perspective));
  perspective();

  // Grid: 6 columns × 5 rows; fixed targets cannot become barriers.
  const width=6, height=5, start=12, exhibit=5, rest=29;
  const fixed=new Map([[start,['В','Вхід']],[exhibit,['Е','Експозиція']],[rest,['З','Зона відпочинку']]]);
  const initial=[18,19,20,21,22,23];
  let blocked=new Set(initial);
  const floor=q('lab-floor'), controls=[];
  for(let i=0;i<width*height;i++){
    const b=document.createElement('button');
    b.type='button'; b.className='arch-lab__cell';
    if(fixed.has(i)){ b.classList.add('is-fixed'); b.disabled=true; }
    else b.addEventListener('click',()=>{
      if(blocked.has(i)) blocked.delete(i);
      else blocked.add(i);
      updateRoutes();
    });
    floor.appendChild(b); controls.push(b);
  }
  function updateRoutes() {
    const visited=new Map([[start,null]]);
    const queue=[start];
    for(let cursor=0;cursor<queue.length;cursor++){
      const current=queue[cursor], x=current%width, y=Math.floor(current/width);
      for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
        const next=b*width+a;
        if(a<0||a>=width||b<0||b>=height||visited.has(next)||blocked.has(next)) continue;
        visited.set(next,current); queue.push(next);
      }
    }
    const paths=new Set();
    for(const target of [exhibit,rest]){
      if(!visited.has(target)) continue;
      for(let at=target;at!==null;at=visited.get(at)) paths.add(at);
    }
    controls.forEach((el,i)=>{
      const wall=blocked.has(i), path=paths.has(i), special=fixed.get(i);
      el.classList.toggle('is-blocked',wall); el.classList.toggle('is-path',path);
      el.textContent=special?.[0] || (wall?'■':path?'·':'');
      el.setAttribute('aria-label',special?.[1] || `Рядок ${1+Math.floor(i/width)}, стовпчик ${1+i%width}: ${wall?'перешкода':path?'частина маршруту':'вільна клітинка'}`);
      if(!special) el.setAttribute('aria-pressed',String(wall));
    });
    q('lab-route-status').textContent=`Експозиція: ${visited.has(exhibit)?'прохід є':'проходу немає'}. Зона відпочинку: ${visited.has(rest)?'прохід є':'проходу немає'}. ${visited.has(exhibit)&&visited.has(rest)?'На сітці позначено один із найкоротших шляхів до кожної зони.':'Чи можна відкрити обидва маршрути, прибравши лише одну перешкоду?'}`;
  }
  q('lab-route-reset').addEventListener('click',()=>{ blocked=new Set(initial); updateRoutes(); });
  updateRoutes();

  function sunlight(){
    const a=Number(angle.value), d=Number(awning.value), m=Math.tan(a*Math.PI/180), unit=77, X=292, ytop=86, yp=163, offset=(yp-ytop)/m;
    const S=[X,yp], L=[X-d*unit,ytop], crossed= d*unit >= offset-1e-7;
    const rayEnd=crossed?[X-offset,ytop]:S;
    const up=Math.min(rayEnd[0]-20,(rayEnd[1]-24)/m);
    const rayStart=[rayEnd[0]-up,rayEnd[1]-up*m];
    q('lab-angle-val').value=`${a}°`;
    q('lab-awning-val').value=`${format.format(d)} м`;
    let content='<rect width="480" height="275" fill="#f5edda"/><rect x="292" width="188" height="275" fill="#e2ece6"/>';
    content += seg([0,238],[480,238],'#8ca39a',2);
    content += seg([X,15],[X,238],'#3b615b',8);
    content += seg([X,106],[X,208],'#adccce',11);
    content += seg([X-3,111],[X-3,202],'#f9fffd',2);
    if(d>0) content += seg(L,[X+7,ytop],'#8f5339',8,'stroke-linecap="round"');
    content += d>0 ? label(X+17,ytop-7,'Козирок') : '';
    content += seg(rayStart,rayEnd,'#a36a0e',3,'stroke-dasharray="8 5"');
    if(crossed) content += seg(rayEnd,S,'#8e9385',1.7,'stroke-dasharray="3 5"')+dot(rayEnd,3,'#9a5733');
    content += dot(S,7,crossed?'#206a63':'#eaac3d','#fffef8');
    content += label(X+17,yp+5,'Точка на вікні');
    q('lab-light').innerHTML=content;
    q('lab-light-status').textContent=crossed?'Точка в тіні: козирок перетинає прямий промінь.':'Точка освітлена: прямий промінь проходить під козирком.';
  }
  [angle,awning].forEach(e=>e.addEventListener('input',sunlight));
  sunlight();
  function revealLab() {
    const id = location.hash.slice(1);
    if (['perspective-lab','route-lab','light-lab'].includes(id)) q(id).open=true;
  }
  window.addEventListener('hashchange',revealLab);
  revealLab();
})();
