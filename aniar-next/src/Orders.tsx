import { useEffect, useState } from 'react'
import { RefreshCw, Clock3, ChefHat } from 'lucide-react'
import { money, readStore, writeStore, type CafeOrder, type OrderStatus } from './restaurantData'
import './Restaurant.css'
const labels:Record<OrderStatus,string>={new:'جدید',preparing:'در حال آماده‌سازی',ready:'آماده',served:'تحویل‌شده',cancelled:'لغوشده'}
const next:Partial<Record<OrderStatus,OrderStatus>>={new:'preparing',preparing:'ready',ready:'served'}
export default function Orders(){
 const [orders,setOrders]=useState<CafeOrder[]>(readStore().orders)
 useEffect(()=>{const refresh=()=>setOrders(readStore().orders);window.addEventListener('aniyar-store-updated',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('aniyar-store-updated',refresh);window.removeEventListener('storage',refresh)}},[])
 const update=(order:CafeOrder,status:OrderStatus)=>{const s=readStore();const updated=s.orders.map(o=>o.id===order.id?{...o,status}:o);writeStore({...s,orders:updated});setOrders(updated)}
 const markPaid=(order:CafeOrder)=>{if(order.paid)return;const s=readStore();const updated=s.orders.map(o=>o.id===order.id?{...o,paid:true}:o);writeStore({...s,orders:updated});setOrders(updated)}
 const active=orders.filter(o=>!['served','cancelled'].includes(o.status))
 const unpaid=orders.filter(o=>!o.paid&&!['cancelled'].includes(o.status))
 const paidTotal=orders.filter(o=>o.paid).reduce((sum,o)=>sum+o.total,0)
 const unpaidTotal=unpaid.reduce((sum,o)=>sum+o.total,0)
 return <div className="restaurant-page"><div className="restaurant-heading"><div><span className="eyebrow">مرکز عملیات</span><h1>مرکز سفارش‌ها</h1><p>وضعیت سفارش‌ها و پیگیری تسویه مشتریان</p></div><button className="subtle-action" onClick={()=>setOrders(readStore().orders)}><RefreshCw size={16}/> تازه‌سازی</button></div>
  <div className="order-summary"><div><span>سفارش‌های فعال</span><b>{active.length.toLocaleString('fa-IR')}</b></div><div><span>در انتظار پرداخت</span><b>{money(unpaidTotal)}</b><small>{unpaid.length.toLocaleString('fa-IR')} سفارش</small></div><div><span>پرداخت‌شده</span><b>{money(paidTotal)}</b></div></div>
  <div className="orders-list">{orders.length===0?<div className="empty-orders"><ChefHat size={38}/><h3>هنوز سفارشی ثبت نشده</h3><p>سفارش‌هایی که کارکنان از طریق صندوق ثبت می‌کنند در این قسمت نمایش داده می‌شوند.</p></div>:orders.map(o=><article className="order-card" key={o.id}><div className="order-card-top"><div><b>#{o.code}</b><span className={'order-source '+o.source}>{o.source==='qr'?'ثبت از QR':'ثبت کارکنان'}</span><span className={o.paid?'paid':'unpaid'}>{o.paid?'تسویه‌شده':'بدهی باز'}</span></div><span className={'order-status '+o.status}>{labels[o.status]}</span></div>
   <div className="order-meta"><span>میز: {o.table||'—'}</span><span>مشتری: {o.customer||'مشتری'}</span><span><Clock3 size={14}/> {new Date(o.createdAt).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}</span></div>
   <div className="order-items">{o.items.map(i=><div key={i.productId}><span>{i.name} × {i.quantity.toLocaleString('fa-IR')}</span><b>{money(i.price*i.quantity)}</b></div>)}</div>
   <div className="order-card-bottom"><div><small>مبلغ سفارش</small><strong>{money(o.total)}</strong>{!o.paid&&<button className="paid" onClick={()=>markPaid(o)}>ثبت تسویه مشتری</button>}</div><div className="order-actions">{next[o.status]&&<button className="solid-action" onClick={()=>update(o,next[o.status]!)}>{o.status==='new'?'شروع آماده‌سازی':o.status==='preparing'?'آماده شد':'تحویل سفارش'}</button>}{!['served','cancelled'].includes(o.status)&&<button className="cancel-action" onClick={()=>update(o,'cancelled')}>لغو</button>}</div></div>
  </article>)}</div>
 </div>
}