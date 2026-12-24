import { useEffect, useMemo, useState } from 'react'
import { X, Coffee, ImageOff, Sun, Moon } from 'lucide-react'
import { money, readStore, type MenuProduct } from './restaurantData'
import './Restaurant.css'

function ProductImage({ product, detail = false }: { product: MenuProduct; detail?: boolean }) {
 const [failed, setFailed] = useState(!product.image)
 const className = detail ? 'menu-detail-image' : 'menu-product-image'
 if (failed) return <div className={`${className} menu-product-placeholder`} aria-label={`تصویر ${product.name} موجود نیست`}><ImageOff/></div>
 return <img className={className} src={product.image} alt={product.name} onError={() => setFailed(true)}/>
}

export default function MenuPage() {
 const [products] = useState<MenuProduct[]>(readStore().products)
 const [category, setCategory] = useState('همه')
 const [theme, setTheme] = useState<'dark'|'light'>(() => (localStorage.getItem('aniyar.menu.theme') as 'dark'|'light') || (localStorage.getItem('aniyar.theme') as 'dark'|'light') || 'dark')
 useEffect(() => { localStorage.setItem('aniyar.menu.theme', theme); document.documentElement.dataset.menuTheme = theme }, [theme])
 const [selected, setSelected] = useState<MenuProduct | null>(null)
 const [accent,setAccent]=useState<'green'|'red'>(()=>(localStorage.getItem('aniyar.menu.accent') as 'green'|'red')||'green')
 useEffect(()=>{localStorage.setItem('aniyar.menu.accent',accent);document.documentElement.dataset.menuAccent=accent},[accent])
 const categories = ['همه', ...Array.from(new Set(products.map(p => p.category)))]
 const visible = useMemo(
  () => products.filter(p => p.available && (category === 'همه' || p.category === category)),
  [products, category]
 )

 useEffect(() => {
  if (!selected) return
  const closeOnEscape = (event: KeyboardEvent) => {
   if (event.key === 'Escape') setSelected(null)
  }
  window.addEventListener('keydown', closeOnEscape)
  return () => window.removeEventListener('keydown', closeOnEscape)
 }, [selected])

 return <main className="public-menu">
  <header className="menu-hero">
   <div className="menu-theme-controls">   <button className="menu-theme-toggle" onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'فعال‌کردن تم روشن' : 'فعال‌کردن تم تیره'} title={theme === 'dark' ? 'تم روشن' : 'تم تیره'}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}<span>{theme === 'dark' ? 'روشن' : 'تیره'}</span></button><button className="menu-accent-toggle" onClick={()=>setAccent(v=>v==="green"?"red":"green")}><i className={accent}/><span>{accent==="green"?"سبز":"قرمز"}</span></button></div>
   <div className="menu-brand"><img src="/aniyar-logo-green.png.png" alt="لوگوی انیار"/></div>
   <p>طعم لحظه‌های خوب</p>
   <h1>منوی کافه انیار</h1>
   <span>تازه، خوش‌طعم، برای حال خوب شما</span>
  </header>
  <div className="menu-content">
   <div className="menu-categories">
    {categories.map(c => <button key={c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{c}</button>)}
   </div>
   <div className="menu-grid">
    {visible.map(p => <button className="menu-product menu-product-button" key={p.id} onClick={() => setSelected(p)} aria-label={`مشاهده جزئیات ${p.name}`}>
     <ProductImage product={p}/>
     <div className="menu-product-info">
      <small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p>
      <div className="menu-product-bottom"><b>{money(p.price)}</b><span className="menu-detail-hint">مشاهده جزئیات</span></div>
     </div>
    </button>)}
   </div>
   {visible.length === 0 && <div className="empty-orders"><Coffee/><p>در این دسته‌بندی محصولی برای نمایش وجود ندارد.</p></div>}
  </div>
  {selected && <div className="menu-detail-backdrop" onClick={() => setSelected(null)}>
   <section className="menu-detail-sheet" role="dialog" aria-modal="true" aria-label={selected.name} onClick={e => e.stopPropagation()}>
    <button className="menu-detail-close" onClick={() => setSelected(null)} aria-label="بستن"><X/></button>
    <ProductImage product={selected} detail/>
    <div className="menu-detail-copy"><small>{selected.category}</small><h2>{selected.name}</h2><p>{selected.description || 'برای این محصول توضیحی ثبت نشده است.'}</p><strong>{money(selected.price)}</strong></div>
   </section>
  </div>}
 </main>
}
