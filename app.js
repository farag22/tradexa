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
function supName(id){const s=SUPPLIERS.find(x=>x.id===id);return s?s[L()].name:''}
function productCard(p){
  const s=SUPPLIERS.find(x=>x.id===p.sup);
  return `<article class="card">
    <div class="thumb"><img src="${p.img}" alt="${p[L()].name}" loading="lazy" width="900" height="675"></div>
    <div class="body">
      <span class="badge">${catName(p.cat)}</span>
      <h3><a class="stretch" href="product.html?id=${p.id}">${p[L()].name}</a></h3>
      <div class="meta">${s[L()].name} · <span class="badge ${lvlCls(s.level)} dot">${lvl(s.level)}</span></div>
      <div class="foot"><span class="meta">${t('أقل كمية','MOQ')}: ${p.specs[3].v[L()]}</span>
        <a class="btn ghost" href="rfq.html?p=${p.id}">${t('اطلب عرض سعر','Request quote')}</a></div>
    </div></article>`;
}
function supplierCard(s){
  const n=PRODUCTS.filter(p=>p.sup===s.id).length;
  return `<article class="card">
    <div class="body" style="padding:16px">
      <div class="supplier-row" style="margin:0 0 10px">
        <div class="avatar">${s[L()].name.trim().charAt(0)}</div>
        <div><h3 style="margin:0"><a class="stretch" href="supplier.html?id=${s.id}">${s[L()].name}</a></h3>
        <div class="meta">${s[L()].city} · ${t('منذ','since')} ${s.since}</div></div>
      </div>
      <p class="meta" style="margin:0 0 8px">${s[L()].about}</p>
      <div class="pill-row"><span class="badge ${lvlCls(s.level)} dot">${lvl(s.level)}</span>
        <span class="badge">${n} ${t('منتج','products')}</span></div>
    </div></article>`;
}
function bindForms(){
  const WA='201115413154';
  $$('form[data-wa]').forEach(f=>{
    f.addEventListener('submit',e=>{
      e.preventDefault();
      const rows=[...f.querySelectorAll('input,select,textarea')].map(el=>{
        const lab=el.id?f.querySelector('label[for="'+el.id+'"]'):null;
        const name=(lab?lab.textContent:el.id||'').trim().replace(/\s+/g,' ');
        let v = el.tagName==='SELECT' ? (el.selectedOptions[0]?el.selectedOptions[0].textContent:'') : el.value;
        v=(v||'').trim();
        return v?name+': '+v:null;
      }).filter(Boolean);
      const head = document.body.dataset.page==='rfq'
        ? t('طلب عرض سعر — TRADEXA','Request for quote — TRADEXA')
        : t('رسالة من موقع TRADEXA','Message from the TRADEXA site');
      const text = head+'\n\n'+rows.join('\n');
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(text),'_blank');
      const m=f.querySelector('.formmsg');
      if(m){m.textContent=t('جهّزنا رسالتك وفتحنا واتساب — ابعت هناك وهنرد عليك من مكتب التصدير. لو مفتحش، كلّمنا على 0111 541 3154.',
                            'We prepared your message and opened WhatsApp. Send it there and the export desk replies. If it did not open, call 0111 541 3154.');
        m.className='formmsg ok show'}
    });
  });
}
function render(){
  const page=document.body.dataset.page;
  if(page==='home'){
    $('#featured').innerHTML=PRODUCTS.slice(0,6).map(productCard).join('');
    $('#sups').innerHTML=SUPPLIERS.slice(0,3).map(supplierCard).join('');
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
    const s=SUPPLIERS.find(x=>x.id===p.sup);
    document.title=`${p[L()].name} · TRADEXA`;
    $('#pname').textContent=p[L()].name;
    $('#pcat').textContent=catName(p.cat);
    $('#pdesc').textContent=p[L()].desc;
    $('#pimg').src=''+p.img;
    $('#pimg').alt=p[L()].name;
    const _ims=[...new Set([p.img,s.img])];
    $('#thumbs').innerHTML=_ims.map((im,i)=>`<img src="${im}" alt="" ${i===0?'aria-current="true"':''} loading="lazy">`).join('');
    $('#specs').innerHTML=p.specs.map(r=>`<tr><th>${r.k[L()]}</th><td>${r.v[L()]}</td></tr>`).join('');
    $('#sup').innerHTML=`<div class="supplier-row"><div class="avatar">${s[L()].name.trim().charAt(0)}</div>
      <div style="flex:1"><a href="supplier.html?id=${s.id}" style="font-weight:700">${s[L()].name}</a>
      <div class="meta">${s[L()].city} · <span class="badge ${lvlCls(s.level)} dot">${lvl(s.level)}</span></div></div></div>`;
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
    $('#slist').innerHTML=SUPPLIERS.map(supplierCard).join('');
  }
  if(page==='supplier'){
    const id=new URLSearchParams(location.search).get('id')||'s1';
    const s=SUPPLIERS.find(x=>x.id===id)||SUPPLIERS[0];
    document.title=`${s[L()].name} · TRADEXA`;
    $('#sname').textContent=s[L()].name;
    const n2=$('#sname2');if(n2)n2.textContent=s[L()].name;
    $('#scity').textContent=s[L()].city;
    $('#sabout').textContent=s[L()].about;
    $('#savatar').textContent=s[L()].name.trim().charAt(0);
    $('#slevel').className='badge '+lvlCls(s.level)+' dot';
    $('#slevel').textContent=lvl(s.level);
    $('#simg').src=''+s.img;
    $('#ssince').textContent=s.since;
    $('#smarkets').textContent=s.markets[L()].join(' · ');
    $('#sproducts').innerHTML=PRODUCTS.filter(p=>p.sup===s.id).map(productCard).join('')||`<p class="note">${t('مفيش منتجات معروضة للمورد ده لسه.','No products listed for this supplier yet.')}</p>`;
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
