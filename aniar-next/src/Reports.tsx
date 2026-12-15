import { useMemo, useState } from 'react'
import { ChartNoAxesCombined, TrendingUp } from 'lucide-react'
import { money, readStore } from './restaurantData'
import './Restaurant.css'
export default function Reports(){
 const [period,setPeriod]=useState<'month'|'all'>('month'),store=readStore(),now=new Date(),month=now.toISOString().slice(0,7)
 const orders=store.orders.filter(o=>o.paid&&o.status!=='cancelled'&&(period==='all'||o.createdAt.startsWith(month)))
 const purchases=store.purchases.filter(p=>period==='all'||p.date.startsWith(month))
 const sales=orders.reduce((s,o)=>s+o.total,0),buy=purchases.reduce((s,p)=>s+p.paidTotal,0)
 const best=useMemo(()=>{const map=new Map<string,number>();orders.forEach(o=>o.items.forEach(i=>map.set(i.name,(map.get(i.name)||0)+i.quantity)));return [...map.entries()].sort((a,b)=>b[1]-a[1]).slice(0,5)},[store.orders,period])
 const days=Array.from({length:period==='month'?new Date(now.getFullYear(),now.getMonth()+1,0).getDate():12},(_,i)=>{const date=period==='month'?new Date(now.getFullYear(),now.getMonth(),i+1):new Date(now.getFullYear(),now.getMonth()-11+i,1);const key=period==='month'?date.toISOString().slice(0,10):date.toISOString().slice(0,7);return {label:period==='month'?String(i+1):date.toLocaleDateString('fa-IR',{month:'short'}),sales:orders.filter(o=>o.createdAt.slice(0,10)===key||period==='all'&&o.createdAt.startsWith(key)).reduce((s,o)=>s+o.total,0),purchase:purchases.filter(p=>period==='month'?p.date===key:p.date.startsWith(key)).reduce((s,p)=>s+p.paidTotal,0)}})
 const max=Math.max(1,...days.flatMap(d=>[d.sales,d.purchase]))
 return <div className="restaurant-page"><div className="restaurant-heading"><div><span className="eyebrow">تحلیل عملکرد کافه</span><h1>گزارش‌ها</h1><p>فروش، خرید و کالاهای پرفروش</p></div><ChartNoAxesCombined size={28}/></div>
 <div className="purchase-unit-choice report-period"><span>بازه گزارش</span><div><button className={period==='month'?'selected':''} onClick={()=>setPeriod('month')}>این ماه</button><button className={period==='all'?'selected':''} onClick={()=>setPeriod('all')}>۱۲ ماه اخیر</button></div></div>
 <div className="order-summary report-summary"><div><span>فروش پرداخت‌شده</span><b>{money(sales)}</b></div><div><span>هزینه خریدها</span><b>{money(buy)}</b></div><div><span>خالص فروش منهای خرید</span><b>{money(sales-buy)}</b></div></div>
 <section className="report-chart"><header><div><b><TrendingUp size={17}/> نمودار فروش و خرید</b><small>مقایسه روند درآمد فروش با هزینه خرید</small></div><div className="report-legend"><span>فروش</span><span>خرید</span></div></header><div className="report-bars">{days.map((d,i)=><div className="report-bar-group" key={i}><div className="report-bar-pair"><i className="sales-bar" style={{height:(d.sales/max*100)+'%'}} title={'فروش '+money(d.sales)}></i><i className="purchase-bar" style={{height:(d.purchase/max*100)+'%'}} title={'خرید '+money(d.purchase)}></i></div><small>{d.label}</small></div>)}</div></section>
 <section className="top-products"><h2>پرفروش‌ترین محصولات</h2>{best.length?best.map(([name,count],i)=><div className="top-product-row" key={name}><span>{(i+1).toLocaleString('fa-IR')}</span><b>{name}</b><strong>{count.toLocaleString('fa-IR')} عدد</strong></div>):<div className="empty-orders">هنوز فروش پرداخت‌شده‌ای برای تحلیل وجود ندارد.</div>}</section>
 </div>
}