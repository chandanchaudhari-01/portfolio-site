(async()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=matchMedia('(pointer: coarse)').matches;
  const loader=document.getElementById('pageLoader');
  setTimeout(()=>loader?.classList.add('done'),600);

  document.querySelectorAll('.title-line>span,.motion-heading h2,.contact-title').forEach(element=>{
    const text=element.textContent;
    element.setAttribute('aria-label',text);
    element.innerHTML=[...text].map((character,index)=>{
      if(character===' ')return '<span class="char char-space" aria-hidden="true">&nbsp;</span>';
      return `<span class="char" style="animation-delay:${Math.min(index*.018,.18)}s" aria-hidden="true">${character}</span>`;
    }).join('');
  });

  let portfolio=[];
  try{
    const response=await fetch('assets/data/portfolio.json',{cache:'no-store'});
    if(response.ok)portfolio=await response.json();
  }catch{}
  try{
    const response=await fetch('assets/data/portfolio-additions.json',{cache:'no-store'});
    if(response.ok){
      const additions=await response.json();
      if(Array.isArray(additions))portfolio=[...additions,...portfolio];
    }
  }catch{}
  const unique=new Map();
  portfolio.forEach(item=>unique.set(item.src,item));
  portfolio=[...unique.values()];

  const heroSources=[
    portfolio.find(item=>item.category==='Admissions')?.src||portfolio[0]?.src,
    portfolio.find(item=>item.category==='Advertising Campaigns')?.src||portfolio[1]?.src,
    portfolio.find(item=>item.category==='Posters & Promotional Graphics')?.src||portfolio[2]?.src
  ];
  ['heroPosterA','heroPosterB','heroPosterC'].forEach((id,index)=>{
    const image=document.getElementById(id);
    if(image&&heroSources[index])image.src=heroSources[index];
  });

  const cursor=document.getElementById('cursor');
  const cursorDot=document.querySelector('.cursor-dot');
  if(!touch){
    cursor.style.display='flex';
    cursorDot.style.display='block';
    let x=-100,y=-100,targetX=-100,targetY=-100;
    window.addEventListener('mousemove',event=>{
      targetX=event.clientX;targetY=event.clientY;
      cursorDot.style.left=targetX+'px';cursorDot.style.top=targetY+'px';
    });
    function moveCursor(){
      x+=(targetX-x)*.16;y+=(targetY-y)*.16;
      cursor.style.left=x+'px';cursor.style.top=y+'px';
      requestAnimationFrame(moveCursor);
    }
    moveCursor();
    document.querySelectorAll('a,button,.work-card,.art-frame').forEach(element=>{
      element.addEventListener('mouseenter',()=>{
        cursor.classList.add('active');
        document.getElementById('cursorLabel').textContent=element.dataset.cursor||'View';
      });
      element.addEventListener('mouseleave',()=>cursor.classList.remove('active'));
    });
  }

  let audioContext=null;
  let audioEnabled=true;
  const soundToggle=document.getElementById('soundToggle');
  function tone(frequency=220,duration=.035){
    if(!audioEnabled)return;
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    const oscillator=audioContext.createOscillator();
    const gain=audioContext.createGain();
    oscillator.type='sine';
    oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(.018,audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);
    oscillator.connect(gain);gain.connect(audioContext.destination);
    oscillator.start();oscillator.stop(audioContext.currentTime+duration);
  }
  soundToggle.addEventListener('click',()=>{
    audioEnabled=!audioEnabled;
    soundToggle.setAttribute('aria-pressed',String(audioEnabled));
    soundToggle.querySelector('span').textContent=audioEnabled?'Sound on':'Sound off';
    soundToggle.setAttribute('aria-label',audioEnabled?'Disable interface sound':'Enable interface sound');
    if(audioEnabled)tone(260,.08);
  });
  document.querySelectorAll('a,button').forEach(element=>{
    element.addEventListener('pointerenter',()=>{if(element.matches('a,button'))tone(170,.018)});
    element.addEventListener('click',()=>{
      const social=element.classList.contains('social-link');
      tone(social?320:210,.028);
    });
  });

  if(!reduced&&!touch){
    document.querySelectorAll('.magnetic').forEach(element=>{
      element.addEventListener('mousemove',event=>{
        const rect=element.getBoundingClientRect();
        const x=(event.clientX-(rect.left+rect.width/2))*.11;
        const y=(event.clientY-(rect.top+rect.height/2))*.11;
        element.style.transform=`translate(${x}px,${y}px)`;
      });
      element.addEventListener('mouseleave',()=>element.style.transform='');
    });
    const heroArt=document.getElementById('heroArt');
    window.addEventListener('mousemove',event=>{
      const x=(event.clientX/innerWidth-.5)*10;
      const y=(event.clientY/innerHeight-.5)*8;
      heroArt.style.transform=`rotateY(${x*.32}deg) rotateX(${y*-0.32}deg)`;
    });
  }

  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12});
  document.querySelectorAll('.reveal,.mask-text').forEach(element=>observer.observe(element));

  const progress=document.getElementById('progress');
  window.addEventListener('scroll',()=>{
    const root=document.documentElement;
    progress.style.width=(root.scrollTop/(root.scrollHeight-root.clientHeight)*100)+'%';
  },{passive:true});

  const menu=document.getElementById('menu');
  const navlinks=document.getElementById('navlinks');
  menu.addEventListener('click',()=>navlinks.classList.toggle('open'));
  navlinks.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>navlinks.classList.remove('open')));

  const navObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        navlinks.querySelectorAll('a').forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id));
      }
    });
  },{rootMargin:'-45% 0px -45% 0px'});
  document.querySelectorAll('main section[id]').forEach(section=>navObserver.observe(section));

  const categories=['All work','Admissions','Social Media Design','Advertising Campaigns','Print Design','Posters & Promotional Graphics'];
  const filters=document.getElementById('filters');
  categories.forEach((category,index)=>{
    const button=document.createElement('button');
    button.className='filter'+(!index?' active':'');
    button.textContent=category;
    button.onclick=()=>{
      document.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));
      button.classList.add('active');
      const items=index?portfolio.filter(item=>item.category===category):portfolio;
      renderWork(items);
      tone(240,.025);
    };
    filters.append(button);
  });

  const grid=document.getElementById('workGrid');
  const modal=document.getElementById('projectModal');
  const modalImage=document.getElementById('modalImage');
  const modalTitle=document.getElementById('modalTitle');
  const modalCategory=document.getElementById('modalCategory');
  const modalClient=document.getElementById('modalClient');
  let visibleProjects=[...portfolio];
  let modalIndex=0;

  function openModal(index){
    modalIndex=index;
    const item=visibleProjects[modalIndex];
    if(!item)return;
    modalImage.src=item.src;
    modalImage.alt=item.title;
    modalTitle.textContent=item.title;
    modalCategory.textContent=item.category;
    modalClient.textContent=item.client;
    document.body.classList.add('modal-open');
    if(typeof modal.showModal==='function')modal.showModal();
  }
  function closeModal(){
    if(modal.open)modal.close();
    document.body.classList.remove('modal-open');
  }
  function moveModal(direction){
    modalIndex=(modalIndex+direction+visibleProjects.length)%visibleProjects.length;
    openModal(modalIndex);
  }
  document.getElementById('modalClose').onclick=closeModal;
  document.getElementById('modalPrev').onclick=()=>moveModal(-1);
  document.getElementById('modalNext').onclick=()=>moveModal(1);
  modal.addEventListener('click',event=>{if(event.target===modal)closeModal();});
  modal.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight')moveModal(1);
    if(event.key==='ArrowLeft')moveModal(-1);
  });

  function renderWork(items){
    visibleProjects=[...items];
    grid.innerHTML='';
    document.getElementById('projectTotal').textContent=String(items.length).padStart(2,'0');
    document.getElementById('projectIndex').textContent='01';
    items.forEach((item,index)=>{
      const card=document.createElement('article');
      card.className='work-card';
      card.tabIndex=0;
      card.dataset.cursor='Open';
      card.innerHTML=`<img src="${item.src}" alt="${item.title}" loading="${index>5?'lazy':'eager'}"><div class="work-meta"><div><span>${item.category}</span><h3>${item.title}</h3></div><i class="work-open">↗</i></div>`;
      card.onclick=()=>openModal(index);
      card.onkeydown=event=>{if(event.key==='Enter'||event.key===' ')openModal(index)};
      grid.append(card);
    });
    document.querySelectorAll('.work-card').forEach(card=>observer.observe(card));
  }
  renderWork(portfolio);

  let currentGridIndex=0;
  function moveGrid(direction){
    if(!visibleProjects.length)return;
    currentGridIndex=(currentGridIndex+direction+visibleProjects.length)%visibleProjects.length;
    document.getElementById('projectIndex').textContent=String(currentGridIndex+1).padStart(2,'0');
    grid.children[currentGridIndex]?.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});
  }
  document.getElementById('prevProject').onclick=()=>moveGrid(-1);
  document.getElementById('nextProject').onclick=()=>moveGrid(1);

  const motionTrack=document.getElementById('motionTrack');
  ['assets/videos/01_Promotional_Motion_Banner.mp4','assets/videos/02_Promotional_Motion_Banner.mp4','assets/videos/03_Promotional_Motion_Banner.mp4'].forEach((source,index)=>{
    const card=document.createElement('article');
    card.className='motion-card reveal';
    card.innerHTML=`<video src="${source}" muted loop playsinline preload="metadata"></video><div class="motion-info"><div><span>Motion ${String(index+1).padStart(2,'0')}</span><h3>Promotional piece</h3></div><button class="motion-play" aria-label="Play promotional motion">▶</button></div>`;
    const video=card.querySelector('video');
    const play=card.querySelector('.motion-play');
    play.onclick=async event=>{
      event.stopPropagation();
      if(card.classList.contains('fullscreen')){
        card.classList.remove('fullscreen');
        video.pause();
        play.textContent='▶';
      }else{
        card.classList.add('fullscreen');
        try{await video.play();play.textContent='Ⅱ'}catch{play.textContent='▶'}
      }
    };
    motionTrack.append(card);
    observer.observe(card);
  });

  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      document.querySelectorAll('.motion-card.fullscreen').forEach(card=>{
        card.classList.remove('fullscreen');
        card.querySelector('video')?.pause();
      });
      navlinks.classList.remove('open');
    }
  });
})();
