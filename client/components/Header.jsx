'use client';

import {useState} from 'react';

export default function Header({items}){
  const [open,setOpen]=useState(false);
  return <header className="sticky top-0 z-30 border-b border-white/20 bg-cobalt text-white shadow-lg shadow-cobalt/10">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
      <a href="/" className="relative z-10 shrink-0 bg-cobalt"><img src="/logo.png" alt="Element" className="h-14 w-auto"/></a>
      <button type="button" aria-label={open?'Close main navigation':'Open main navigation'}
        aria-expanded={open} aria-controls="main-navigation"
        onClick={()=>setOpen(v=>!v)}
        className="flex h-11 w-11 items-center justify-center rounded md:hidden"
      >
        <span className="relative block h-5 w-6" aria-hidden="true">
          <span className={`absolute left-0 top-0 h-0.5 w-6 bg-current transition-transform ${open?'translate-y-2 rotate-45':''}`}/>
          <span className={`absolute left-0 top-2 h-0.5 w-6 bg-current transition-opacity ${open?'opacity-0':''}`}/>
          <span className={`absolute left-0 top-4 h-0.5 w-6 bg-current transition-transform ${open?'-translate-y-2 -rotate-45':''}`}/>
        </span>
      </button>
      <nav aria-label="Main navigation" className="hidden items-center gap-8 rounded-full border border-white/20 bg-white/10 px-6 py-3 backdrop-blur-md md:flex">
        {items.map(([label,href])=><a key={label} href={href} target={label==='Instagram'||label==='WhatsApp'?'_blank':undefined}
          rel={label==='Instagram'||label==='WhatsApp'?'noreferrer':undefined} className="font-semibold hover:underline">{label}</a>)}
      </nav>
    </div>
    <nav id="main-navigation" aria-label="Mobile main navigation"
      className={`${open?'flex':'hidden'} flex-col items-end gap-1 border-t border-white/15 bg-cobalt/95 px-6 py-3 backdrop-blur-md md:hidden`}>
      {items.map(([label,href])=><a key={label} href={href}
        target={label==='Instagram'||label==='WhatsApp'?'_blank':undefined}
        rel={label==='Instagram'||label==='WhatsApp'?'noreferrer':undefined}
        onClick={()=>setOpen(false)} className="w-full py-2 text-right font-semibold hover:underline">{label}</a>)}
    </nav>
  </header>;
}
