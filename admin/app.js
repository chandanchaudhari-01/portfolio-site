(async()=>{
  const config=await fetch('../assets/data/cms-config.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>({enabled:false}));
  const loginView=document.getElementById('loginView');
  const dashboard=document.getElementById('dashboard');
  const setupWarning=document.getElementById('setupWarning');
  const loginStatus=document.getElementById('loginStatus');
  const viewTitle=document.getElementById('viewTitle');
  const viewContent=document.getElementById('viewContent');
  const adminStatus=document.getElementById('adminStatus');
  let session=null;
  let categories=[];
  let projects=[];
  let documents=[];
  let media=[];

  if(!config.enabled||!config.supabaseUrl||!config.anonKey){
    setupWarning.textContent='CMS setup required: configure assets/data/cms-config.json and apply supabase/schema.sql. This admin route is not connected to a live database until configuration is added.';
    setupWarning.classList.add('visible');
  }

  function tokenSession(){
    try{return JSON.parse(sessionStorage.getItem('chandan_cms_session')||'null')}catch{return null}
  }
  function saveSession(value){
    sessionStorage.setItem('chandan_cms_session',JSON.stringify(value));
  }
  function clearSession(){
    sessionStorage.removeItem('chandan_cms_session');
  }
  function headers(extra={}){
    return {'apikey':config.anonKey,'Authorization':'Bearer '+(session?.access_token||config.anonKey),'Content-Type':'application/json',...extra};
  }
  async function authRequest(path,options={}){
    const response=await fetch(config.supabaseUrl+path,{...options,headers:{apikey:config.anonKey,...(options.headers||{})}});
    const text=await response.text();
    let value={};
    try{value=text?JSON.parse(text):{}}catch{value={message:text}}
    if(!response.ok)throw new Error(value.error_description||value.message||'Request failed');
    return value;
  }
  async function rest(path,options={}){
    const response=await fetch(config.supabaseUrl+'/rest/v1/'+path,{...options,headers:headers(options.headers||{})});
    const text=await response.text();
    let value={};
    try{value=text?JSON.parse(text):{}}catch{value={message:text}}
    if(!response.ok)throw new Error(value.message||'Database request failed');
    return value;
  }
  async function verifyAdmin(){
    const payload=JSON.parse(atob(session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
    const rows=await rest('cms_admins?select=active&user_id=eq.'+payload.sub);
    if(!rows[0]?.active)throw new Error('This account is not an active CHANDAN® administrator.');
  }
  function activateDashboard(){
    loginView.hidden=true;
    dashboard.hidden=false;
    loadView('overview');
  }

  document.getElementById('loginForm').onsubmit=async event=>{
    event.preventDefault();
    if(!config.enabled||!config.supabaseUrl||!config.anonKey){
      loginStatus.textContent='CMS configuration is missing.';
      return;
    }
    loginStatus.textContent='Signing in…';
    try{
      session=await authRequest('/auth/v1/token?grant_type=password',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:document.getElementById('email').value.trim(),password:document.getElementById('password').value})
      });
      await verifyAdmin();
      saveSession(session);
      activateDashboard();
    }catch(error){loginStatus.textContent=error.message}
  };
  document.getElementById('logoutButton').onclick=()=>{
    clearSession();session=null;dashboard.hidden=true;loginView.hidden=false;
  };

  session=tokenSession();
  if(session){
    try{await verifyAdmin();activateDashboard()}catch(error){clearSession();session=null;loginStatus.textContent=error.message}
  }

  async function loadAll(){
    categories=await rest('categories?select=*&order=display_order.asc');
    projects=await rest('projects?select=*,project_images(*)&order=display_order.asc');
    documents=await rest('documents?select=*&order=display_order.asc');
    media=await rest('media?select=*&order=created_at.desc');
  }

  function statusBadge(status){return `<span class="status-badge ${status}">${status}</span>`}
  function projectTable(rows){
    return `<div class="panel"><div class="panel-head"><h2>Portfolio projects</h2><button class="primary" id="newProject">New project</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Order</th><th>Title</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows.map(row=>{
      const category=categories.find(item=>item.id===row.category_id);
      return `<tr draggable="true" data-id="${row.id}"><td>${row.display_order||0}</td><td>${escapeHtml(row.title)}</td><td>${escapeHtml(category?.name||'—')}</td><td>${statusBadge(row.status)}</td><td><div class="row-actions"><button data-edit="${row.id}">Edit</button><button data-preview-project="${row.id}">Preview</button><button data-duplicate="${row.id}">Duplicate</button><button data-delete-project="${row.id}">Delete</button></div></td></tr>`;
    }).join('')}</tbody></table></div></div>`;
  }
  function escapeHtml(value=''){
    const div=document.createElement('div');div.textContent=value;return div.innerHTML;
  }
  function slug(value){
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  }
  async function loadView(name){
    viewTitle.textContent=name[0].toUpperCase()+name.slice(1);
    document.querySelectorAll('.nav-item').forEach(item=>item.classList.toggle('active',item.dataset.view===name));
    document.querySelector('.sidebar')?.classList.remove('open');
    if(!session)return;
    try{
      await loadAll();
      if(name==='overview'){
        viewContent.innerHTML=`<div class="stats-grid"><div class="stat-card"><span>Projects</span><strong>${projects.length}</strong></div><div class="stat-card"><span>Published</span><strong>${projects.filter(x=>x.status==='published').length}</strong></div><div class="stat-card"><span>Drafts</span><strong>${projects.filter(x=>x.status==='draft').length}</strong></div><div class="stat-card"><span>PDF documents</span><strong>${documents.length}</strong></div></div><div style="margin-top:14px">${projectTable(projects.slice(0,8))}</div>`;
      }else if(name==='projects'||name==='drafts'||name==='published'){
        const rows=name==='drafts'?projects.filter(x=>x.status==='draft'):name==='published'?projects.filter(x=>x.status==='published'):projects;
        viewContent.innerHTML=projectTable(rows);
      }else if(name==='documents'){
        viewContent.innerHTML=`<div class="panel"><div class="panel-head"><h2>PDF documents</h2><button class="primary" id="newDocument">Upload PDF</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Order</th><th>Title</th><th>Category</th><th>Pages</th><th>Status</th><th>Actions</th></tr></thead><tbody>${documents.map(row=>`<tr><td>${row.display_order||0}</td><td>${escapeHtml(row.title)}</td><td>${escapeHtml(row.category)}</td><td>${row.page_count||'—'}</td><td>${statusBadge(row.status)}</td><td><div class="row-actions"><button data-edit-document="${row.id}">Edit</button><button data-preview-document="${row.id}">Preview</button><button data-delete-document="${row.id}">Delete</button></div></td></tr>`).join('')}</tbody></table></div></div>`;
      }else if(name==='categories'){
        viewContent.innerHTML=`<div class="panel"><div class="panel-head"><h2>Categories</h2><button class="primary" id="newCategory">New category</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Order</th><th>Name</th><th>Slug</th><th>Actions</th></tr></thead><tbody>${categories.map(row=>`<tr draggable="true" data-category-id="${row.id}"><td>${row.display_order||0}</td><td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.slug)}</td><td><div class="row-actions"><button data-edit-category="${row.id}">Edit</button><button data-delete-category="${row.id}">Delete</button></div></td></tr>`).join('')}</tbody></table></div></div>`;
      }else if(name==='media'){
        viewContent.innerHTML=`<div class="panel"><div class="panel-head"><h2>Media library</h2><button class="primary" id="quickMedia">Upload media</button></div><div class="media-toolbar"><input id="mediaSearch" placeholder="Search files"><select id="mediaView"><option value="grid">Grid</option><option value="list">List</option></select></div><div class="media-grid" id="mediaGrid">${media.map(row=>`<div class="media-card" data-name="${escapeHtml(row.name.toLowerCase())}">${row.mime_type?.startsWith('image/')?`<img src="${row.public_url}" alt="${escapeHtml(row.name)}">`:'<div>PDF</div>'}<div><b>${escapeHtml(row.name)}</b><span>${Math.max(1,Math.round(row.size_bytes/1024))} KB</span><button data-delete-media="${row.id}" data-path="${row.storage_path}">Delete</button></div></div>`).join('')}</div></div>`;
      }else if(name==='settings'){
        viewContent.innerHTML=`<div class="panel"><h2>CMS settings</h2><p>Supabase URL: ${escapeHtml(config.supabaseUrl||'Not configured')}</p><p>Public anonymous key: ${config.anonKey?'Configured':'Not configured'}</p><p>Storage bucket: <b>portfolio-media</b></p><p>Private service-role keys are never used in this browser.</p></div>`;
      }
      bindViewActions();
    }catch(error){adminStatus.textContent=error.message}
  }

  function bindViewActions(){
    document.getElementById('newProject')?.addEventListener('click',()=>openProject());
    document.getElementById('newDocument')?.addEventListener('click',()=>openDocument());
    document.getElementById('newCategory')?.addEventListener('click',createCategory);
    const quickMedia=document.getElementById('quickMedia');
    if(quickMedia){
      let input=document.getElementById('mediaUploadInput');
      if(!input){
        input=document.createElement('input');
        input.id='mediaUploadInput';input.type='file';input.multiple=true;input.accept='image/jpeg,image/png,image/webp,application/pdf';
        input.hidden=true;
        document.body.append(input);
        input.onchange=async()=>{
          try{
            for(const file of [...input.files])await uploadFile(file);
            adminStatus.textContent='Media uploaded.';
            loadView('media');
          }catch(error){adminStatus.textContent=error.message}
          input.value='';
        };
      }
      quickMedia.onclick=()=>input.click();
    }
    document.querySelectorAll('[data-edit]').forEach(button=>button.onclick=()=>openProject(button.dataset.edit));
    document.querySelectorAll('[data-preview-project]').forEach(button=>button.onclick=()=>previewProject(button.dataset.previewProject));
    document.querySelectorAll('[data-duplicate]').forEach(button=>button.onclick=()=>duplicateProject(button.dataset.duplicate));
    document.querySelectorAll('[data-delete-project]').forEach(button=>button.onclick=()=>deleteProject(button.dataset.deleteProject));
    document.querySelectorAll('[data-edit-document]').forEach(button=>button.onclick=()=>openDocument(button.dataset.editDocument));
    document.querySelectorAll('[data-preview-document]').forEach(button=>button.onclick=()=>previewDocument(button.dataset.previewDocument));
    document.querySelectorAll('[data-delete-document]').forEach(button=>button.onclick=()=>deleteDocument(button.dataset.deleteDocument));
    document.querySelectorAll('[data-edit-category]').forEach(button=>button.onclick=()=>editCategory(button.dataset.editCategory));
    document.querySelectorAll('[data-delete-category]').forEach(button=>button.onclick=()=>deleteCategory(button.dataset.deleteCategory));
    document.querySelectorAll('[data-delete-media]').forEach(button=>button.onclick=()=>deleteMedia(button.dataset.deleteMedia,button.dataset.path));
    const reorderRows=[...document.querySelectorAll('tbody tr[draggable="true"]')];
    reorderRows.forEach(row=>{
      row.ondragstart=()=>row.dataset.dragging='true';
      row.ondragend=()=>delete row.dataset.dragging;
      row.ondragover=event=>event.preventDefault();
      row.ondrop=async event=>{
        event.preventDefault();
        const dragged=document.querySelector('tr[data-dragging="true"]');
        if(!dragged||dragged===row)return;
        const tbody=row.parentElement;
        tbody.insertBefore(dragged,row);
        const ordered=[...tbody.querySelectorAll('tr')];
        for(let index=0;index<ordered.length;index++){
          const id=ordered[index].dataset.id;
          await rest('projects?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({display_order:(index+1)*10})});
        }
        adminStatus.textContent='Project order saved.';
        loadView(viewTitle.textContent.toLowerCase());
      };
    });
    const categoryRows=[...document.querySelectorAll('tr[data-category-id]')];
    categoryRows.forEach(row=>{
      row.ondragstart=()=>row.dataset.categoryDragging='true';
      row.ondragend=()=>delete row.dataset.categoryDragging;
      row.ondragover=event=>event.preventDefault();
      row.ondrop=async event=>{
        event.preventDefault();
        const dragged=document.querySelector('tr[data-category-dragging="true"]');
        if(!dragged||dragged===row)return;
        const tbody=row.parentElement;
        tbody.insertBefore(dragged,row);
        const ordered=[...tbody.querySelectorAll('tr')];
        for(let index=0;index<ordered.length;index++){
          await rest('categories?id=eq.'+ordered[index].dataset.categoryId,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({display_order:(index+1)*10})});
        }
        adminStatus.textContent='Category order saved.';
        loadView('categories');
      };
    });
    const mediaSearch=document.getElementById('mediaSearch');
    mediaSearch?.addEventListener('input',()=>{
      const query=mediaSearch.value.toLowerCase();
      document.querySelectorAll('.media-card').forEach(card=>card.hidden=!card.dataset.name.includes(query));
    });
  }

  function openProject(id){
    const project=id?projects.find(item=>item.id===id):null;
    document.getElementById('projectDialogTitle').textContent=project?'Edit project':'New project';
    document.getElementById('projectId').value=project?.id||'';
    document.getElementById('projectTitle').value=project?.title||'';
    document.getElementById('projectDescription').value=project?.description||'';
    document.getElementById('projectClient').value=project?.client_name||'';
    document.getElementById('projectDate').value=project?.project_date||'';
    document.getElementById('projectTags').value=(project?.tags||[]).join(', ');
    document.getElementById('projectOrder').value=project?.display_order||0;
    document.getElementById('projectStatus').value=project?.status||'draft';
    document.getElementById('projectFeatured').checked=!!project?.featured;
    const select=document.getElementById('projectCategory');
    select.innerHTML=categories.map(category=>`<option value="${category.id}" ${project?.category_id===category.id?'selected':''}>${escapeHtml(category.name)}</option>`).join('');
    document.getElementById('projectDialog').showModal();
  }
  async function sha256(file){
    const buffer=await file.arrayBuffer();
    const digest=await crypto.subtle.digest('SHA-256',buffer);
    return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
  }
  async function uploadFile(file){
    if(file.size>50*1024*1024)throw new Error('Files must be 50 MB or smaller.');
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)&&file.type!== 'application/pdf')throw new Error('Unsupported file type.');
    const digest=await sha256(file);
    const duplicate=media.find(item=>item.sha256===digest);
    if(duplicate)throw new Error(`Duplicate detected: ${duplicate.name} is already in the media library.`);
    const name=slug(file.name.replace(/\.[^.]+$/,''))+'-'+Date.now()+'.'+(file.name.split('.').pop().toLower());
    const path='uploads/'+name;
    const response=await fetch(config.supabaseUrl+'/storage/v1/object/portfolio-media/'+path,{
      method:'POST',headers:{apikey:config.anonKey,Authorization:'Bearer '+session.access_token,'Content-Type':file.type,'x-upsert':'false'},body:file
    });
    if(!response.ok){const text=await response.text();throw new Error(text||'Upload failed')}
    const publicUrl=config.supabaseUrl+'/storage/v1/object/public/portfolio-media/'+path;
    await rest('media',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:file.name,mime_type:file.type,size_bytes:file.size,storage_path:path,public_url:publicUrl,sha256:digest})});
    return {path,publicUrl,digest};
  }
  document.getElementById('projectForm').onsubmit=async event=>{
    event.preventDefault();
    try{
      const id=document.getElementById('projectId').value;
      const title=document.getElementById('projectTitle').value.trim();
      const payload={
        title,
        slug:slug(title)+'-'+(id?'existing':Date.now()),
        category_id:document.getElementById('projectCategory').value,
        description:document.getElementById('projectDescription').value.trim(),
        client_name:document.getElementById('projectClient').value.trim(),
        project_date:document.getElementById('projectDate').value||null,
        tags:document.getElementById('projectTags').value.split(',').map(x=>x.trim()).filter(Boolean),
        featured:document.getElementById('projectFeatured').checked,
        display_order:Number(document.getElementById('projectOrder').value||0),
        status:document.getElementById('projectStatus').value
      };
      let projectId=id;
      if(id){
        await rest('projects?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(payload)});
      }else{
        const rows=await rest('projects',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(payload)});
        projectId=rows[0].id;
      }
      const files=[...document.getElementById('projectFiles').files];
      for(let index=0;index<files.length;index++){
        const uploaded=await uploadFile(files[index]);
        await rest('project_images',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({project_id:projectId,storage_path:uploaded.path,public_url:uploaded.publicUrl,alt_text:title,display_order:index,sha256:uploaded.digest})});
      }
      document.getElementById('projectDialog').close();
      adminStatus.textContent='Project saved.';
      loadView('projects');
    }catch(error){adminStatus.textContent=error.message}
  };
  document.getElementById('closeProject').onclick=()=>document.getElementById('projectDialog').close();

  async function duplicateProject(id){
    const project=projects.find(item=>item.id===id);
    if(!project)return;
    const copy={...project,id:undefined,slug:project.slug+'-copy-'+Date.now(),title:project.title+' (Copy)',status:'draft',created_at:undefined,updated_at:undefined,project_images:undefined};
    const rows=await rest('projects',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(copy)});
    for(const image of project.project_images||[]){
      await rest('project_images',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({project_id:rows[0].id,storage_path:image.storage_path,public_url:image.public_url,alt_text:image.alt_text,display_order:image.display_order,sha256:image.sha256})});
    }
    adminStatus.textContent='Project duplicated.';
    loadView('projects');
  }
  async function deleteProject(id){
    if(!confirm('Delete this project and its project images?'))return;
    await rest('projects?id=eq.'+id,{method:'DELETE',headers:{Prefer:'return=minimal'}});
    adminStatus.textContent='Project deleted.';
    loadView('projects');
  }
  function previewProject(id){
    const project=projects.find(item=>item.id===id);
    if(!project)return;
    const preview=document.getElementById('previewContent');
    preview.innerHTML=`${project.project_images?.[0]?`<img src="${project.project_images[0].public_url}" alt="${escapeHtml(project.title)}">`:'<p>No artwork uploaded.</p>'}<h2>${escapeHtml(project.title)}</h2><p>${escapeHtml(project.description||project.client_name||'')}</p>`;
    document.getElementById('previewDialog').showModal();
  }
  document.getElementById('closePreview').onclick=()=>document.getElementById('previewDialog').close();
  document.getElementById('previewProject').onclick=()=>{
    const id=document.getElementById('projectId').value;
    if(id)previewProject(id);else{
      document.getElementById('previewContent').innerHTML=`<h2>${escapeHtml(document.getElementById('projectTitle').value||'Untitled project')}</h2><p>${escapeHtml(document.getElementById('projectDescription').value)}</p>`;
      document.getElementById('previewDialog').showModal();
    }
  };

  async function openDocument(id){
    const documentRow=id?documents.find(item=>item.id===id):null;
    document.getElementById('documentDialogTitle').textContent=documentRow?'Edit document':'New document';
    document.getElementById('documentId').value=documentRow?.id||'';
    document.getElementById('documentTitle').value=documentRow?.title||'';
    document.getElementById('documentDescription').value=documentRow?.description||'';
    document.getElementById('documentCategory').value=documentRow?.category||'Portfolio';
    document.getElementById('documentTags').value=(documentRow?.tags||[]).join(', ');
    document.getElementById('documentOrder').value=documentRow?.display_order||0;
    document.getElementById('documentStatus').value=documentRow?.status||'draft';
    document.getElementById('documentFeatured').checked=!!documentRow?.featured;
    document.getElementById('documentDialog').showModal();
  }
  async function detectPdfPageCount(file){
    try{
      const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs';
      const task=pdfjs.getDocument({data:await file.arrayBuffer()});
      const pdf=await task.promise;
      return pdf.numPages;
    }catch{return 0}
  }
  document.getElementById('documentForm').onsubmit=async event=>{
    event.preventDefault();
    try{
      const id=document.getElementById('documentId').value;
      const title=document.getElementById('documentTitle').value.trim();
      let existing=id?documents.find(item=>item.id===id):null;
      let pdfUrl=existing?.pdf_url||'';
      let storagePath=existing?.storage_path||'';
      let coverUrl=existing?.cover_url||null;
      let coverStoragePath=existing?.cover_storage_path||null;
      let fileSize=existing?.file_size||null;
      let pageCount=existing?.page_count||null;
      let sha256Value=existing?.sha256||null;
      const pdfFile=document.getElementById('documentPdf').files[0];
      if(pdfFile){
        if(pdfFile.type!=='application/pdf')throw new Error('Only PDF files are allowed.');
        if(pdfFile.size>50*1024*1024)throw new Error('PDFs must be 50 MB or smaller.');
        const uploaded=await uploadFile(pdfFile);
        pdfUrl=uploaded.publicUrl;storagePath=uploaded.path;fileSize=pdfFile.size;sha256Value=uploaded.digest;
        pageCount=await detectPdfPageCount(pdfFile);
      }
      const coverFile=document.getElementById('documentCover').files[0];
      if(coverFile){
        const uploadedCover=await uploadFile(coverFile);
        coverUrl=uploadedCover.publicUrl;coverStoragePath=uploadedCover.path;
      }
      if(!pdfUrl)throw new Error('A PDF file is required.');
      const payload={title,slug:slug(title)+'-'+(id?'existing':Date.now()),description:document.getElementById('documentDescription').value.trim(),category:document.getElementById('documentCategory').value.trim(),tags:document.getElementById('documentTags').value.split(',').map(x=>x.trim()).filter(Boolean),cover_url:coverUrl,pdf_url:pdfUrl,storage_path:storagePath,cover_storage_path:coverStoragePath,file_size:fileSize,page_count:pageCount,featured:document.getElementById('documentFeatured').checked,display_order:Number(document.getElementById('documentOrder').value||0),status:document.getElementById('documentStatus').value,sha256:sha256Value};
      if(id)await rest('documents?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(payload)});
      else await rest('documents',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(payload)});
      document.getElementById('documentDialog').close();
      adminStatus.textContent='Document saved.';
      loadView('documents');
    }catch(error){adminStatus.textContent=error.message}
  };
  document.getElementById('closeDocument').onclick=()=>document.getElementById('documentDialog').close();
  async function deleteDocument(id){
    if(!confirm('Delete this PDF document?'))return;
    await rest('documents?id=eq.'+id,{method:'DELETE',headers:{Prefer:'return=minimal'}});
    adminStatus.textContent='Document deleted.';
    loadView('documents');
  }
  function previewDocument(id){
    const documentRow=documents.find(item=>item.id===id);
    if(!documentRow)return;
    document.getElementById('previewContent').innerHTML=`<iframe src="../pdf-viewer.html?file=${encodeURIComponent(documentRow.pdf_url)}" title="${escapeHtml(documentRow.title)}" style="width:90vw;height:80vh;border:0"></iframe><h2>${escapeHtml(documentRow.title)}</h2><p>${escapeHtml(documentRow.description||'')}</p>`;
    document.getElementById('previewDialog').showModal();
  }
  document.getElementById('previewDocument').onclick=()=>{
    const id=document.getElementById('documentId').value;
    if(id)previewDocument(id);else{
      document.getElementById('previewContent').innerHTML='<p>Save the document before previewing the published viewer.</p>';
      document.getElementById('previewDialog').showModal();
    }
  };

  async function createCategory(){
    const name=prompt('Category name');
    if(!name)return;
    await rest('categories',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:name.trim(),slug:slug(name),display_order:categories.length*10})});
    adminStatus.textContent='Category created.';
    loadView('categories');
  }
  async function editCategory(id){
    const category=categories.find(item=>item.id===id);
    const name=prompt('Category name',category?.name||'');
    if(!name)return;
    await rest('categories?id=eq.'+id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:name.trim(),slug:slug(name)})});
    adminStatus.textContent='Category updated.';
    loadView('categories');
  }
  async function deleteCategory(id){
    if(!confirm('Delete this category?'))return;
    await rest('categories?id=eq.'+id,{method:'DELETE',headers:{Prefer:'return=minimal'}});
    adminStatus.textContent='Category deleted.';
    loadView('categories');
  }
  async function deleteMedia(id,path){
    if(!confirm('Delete this media file? It may be used by a published project or document.'))return;
    await fetch(config.supabaseUrl+'/storage/v1/object/portfolio-media/'+path,{method:'DELETE',headers:{apikey:config.anonKey,Authorization:'Bearer '+session.access_token}});
    await rest('media?id=eq.'+id,{method:'DELETE',headers:{Prefer:'return=minimal'}});
    adminStatus.textContent='Media deleted.';
    loadView('media');
  }

  document.querySelectorAll('.nav-item').forEach(button=>button.onclick=()=>loadView(button.dataset.view));
  document.getElementById('mobileMenu').onclick=()=>document.querySelector('.sidebar').classList.toggle('open');
  document.getElementById('quickUpload').onclick=()=>loadView('media');
})();
