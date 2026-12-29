const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const LANGS=['ar','en'];
function L(){try{return localStorage.getItem('tx-lang')||'ar'}catch(e){return 'ar'}}
function setLang(l){try{localStorage.setItem('tx-lang',l)}catch(e){}applyLang()}
function t(ar,en){return L()==='ar'?ar:en}
function applyLang(){
  const l=L(),html=document.documentElement;
  html.lang=l;html.dir=l==='ar'?'rtl':'ltr';
  $$('[data-en]').forEach(el=>{
    if(el.dataset.ar===undefined)el.dataset.ar=el.innerHTML;
    el.innerHTML=l==='ar'?el.dataset.ar:el.dataset.en;
  });
  $$('[data-en-ph]').forEach(el=>{
    if(el.dataset.arPh===undefined)el.dataset.arPh=el.placeholder||'';
    el.placeholder=l==='ar'?el.dataset.arPh:el.dataset.enPh;
  });
  const b=$('#langBtn');if(b)b.textContent=l==='ar'?'EN':'عربي';
  const m=$('#mnav');if(m)m.classList.remove('open');
  document.dispatchEvent(new CustomEvent('langchange'));
}
function lvl(n){return t(['مسجّل','موثّق مستنديًا','موثّق بزيارة'][n-1],['Registered','Documents verified','Site verified'][n-1])}
function lvlCls(n){return n===3?'v3':n===2?'v2':'v1'}
function catName(id){const c=CATS.find(x=>x.id===id);return c?c[L()]:''}
function productCard(p){
  return `<article class="card">
    <div class="thumb"><img src="${p.img}" alt="${p[L()].name}" loading="lazy" width="900" height="675"></div>
    <div class="body">
      <span class="badge">${catName(p.cat)}</span>
      <h3><a class="stretch" href="p/${p.slug}.html">${p[L()].name}</a></h3>
      <div class="foot"><span class="meta">${t('أقل كمية','MOQ')}: ${p.specs[3].v[L()]}</span>
        <a class="btn ghost" href="rfq.html?p=${p.id}">${t('اطلب عرض سعر','Request quote')}</a></div>
    </div></article>`;
}
const WA_NUM='201115413154';
const W3F='https://api.web3forms.com/submit';
const W3KEY='80340883-f7c3-463d-a906-9bddcd4bb234';
function formHead(){return document.body.dataset.page==='rfq'
  ? t('طلب عرض سعر — TRADEXA','Request for quote — TRADEXA')
  : t('رسالة من موقع TRADEXA','Message from the TRADEXA site')}
