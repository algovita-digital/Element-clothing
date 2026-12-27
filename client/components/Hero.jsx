'use client';
import {useEffect,useRef,useState} from 'react';
const fallbackSlides=[
  {t:'New arrivals',subtitle:'Fresh cuts for every day.',bg:'/slide-1.jpg',position:'50% 38%'},
  {t:'Everyday denim',subtitle:'Modern essentials, made to move.',bg:'/slide-2.jpg',position:'50% 42%'},
  {t:'Layer up',subtitle:'Statement layers for cooler days.',bg:'/slide-3.jpg',position:'50% 28%'}
];
export default function Hero(){
  const [slides,setSlides]=useState(fallbackSlides),[i,set]=useState(0),[paused,pause]=useState(false),[hold,setHold]=useState(false),x=useRef(0);
  useEffect(()=>{
    fetch('/api/slides').then(r=>r.ok?r.json():Promise.reject()).then(data=>{
      if(Array.isArray(data)&&data.length) setSlides(data.map((slide,index)=>({
        t:slide.title||fallbackSlides[index%fallbackSlides.length].t,
        subtitle:slide.subtitle||fallbackSlides[index%fallbackSlides.length].subtitle,
        bg:slide.imageUrl,
        position:fallbackSlides[index%fallbackSlides.length].position
      })));
    }).catch(()=>setSlides(fallbackSlides));
  },[]);
  const go=d=>set(n=>(n+d+slides.length)%slides.length);
  useEffect(()=>{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) pause(true); },[]);
  useEffect(()=>{ if(paused||hold) return; const t=setTimeout(()=>go(1),5500); return ()=>clearTimeout(t); },[i,paused,hold]);
  return <section aria-roledescription="carousel" aria-label="Collections" tabIndex={0} className="relative h-[75vh] overflow-hidden text-white bg-cobalt"
    onKeyDown={e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)}}
    onMouseEnter={()=>setHold(true)} onMouseLeave={()=>setHold(false)}
    onTouchStart={e=>x.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-x.current;if(Math.abs(d)>50)go(d<0?1:-1)}}>
    {slides.map((s,n)=><div key={`${s.t}-${n}`} aria-hidden={n!==i} className={`absolute inset-0 transition-opacity duration-1000 ${n===i?'opacity-100':'opacity-0 pointer-events-none'}`}>
      <img src={s.bg} alt={s.t} style={{objectPosition:s.position}} className={`block h-full w-full object-cover ${n===i?'drift':''}`}/>
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"/>
      <div className="absolute bottom-24 left-6 right-6 max-w-3xl md:left-10 md:right-auto md:bottom-28">
        <h1 className="hero-slide-title text-4xl leading-[0.95] sm:text-5xl md:text-7xl">{s.t}</h1>
        {s.subtitle&&<p className="hero-slide-subtitle mt-3 max-w-xl text-base sm:text-lg md:text-xl">{s.subtitle}</p>}
        <a href="#shop" tabIndex={n===i?0:-1} className="mt-5 inline-block bg-frost px-5 py-3 font-semibold text-cobalt">Shop now</a>
      </div>
    </div>)}
    <div className="absolute bottom-6 left-6 flex gap-4"><button aria-label="Previous slide" onClick={()=>go(-1)}>‹ Prev</button>
      <button onClick={()=>pause(!paused)}>{paused?'Play':'Pause'}</button><button aria-label="Next slide" onClick={()=>go(1)}>Next ›</button></div>
  </section>;
}
