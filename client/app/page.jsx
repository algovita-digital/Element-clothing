import Hero from '../components/Hero'; import Shop from '../components/Shop';
const looks=[
  {title:'The weekend',description:'Easy layers, relaxed tailoring and everyday denim.',image:'/slide-1.jpg',offer:'20% OFF',price:'₹1,899',original:'₹2,399'},
  {title:'The evening',description:'A clean shirt and structured outerwear for late plans.',image:'/slide-3.jpg',offer:'SAVE ₹700',price:'₹2,299',original:'₹2,999'}
];
export default function Home(){return <><Hero/><Shop/>
  <section aria-labelledby="looks-heading" className="bg-frost/35 px-4 py-section">
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div><p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-cobalt">Curated for you</p><h2 id="looks-heading" className="text-4xl text-cobalt md:text-5xl">Shop the looks</h2></div>
        <a href="#shop" className="hidden text-sm font-semibold text-cobalt underline underline-offset-4 md:inline">View all</a>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {looks.map(look=><article key={look.title} className="group overflow-hidden rounded-sm bg-white text-cobalt shadow-sm">
          <a href="#shop" className="relative block overflow-hidden">
            <img src={look.image} alt={`${look.title} outfit`} className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"/>
            <span className="absolute left-4 top-4 bg-cobalt px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white">{look.offer}</span>
          </a>
          <div className="p-5 md:p-6">
            <h3 className="text-3xl">{look.title}</h3>
            <p className="mt-2 text-sm text-ink/75">{look.description}</p>
            <div className="mt-5 flex items-center justify-between gap-4">
              <p><span className="text-xl font-semibold text-cobalt">{look.price}</span> <s className="ml-2 text-sm text-ink/50">{look.original}</s></p>
              <a href="#shop" className="bg-cobalt px-4 py-3 text-sm font-semibold text-white">Shop look</a>
            </div>
          </div>
        </article>)}
      </div>
    </div>
  </section>
  <section className="text-center py-section px-4"><h2 className="text-4xl text-cobalt">See what’s new</h2>
    <a className="btn inline-block mt-4" href="https://instagram.com/element.clothing_">@element.clothing_</a></section></>}
