const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs');
pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs';
const params=new URLSearchParams(location.search);
const file=params.get('file');
const viewerTitle=document.getElementById('viewerTitle');
const canvas=document.getElementById('pdfCanvas');
const context=canvas.getContext('2d');
const pageNumber=document.getElementById('pageNumber');
const pageCount=document.getElementById('pageCount');
const loading=document.getElementById('loading');
const zoomLabel=document.getElementById('zoomLabel');
const sidebar=document.getElementById('thumbnailSidebar');
const download=document.getElementById('downloadLink');
let pdf=null;
let currentPage=1;
let zoom=1;

if(!file){
  loading.textContent='A PDF file was not specified.';
  throw new Error('Missing PDF file');
}
download.href=file;
viewerTitle.textContent=decodeURIComponent(file.split('/').pop().replace(/[-_]/g,' ').replace(/\.pdf$/i,''));

async function renderPage(number){
  if(!pdf)return;
  currentPage=Math.max(1,Math.min(number,pdf.numPages));
  pageNumber.value=currentPage;
  loading.textContent='Loading page…';
  loading.hidden=false;
  const page=await pdf.getPage(currentPage);
  const viewport=page.getViewport({scale:zoom});
  const outputScale=window.devicePixelRatio||1;
  canvas.width=Math.floor(viewport.width*outputScale);
  canvas.height=Math.floor(viewport.height*outputScale);
  canvas.style.width=Math.floor(viewport.width)+'px';
  canvas.style.height=Math.floor(viewport.height)+'px';
  await page.render({canvasContext:context,viewport,transform:outputScale!==1?[outputScale,0,0,outputScale,0,0]:null}).promise;
  loading.hidden=true;
  document.querySelectorAll('.thumbnail-card').forEach((card,index)=>card.classList.toggle('active',index+1===currentPage));
}
async function createThumbnails(){
  const list=document.getElementById('thumbnailList');
  list.textContent='';
  for(let number=1;number<=pdf.numPages;number++){
    const page=await pdf.getPage(number);
    const viewport=page.getViewport({scale:.18});
    const thumb=document.createElement('button');
    thumb.className='thumbnail-card';
    thumb.setAttribute('aria-label','Page '+number);
    const thumbCanvas=document.createElement('canvas');
    thumbCanvas.width=viewport.width;thumbCanvas.height=viewport.height;
    thumb.append(thumbCanvas);
    thumb.onclick=()=>{renderPage(number);sidebar.classList.remove('open')};
    list.append(thumb);
    await page.render({canvasContext:thumbCanvas.getContext('2d'),viewport}).promise;
  }
}
try{
  const task=pdfjs.getDocument(file);
  pdf=await task.promise;
  pageCount.textContent=pdf.numPages;
  await renderPage(1);
  await createThumbnails();
}catch(error){loading.textContent='The PDF could not be loaded.';console.error(error)}

document.getElementById('prevPage').onclick=()=>renderPage(currentPage-1);
document.getElementById('nextPage').onclick=()=>renderPage(currentPage+1);
pageNumber.onchange=()=>renderPage(Number(pageNumber.value||1));
document.getElementById('zoomIn').onclick=()=>{zoom=Math.min(3,zoom+.25);zoomLabel.textContent=Math.round(zoom*100)+'%';renderPage(currentPage)};
document.getElementById('zoomOut').onclick=()=>{zoom=Math.max(.5,zoom-.25);zoomLabel.textContent=Math.round(zoom*100)+'%';renderPage(currentPage)};
document.getElementById('fullscreen').onclick=async()=>{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.();else await document.exitFullscreen?.()};
document.getElementById('openThumbnails').onclick=()=>sidebar.classList.add('open');
document.getElementById('closeThumbnails').onclick=()=>sidebar.classList.remove('open');

let touchStartX=0;
document.getElementById('viewerStage').addEventListener('touchstart',event=>touchStartX=event.touches[0].clientX,{passive:true});
document.getElementById('viewerStage').addEventListener('touchend',event=>{
  const distance=event.changedTouches[0].clientX-touchStartX;
  if(Math.abs(distance)>55)renderPage(currentPage+(distance<0?1:-1));
},{passive:true});
