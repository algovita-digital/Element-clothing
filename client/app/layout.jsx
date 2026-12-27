import './globals.css';
import Header from '../components/Header';
export const metadata={title:'Element | Men’s clothing'};
const wa=`https://wa.me/917559979713?text=${encodeURIComponent('Hi Element, I have a question.')}`;
const ig='https://instagram.com/element.clothing_';
export default function Layout({children}){
  const headerNav=[['Shop','/#shop'],['Instagram',ig],['WhatsApp',wa]];
  return <html lang="en"><body>
    <Header items={headerNav}/>
    <main>{children}</main>
    <footer className="bg-cobalt text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-3 md:items-center">
        <a href="/" className="md:justify-self-start"><img src="/logo.png" alt="Element" className="h-12 w-auto"/></a>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 md:justify-center">
          {headerNav.map(([label,href])=><a key={label} href={href} target={label==='Instagram'||label==='WhatsApp'?'_blank':undefined} rel={label==='Instagram'||label==='WhatsApp'?'noreferrer':undefined} className="hover:underline">{label}</a>)}
        </nav>
        <p className="text-sm text-white/70 md:justify-self-end">© {new Date().getFullYear()} Element</p>
      </div>
    </footer>
    <a href={wa} target="_blank" rel="noreferrer" className="fixed bottom-4 right-4 z-20 rounded-full bg-[#087a46] px-5 py-3 font-semibold text-white shadow-lg">Chat on WhatsApp</a>
  </body></html>;
}
