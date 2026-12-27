'use client';
import {useEffect,useState} from 'react';
const cats=['Shirts','T-Shirts','Trousers & Denim','Outerwear'];
async function api(url,method='GET',body){
  const r=await fetch('/api'+url,{method,headers:{'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
  const j=await r.json().catch(()=>({})); if(!r.ok) throw new Error(j.error||'Request failed'); return j;
}
export default function Admin(){
  const [ok,setOk]=useState(false),[items,setItems]=useState([]),[slides,setSlides]=useState([]),[slideDraft,setSlideDraft]=useState({}),[slideFile,setSlideFile]=useState('');
  const [msg,setMsg]=useState(''),[file,setFile]=useState(''),[tab,setTab]=useState('products');
  const load=()=>api('/products').then(setItems);
  const loadSlides=()=>api('/slides').then(data=>{setSlides(data);setSlideDraft(Object.fromEntries(data.map(s=>[s._id,{...s}])));});
  useEffect(()=>{api('/auth/me').then(()=>{setOk(true);load();loadSlides()}).catch(()=>{})},[]);
  const run=async(fn,done)=>{try{await fn();setMsg(done);await load();return true}catch(e){setMsg(e.message);await load().catch(()=>{});return false}};
  const runSlide=async(fn,done)=>{try{await fn();setMsg(done);await loadSlides();return true}catch(e){setMsg(e.message);return false}};
  const data=e=>{e.preventDefault();return Object.fromEntries(new FormData(e.target))};
  if(!ok) return <section className="grid min-h-[65vh] place-items-center px-4 py-12">
    <form className="w-full max-w-md rounded-sm bg-white p-7 shadow-xl ring-1 ring-cobalt/10 space-y-5" onSubmit={async e=>{const b=data(e);if(await run(()=>api('/auth/login','POST',b),''))setOk(true)}}>
      <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-cobalt/70">Element</p><h1 className="mt-2 text-4xl text-cobalt">Admin</h1></div>
      <label className="block text-sm font-semibold text-ink">Email<input name="email" type="email" placeholder="you@example.com" required className="field mt-2"/></label>
      <label className="block text-sm font-semibold text-ink">Password<input name="password" type="password" placeholder="Password" required className="field mt-2"/></label>
      <button className="btn w-full">Log in</button><p role="alert" className="text-sm text-red-700">{msg}</p>
    </form>
  </section>;
  const add=async e=>{const b=data(e),form=e.target,list=s=>s.split(',').map(v=>v.trim()).filter(Boolean);
    if(await run(()=>api('/products','POST',{...b,sizes:list(b.sizes),colors:list(b.colors),inStock:!!b.inStock,image:file||b.image}),'Product added')){form.reset();setFile('')}};
  const deleteProduct=async p=>{
    if(!confirm(`Delete ${p.title}?`))return;
    try{await api('/products/'+p._id,'DELETE');setItems(current=>current.filter(x=>x._id!==p._id));setMsg('Product deleted')}
    catch(e){setMsg(e.message)}
  };
  const addSlide=async e=>{
    const b=data(e),form=e.target;
    if(await runSlide(()=>api('/slides','POST',{...b,imageUrl:slideFile||b.imageUrl,order:Number(b.order||0)}),'Slide added')){form.reset();setSlideFile('')}
  };
  return <div className="max-w-4xl mx-auto p-4 space-y-8"><h1 className="text-3xl">Inventory</h1>
    <button onClick={async()=>{await api('/auth/logout','POST');setOk(false)}}>Log out</button>
    <p role="status" className="font-semibold">{msg}</p>
    <div className="flex gap-2 border-b">
      <button onClick={()=>setTab('products')} className={`px-4 py-2 ${tab==='products'?'border-b-2 border-cobalt font-semibold':''}`}>Products</button>
      <button onClick={()=>setTab('slides')} className={`px-4 py-2 ${tab==='slides'?'border-b-2 border-cobalt font-semibold':''}`}>Slideshow Management</button>
    </div>
    {tab==='products'&&<>
    <form onSubmit={add} className="grid sm:grid-cols-2 gap-3">
      {[['title','Title'],['sku','SKU'],['price','Price (₹)','number'],['stock','Stock count','number'],['sizes','Sizes: S, M, L'],['colors','Colours: Black, White'],['offer','Offer: 18% off (optional)']].map(([n,l,t])=><input key={n} name={n} placeholder={l} aria-label={l} type={t||'text'} min={t==='number'?'0':undefined} required={n!=='offer'} className="field"/>)}
      <select name="category" className="field" aria-label="Category">{cats.map(c=><option key={c}>{c}</option>)}</select>
      <input name="image" type="url" placeholder="Image URL" className="field" required={!file}/>
      <label>Or upload (max 5 MB)<input type="file" accept="image/*" onChange={e=>{const x=e.target.files[0];if(!x)return setFile('');if(x.size>5e6)return setMsg('Image is over 5 MB');const r=new FileReader();r.onload=()=>setFile(r.result);r.readAsDataURL(x)}}/></label>
      <label><input type="checkbox" name="inStock" defaultChecked/> In stock</label><button className="btn">Add product</button></form>
    <ul>{items.map(p=><li key={p._id} className="flex flex-wrap items-center gap-3 border-b py-3"><img src={p.image} alt="" className="h-14"/><span className="flex-1">{p.title} ({p.sku})</span>
      {['price','stock'].map(k=><label key={k}>{k} <input key={p[k]} type="number" min="0" defaultValue={p[k]} className="field !w-24" onBlur={e=>e.target.value!==''&&+e.target.value!==p[k]&&run(()=>api('/products/'+p._id,'PATCH',{[k]:+e.target.value}),'Saved')}/></label>)}
      <label>Offer<input key={p.offer} defaultValue={p.offer||''} placeholder="18% off" className="field !w-32" onBlur={e=>e.target.value!==p.offer&&run(()=>api('/products/'+p._id,'PATCH',{offer:e.target.value.trim()}),'Saved')}/></label>
      <label><input type="checkbox" checked={p.inStock} onChange={e=>run(()=>api('/products/'+p._id,'PATCH',{inStock:e.target.checked}),'Saved')}/> In stock</label>
      <button type="button" className="text-red-700" onClick={()=>deleteProduct(p)}>Delete</button></li>)}</ul>
    </>}
    {tab==='slides'&&<>
      <form onSubmit={addSlide} className="grid sm:grid-cols-2 gap-3 rounded border p-4">
        <input name="title" placeholder="Title" className="field"/>
        <input name="subtitle" placeholder="Subtitle" className="field"/>
        <input name="order" type="number" defaultValue={slides.length} className="field"/>
        <input name="imageUrl" type="url" placeholder="Image URL" className="field" required={!slideFile}/>
        <label className="sm:col-span-2">Or upload (max 5 MB)<input type="file" accept="image/*" onChange={e=>{const x=e.target.files[0];if(!x)return setSlideFile('');if(x.size>5e6)return setMsg('Image is over 5 MB');const r=new FileReader();r.onload=()=>setSlideFile(r.result);r.readAsDataURL(x)}}/></label>
        <button className="btn">Add slide</button>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {slides.map(slide=>{
          const draft=slideDraft[slide._id]||slide;
          const update=(key,value)=>setSlideDraft(current=>({...current,[slide._id]:{...(current[slide._id]||slide),[key]:value}}));
          return <article key={slide._id} className="space-y-3 rounded border bg-white p-3">
            <img src={draft.imageUrl} alt={draft.title||'Slide'} className="h-44 w-full object-cover"/>
            <input value={draft.title||''} onChange={e=>update('title',e.target.value)} placeholder="Title" className="field"/>
            <input value={draft.subtitle||''} onChange={e=>update('subtitle',e.target.value)} placeholder="Subtitle" className="field"/>
            <input value={draft.imageUrl||''} onChange={e=>update('imageUrl',e.target.value)} placeholder="Image URL" className="field"/>
            <input type="file" accept="image/*" onChange={e=>{const x=e.target.files[0];if(!x)return;const r=new FileReader();r.onload=()=>update('imageUrl',r.result);r.readAsDataURL(x)}}/>
            <input type="number" value={draft.order??0} onChange={e=>update('order',Number(e.target.value))} className="field"/>
            <div className="flex gap-3">
              <button type="button" className="btn" onClick={()=>runSlide(()=>api('/slides/'+slide._id,'PATCH',{imageUrl:draft.imageUrl,title:draft.title,subtitle:draft.subtitle,order:draft.order}),'Slide updated')}>Save</button>
              <button type="button" className="text-red-700" onClick={()=>{if(confirm('Delete this slide?'))runSlide(()=>api('/slides/'+slide._id,'DELETE'),'Slide deleted')}}>Delete</button>
            </div>
          </article>
        })}
      </div>
    </>}
  </div>;
}