function fieldRows(f){
  return [...f.querySelectorAll('input,select,textarea')]
    .filter(el=>el.type!=='hidden'&&el.type!=='checkbox'&&el.name!=='botcheck')
    .map(el=>{
      const lab=el.id?f.querySelector('label[for="'+el.id+'"]'):null;
      const label=(lab?lab.textContent:el.name||el.id||'').trim().replace(/\s+/g,' ');
      let v=el.tagName==='SELECT'?(el.selectedOptions[0]?el.selectedOptions[0].textContent:''):el.value;
      v=(v||'').trim();
      return v?{name:el.name||el.id,label:label,value:v}:null;
    }).filter(Boolean);
}
function waText(f){return formHead()+'\n\n'+fieldRows(f).map(r=>r.label+': '+r.value).join('\n')}
function waLink(text){return 'https://wa.me/'+WA_NUM+'?text='+encodeURIComponent(text)}
function bindForms(){
  $$('form[data-send]').forEach(f=>{
    const waBtn=f.querySelector('[data-wa-btn]');
    if(waBtn)waBtn.addEventListener('click',()=>{
      if(!f.reportValidity())return;
      window.open(waLink(waText(f)),'_blank');
    });
    f.addEventListener('submit',async e=>{
      e.preventDefault();
      const m=f.querySelector('.formmsg'), btn=f.querySelector('[type=submit]');
      const hp=f.querySelector('[name=botcheck]');
      if(hp&&hp.checked)return;
      const rows=fieldRows(f);
      const sel=f.querySelector('[name=product]');
      const prod=sel&&sel.selectedOptions[0]?sel.selectedOptions[0].textContent:'';
      const comp=f.querySelector('[name=company]');
      const payload={access_key:W3KEY,from_name:'TRADEXA website',
        subject:(document.body.dataset.page==='rfq'?'TRADEXA RFQ':'TRADEXA message')+(prod?' — '+prod:'')+(comp&&comp.value?' — '+comp.value:''),
        page:document.body.dataset.page||''};
      rows.forEach(r=>payload[r.name]=r.value);
      const href=waLink(waText(f));
      if(btn)btn.disabled=true;
      if(m){m.className='formmsg show';m.textContent=t('بنبعت الطلب…','Sending your request…')}
      try{
        const r=await fetch(W3F,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
        const j=await r.json().catch(()=>({}));
        if(!r.ok||!j.success)throw new Error(j.message||('HTTP '+r.status));
        f.reset();
        if(m){m.className='formmsg ok show';
          m.innerHTML=t('وصلنا طلبك. مكتب التصدير هيرد عليك في 24 ساعة على الإيميل اللي كتبته.','We got your request. The export desk replies within 24 hours to the email you gave.')+
          ' <a href="'+href+'" target="_blank" rel="noopener">'+t('عايز تبعتها على واتساب كمان؟','Also send it on WhatsApp?')+'</a>';}
      }catch(err){
        if(m){m.className='formmsg err show';
          m.innerHTML=t('مقدرناش نبعت الطلب من المتصفح. ابعته على واتساب بدل كده:','We could not send it from the browser. Send it on WhatsApp instead:')+
          ' <a href="'+href+'" target="_blank" rel="noopener">'+t('افتح واتساب','Open WhatsApp')+'</a>';}
      }finally{if(btn)btn.disabled=false}
    });
  });
}
function render(){
  const page=document.body.dataset.page;
  if(page==='home'){
    $('#featured').innerHTML=PRODUCTS.slice(0,6).map(productCard).join('');
    const sc=$('#sups'); if(sc) sc.innerHTML=SUPPLIER_CATS.map(c=>`<div class="card" style="padding:18px"><h3 style="margin:0">${c[L()]}</h3><p class="note" style="margin:8px 0 0">${L()==='ar'?c.dar:c.den}</p></div>`).join('');
    $('#cats').innerHTML=CATS.map(c=>`<a class="chip" href="products.html?cat=${c.id}">${c[L()]}</a>`).join('');
  }
  if(page==='products'){
    const q=new URLSearchParams(location.search).get('cat')||'all';
    const chips=[{id:'all',ar:'كل القطاعات',en:'All sectors'}].concat(CATS);
    $('#filters').innerHTML=chips.map(c=>`<button class="chip" data-cat="${c.id}" aria-pressed="${c.id===q}">${c[L()]}</button>`).join('');
    const draw=id=>{
      $$('#filters .chip').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.cat===id)));
      const list=id==='all'?PRODUCTS:PRODUCTS.filter(p=>p.cat===id);
      $('#plist').innerHTML=list.map(productCard).join('');
      $('#pcount').textContent=t(`${list.length} منتج`,`${list.length} products`);
    };
    draw(q);
    $$('#filters .chip').forEach(x=>x.addEventListener('click',()=>draw(x.dataset.cat)));
  }
  if(page==='product'){
    const id=new URLSearchParams(location.search).get('id')||'p1';
    const p=PRODUCTS.find(x=>x.id===id)||PRODUCTS[0];
    if(p.slug&&!location.search.includes('raw')){location.replace('p/'+p.slug+'.html');return}
    document.title=`${p[L()].name} · TRADEXA`;
    $('#pname').textContent=p[L()].name;
    $('#pcat').textContent=catName(p.cat);
    $('#pdesc').textContent=p[L()].desc;
    $('#pimg').src=''+p.img;
    $('#pimg').alt=p[L()].name;
    const _th=$('#thumbs'); if(_th) _th.style.display='none';
    $('#specs').innerHTML=p.specs.map(r=>`<tr><th>${r.k[L()]}</th><td>${r.v[L()]}</td></tr>`).join('');
    $('#rfqBtn').href='rfq.html?p='+p.id;
    const rn=$('#rfqName');if(rn)rn.textContent=p[L()].name;
    const _rel=PRODUCTS.filter(x=>x.cat===p.cat&&x.id!==p.id), _fill=PRODUCTS.filter(x=>x.cat!==p.cat&&x.id!==p.id);
    $('#related').innerHTML=[..._rel,..._fill].slice(0,3).map(productCard).join('')||productCard(PRODUCTS[0]);
    $$('#thumbs img').forEach(im=>im.addEventListener('click',()=>{
      $$('#thumbs img').forEach(x=>x.removeAttribute('aria-current'));
      im.setAttribute('aria-current','true');$('#pimg').src=im.src;
    }));
  }
  if(page==='rfq'){
    const sel=$('#f-product');
    if(sel){
      const pre=new URLSearchParams(location.search).get('p');
      sel.innerHTML=PRODUCTS.map(p=>`<option value="${p.id}" ${p.id===pre?'selected':''}>${p[L()].name}</option>`).join('')
        +`<option value="other">${t('منتج تاني / مواصفة خاصة','Another product / custom spec')}</option>`;
    }
  }
  if(page==='suppliers'){
    const sl=$('#slist'); if(sl) sl.innerHTML=SUPPLIER_CATS.map(c=>`<div class="card" style="padding:20px"><h3 style="margin:0 0 6px">${c[L()]}</h3><p class="note" style="margin:0">${L()==='ar'?c.dar:c.den}</p></div>`).join('');
  }
}
function init(){
  const qp=new URLSearchParams(location.search).get('lang');
  if(qp&&LANGS.indexOf(qp)>-1){try{localStorage.setItem('tx-lang',qp)}catch(e){}}
  const b=$('#langBtn');if(b)b.addEventListener('click',()=>setLang(L()==='ar'?'en':'ar'));
  const bg=$('#burger');if(bg)bg.addEventListener('click',()=>$('#mnav').classList.toggle('open'));
  bindForms();
  document.addEventListener('langchange',render);
  applyLang();
}
document.addEventListener('DOMContentLoaded',init);
