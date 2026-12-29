(async()=>{
  const baseData=JSON.parse(document.getElementById('portfolio-data').textContent);
  let additions=[];
  try{
    const response=await fetch('assets/data/portfolio-additions.json',{cache:'no-store'});
    if(response.ok){const value=await response.json();if(Array.isArray(value))additions=value;}
  }catch{}
  try{
    const db=await new Promise((resolve,reject)=>{
      const request=indexedDB.open('deziner-portfolio',1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('designs'))request.result.createObjectStore('designs',{keyPath:'id'})};
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    const saved=await new Promise((resolve,reject)=>{
      const request=db.transaction('designs','readonly').objectStore('designs').getAll();
      request.onsuccess=()=>resolve(request.result||[]);
      request.onerror=()=>reject(request.error);
    });
    additions=[...saved,...additions];
    db.close();
  }catch{}
  const merged=new Map();
  for(const item of [...additions,...baseData])merged.set(item.id||(String(item.clientKey)+'|'+String(item.title)+'|'+String(item.src)),item);
  const data=[...merged.values()];
  const workData=data.filter(item=>item.category!=='Prospectus');
  const caps=value=>value.replace(/\b\w/g,letter=>letter.toUpperCase());
  const slug=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const media=src=>src;

  const heroMain=document.getElementById('heroA');
  const heroSide=document.getElementById('heroB');
  const heroSmall=document.getElementById('heroC');
  if(heroMain)heroMain.src=media(workData.find(item=>item.category==='Admissions')?.src||workData[0]?.src||'');
  if(heroSide)heroSide.src=media(workData.find(item=>item.category==='Social Media Campaigns')?.src||workData[1]?.src||'');
  if(heroSmall)heroSmall.src=media(workData.find(item=>item.category==='Event Campaign')?.src||workData[2]?.src||'');

  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
  }),{threshold:.12});

  const reveal=()=>document.querySelectorAll('.reveal:not(.is-visible)').forEach(element=>observer.observe(element));
  reveal();

  const filters=document.getElementById('filters');
  const categories=['All the things',...new Set(workData.map(item=>caps(item.category)))];
  categories.forEach((category,index)=>{
    const button=document.createElement('button');
    button.className='filter'+(!index?' active':'');
    button.textContent=category;
    button.onclick=()=>{
      document.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));
      button.classList.add('active');
      renderWork(index?workData.filter(item=>caps(item.category)==category):workData);
    };
    filters.append(button);
  });

  let featureItems=workData;
  let featureIndex=0;
  let featureBusy=false;
  let featureImage=document.getElementById('featureImage');
  const featurePanel=document.getElementById('featurePanel');
  const featureArt=document.getElementById('featureArt');
  const featureTitle=document.getElementById('featureTitle');
  const featureType=document.getElementById('featureType');
  const featureClient=document.getElementById('featureClient');
  const featureIndexText=document.getElementById('featureIndex');
  const featurePageLabel=document.getElementById('featurePageLabel');
  const featureProgress=document.getElementById('featureProgress');

  function paintFeature(){
    const item=featureItems[featureIndex]||workData[0];
    if(!item)return;
    const page=String(featureIndex+1).padStart(2,'0');
    const total=String(featureItems.length).padStart(2,'0');
    featureTitle.textContent=item.title;
    featureType.textContent=caps(item.category);
    featureClient.textContent=item.client.toUpperCase()+' ↗';
    featureClient.href='#client-'+slug(item.clientKey);
    featureIndexText.textContent=page+' / '+total;
    featurePageLabel.textContent=page+' / '+total;
    featureProgress.style.width=((featureIndex+1)/featureItems.length*100)+'%';
    featureImage.src=media(item.src);
    featureImage.alt=item.title;
  }
  function renderWork(items){
    featureItems=items.length?items:workData;
    featureIndex=0;
    paintFeature();
  }
  function moveFeature(direction){
    if(featureBusy||featureItems.length<2)return;
    featureIndex=(featureIndex+direction+featureItems.length)%featureItems.length;
    paintFeature();
  }
  renderWork(workData);
  document.getElementById('featurePrev').onclick=()=>moveFeature(-1);
  document.getElementById('featureNext').onclick=()=>moveFeature(1);
  featurePanel.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight')moveFeature(1);
    if(event.key==='ArrowLeft')moveFeature(-1);
  });

  const groups=[...new Map(workData.map(item=>[item.clientKey,{key:item.clientKey,name:item.client}])).values()];
  const stack=document.getElementById('clientStack');
  groups.forEach((group,index)=>{
    const items=workData.filter(item=>item.clientKey===group.key);
    const panel=document.createElement('article');
    panel.className='client-panel';
    panel.id='client-'+slug(group.key);
    panel.innerHTML=`<div class="client-intro"><div class="client-number">Project ${String(index+1).padStart(2,'0')} / ${String(groups.length).padStart(2,'0')}</div><h2>${group.name}</h2><p>Visual work organized by format and communication need.</p><div class="type-chips">${[...new Set(items.map(item=>item.category))].map(category=>`<span class="type-chip">${caps(category)}</span>`).join('')}</div><div class="client-count">${items.length} selected pieces</div></div><div class="gallery-shell"><div class="gallery" role="region" tabindex="0" aria-label="${group.name} design gallery"><img class="slide-image" alt=""><div class="gallery-topline"><span class="slide-tag">${group.name}</span><span class="slide-num">01 / ${String(items.length).padStart(2,'0')}</span></div></div><div class="gallery-controls"><div class="gallery-arrows"><button class="round-btn prev" aria-label="Previous design">←</button><button class="round-btn next" aria-label="Next design">→</button></div><div class="gallery-progress"><i></i></div><span class="gallery-title"></span><span class="gallery-counter"></span></div></div>`;
    stack.append(panel);

    const gallery=panel.querySelector('.gallery');
    let image=panel.querySelector('.slide-image');
    const title=panel.querySelector('.gallery-title');
    const counter=panel.querySelector('.gallery-counter');
    const num=panel.querySelector('.slide-num');
    const bar=panel.querySelector('.gallery-progress i');
    let itemIndex=0;
    let busy=false;
    function update(){
      image.src=media(items[itemIndex].src);
      image.alt=items[itemIndex].title;
      title.textContent=items[itemIndex].title;
      counter.textContent=`${itemIndex+1} / ${items.length}`;
      num.textContent=`${String(itemIndex+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`;
      bar.style.width=((itemIndex+1)/items.length*100)+'%';
    }
    function move(direction){
      if(busy||items.length<2)return;
      busy=true;
      itemIndex=(itemIndex+direction+items.length)%items.length;
      update();
      setTimeout(()=>busy=false,180);
    }
    update();
    panel.querySelector('.prev').onclick=()=>move(-1);
    panel.querySelector('.next').onclick=()=>move(1);
    gallery.addEventListener('keydown',event=>{
      if(event.key==='ArrowRight')move(1);
      if(event.key==='ArrowLeft')move(-1);
    });
  });
  reveal();

  const motionFiles=['assets/videos/01_Promotional_Motion_Banner.mp4','assets/videos/02_Promotional_Motion_Banner.mp4','assets/videos/03_Promotional_Motion_Banner.mp4'];
  const motionGrid=document.getElementById('motionGrid');
  motionFiles.forEach((source,index)=>{
    const card=document.createElement('article');
    card.className='motion-card reveal';
    card.innerHTML=`<video src="${source}" muted loop playsinline preload="metadata"></video><div class="motion-label"><div><b>Motion ${String(index+1).padStart(2,'0')}</b><br><small>Promotional banner</small></div><button class="play-badge" aria-label="Play motion piece">▶</button></div>`;
    const video=card.querySelector('video');
    const button=card.querySelector('.play-badge');
    button.onclick=async()=>{
      if(video.paused){try{await video.play();button.textContent='Ⅱ'}catch{button.textContent='↗'}}else{video.pause();button.textContent='▶'}
    };
    motionGrid.append(card);
  });
  reveal();

  const menu=document.getElementById('menu');
  const nav=document.getElementById('navlinks');
  menu.onclick=()=>nav.classList.toggle('open');
  nav.querySelectorAll('a').forEach(link=>link.onclick=()=>nav.classList.remove('open'));
  window.addEventListener('scroll',()=>{
    const root=document.documentElement;
    document.getElementById('progress').style.width=(root.scrollTop/(root.scrollHeight-root.clientHeight)*100)+'%';
  });
})();
