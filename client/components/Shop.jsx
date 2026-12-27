'use client';
import {useEffect,useRef,useState} from 'react';
const cats=['All','Shirts','T-Shirts','Trousers & Denim','Outerwear'];
export default function Shop(){
  const [items,setItems]=useState(null),[cat,setCat]=useState('All'),[p,setP]=useState(null),[f,setF]=useState({}),[err,setErr]=useState('');
  const d=useRef(null);
  useEffect(()=>{fetch('/api/products').then(r=>r.ok?r.json():Promise.reject()).then(setItems).catch(()=>{setErr('Products could not load. Refresh to try again.');setItems([])})},[]);
  const open=x=>{setP(x);setF({size:'',color:x.colors[0],quantity:1,note:''});setErr('');d.current.showModal()};
  async function order(){
    const w=window.open('','_blank');
    try{ const r=await fetch('/api/orders/whatsapp-intent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,productId:p._id})});
      const j=await r.json(); if(!r.ok) throw new Error(j.error); if(w) w.location=j.url; else location.href=j.url; }
    catch(e){w?.close();setErr(e.message)}
  }
  const shown=items?.filter(x=>cat==='All'||x.category===cat);
  return <section id="shop" className="px-4 py-section max-w-6xl mx-auto"><h2 className="text-4xl text-cobalt">Shop the range</h2>
    <div className="flex flex-wrap gap-2 my-6">{cats.map(c=><button key={c} aria-pressed={c===cat} onClick={()=>setCat(c)} className={`border border-cobalt px-4 py-2 ${c===cat?'bg-cobalt text-white':''}`}>{c}</button>)}</div>
    {!items?<p>Loading…</p>:!shown.length&&<p>{err||'Nothing here yet. Try another category.'}</p>}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{shown?.map(x=><button key={x._id} onClick={()=>open(x)} className="text-left">
      <div className="relative">
        <img src={x.image} alt={x.title} className="aspect-[4/5] w-full object-cover"/>
        {x.offer&&<span className="absolute left-3 top-3 bg-cobalt px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-sm">{x.offer}</span>}
      </div>
      <p className="font-semibold mt-2">{x.title}</p><p>₹{x.price}{(!x.inStock||!x.stock)&&' (sold out)'}</p></button>)}</div>
    <dialog ref={d} aria-label={p?.title} className="m-0 ml-auto h-full max-h-full w-full max-w-md p-5 backdrop:bg-ink/60">{p&&<div className="space-y-3">
      <button onClick={()=>d.current.close()}>Close</button><img src={p.image} alt={p.title} className="w-full max-h-[45vh] object-contain bg-frost"/>
      <h2 className="text-2xl">{p.title}</h2><p>₹{p.price}, SKU {p.sku}</p>
      {[['size','Size',p.sizes],['color','Colour',p.colors]].map(([k,l,o])=><fieldset key={k}><legend>{l}</legend><div className="flex flex-wrap gap-2">{o.map(v=><button key={v} aria-pressed={f[k]===v} onClick={()=>setF({...f,[k]:v})} className={`border px-3 py-1 ${f[k]===v?'bg-cobalt text-white':''}`}>{v}</button>)}</div></fieldset>)}
      <label className="block">Quantity<input type="number" min="1" max={p.stock} className="field" value={f.quantity} onChange={e=>setF({...f,quantity:e.target.value})}/></label>
      <label className="block">Note (optional)<textarea className="field" maxLength={300} value={f.note} onChange={e=>setF({...f,note:e.target.value})}/></label>
      <p role="alert" className="text-red-700">{err}</p>
      <button className="btn w-full" disabled={!f.size||!p.inStock||!p.stock} onClick={order}>{f.size?'Order on WhatsApp':'Choose a size'}</button></div>}</dialog>
  </section>;
}
