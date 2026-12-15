import { useMemo, useState } from 'react'
import { Minus, Plus, ShoppingBag, CheckCircle2, Coffee } from 'lucide-react'
import { createOrder, money, readStore, type MenuProduct, type OrderItem } from './restaurantData'
import './Restaurant.css'
export default function MenuPage() {
 const [products]=useState<MenuProduct[]>(readStore().products)
 const [category,setCategory]=useState('همه')
 const [cart,setCart]=useState<Record<string,number>>({})
 const [table,setTable]=useState(new URLSearchParams(location.search).get('table')||'')
 const [sent,setSent]=useState('')
 const categories=['همه',...Array.from(new Set(products.map(p=>p.category)))]
 const visible=useMemo(()=>products.filter(p=>p.available&&(category==='همه'||p.category===category)),[products,category])
 const count=Object.values(cart).reduce((a,b)=>a+b,0)
 const items:OrderItem[]=products.filter(p=>cart[p.id]>0).map(p=>({productId:p.id,name:p.name,price:p.price,quantity:cart[p.id]}))
 const total=items.reduce((s,x)=>s+x.price*x.quantity,0)
 const submit=()=>{if(!items.length)return;if(!table.trim()){alert('لطفاً شماره میز را وارد کنید.');return}const order=createOrder(items,'qr',table.trim());setSent(order.code);setCart({})}
 if(sent)return <main className="public-menu"><div className="menu-success"><CheckCircle2 size={54}/><h1>سفارش ثبت شد</h1><p>شماره سفارش شما</p><strong>{sent}</strong><span>سفارش شما برای کارکنان ارسال شد.</span><button onClick={()=>setSent('')}>بازگشت به منو</button></div></main>
 return <main className="public-menu">
  <header className="menu-hero"><div className="menu-brand"><Coffee/><span>ANIYAR</span></div><p>طعم لحظه‌های خوب</p><h1>منوی کافه انیار</h1><span>تازه، خوش‌طعم، برای حال خوب شما</span></header>
  <div className="menu-content"><div className="menu-categories">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
   <div className="menu-grid">{visible.map(p=><article className="menu-product" key={p.id}><img src={p.image} alt={p.name} onError={e=>{e.currentTarget.style.display='none'}}/><div className="menu-product-info"><small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p><div className="menu-product-bottom"><b>{money(p.price)}</b><div className="qty-control"><button onClick={()=>setCart(v=>({...v,[p.id]:Math.max(0,(v[p.id]||0)-1)}))}><Minus size={15}/></button><strong>{cart[p.id]||0}</strong><button onClick={()=>setCart(v=>({...v,[p.id]:(v[p.id]||0)+1}))}><Plus size={15}/></button></div></div></div></article>)}</div>
  </div>
  {count>0&&<section className="menu-cart"><div><ShoppingBag/><b>{count} آیتم</b><strong>{money(total)}</strong></div><input value={table} onChange={e=>setTable(e.target.value)} placeholder="شماره میز"/><button onClick={submit}>ثبت سفارش</button></section>}
 </main>
}
