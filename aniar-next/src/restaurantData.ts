export type MenuProduct = { id: string; name: string; description: string; category: string; price: number; image: string; available: boolean }
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served' | 'cancelled'
export type OrderItem = { productId: string; name: string; price: number; quantity: number }
export type CafeOrder = { id: string; code: string; source: 'qr' | 'staff'; table: string; customer: string; customerPhone?: string; items: OrderItem[]; total: number; subtotal?: number; discountType?: 'percent'|'amount'; discountValue?: number; discountAmount?: number; taxRate?: number; taxAmount?: number; status: OrderStatus; createdAt: string; paid: boolean }
export type PurchaseUnitType = 'weight' | 'count'
export type PurchaseRecord = { id:string; invoiceCode:string; productName:string; category:string; unitType:PurchaseUnitType; unit:string; quantity:number; unitPrice:number; subtotal:number; discountType:'percent'|'amount'; discountValue:number; discountAmount:number; paidTotal:number; supplier:string; date:string; createdAt:string }
const KEY = 'aniyar.restaurant.v1'
const starterProducts: MenuProduct[] = [
 {id:'espresso',name:'اسپرسو',description:'قهوه تازه‌برشت با کرمای غلیظ',category:'قهوه',price:85000,image:'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=900',available:true},
 {id:'americano',name:'آمریکانو',description:'اسپرسو و آب داغ؛ ساده و متعادل',category:'قهوه',price:95000,image:'https://images.unsplash.com/photo-1551030173-122aabd9c6f4?w=900',available:true},
 {id:'latte',name:'لاته',description:'اسپرسو با شیر بخار داده‌شده',category:'قهوه',price:135000,image:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=900',available:true},
 {id:'mocha',name:'موکا',description:'ترکیب شکلات و اسپرسو',category:'قهوه',price:155000,image:'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=900',available:true},
 {id:'cake',name:'چیزکیک',description:'چیزکیک روز با بافت لطیف',category:'دسر',price:145000,image:'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=900',available:true},
 {id:'cookie',name:'کوکی شکلاتی',description:'کوکی تازه با تکه‌های شکلات',category:'دسر',price:75000,image:'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=900',available:true},
]

export type InventoryItem = { id:string; name:string; category:string; quantity:number; unit:string; price:number; min:number }
const starterInventory:InventoryItem[]=[
 {id:'inv-espresso',name:'قهوه اسپرسو',category:'قهوه',quantity:4.5,unit:'کیلوگرم',price:850000,min:2},
 {id:'inv-milk',name:'شیر پرچرب',category:'لبنیات',quantity:12,unit:'لیتر',price:85000,min:5},
 {id:'inv-sugar',name:'شکر',category:'مواد اولیه',quantity:3,unit:'کیلوگرم',price:65000,min:2},
 {id:'inv-caramel',name:'سیروپ کارامل',category:'سیروپ',quantity:2,unit:'عدد',price:220000,min:3},
 {id:'inv-cup',name:'لیوان بیرون‌بر',category:'ملزومات',quantity:150,unit:'عدد',price:2500,min:50},
 {id:'inv-cream',name:'خامه',category:'لبنیات',quantity:1.5,unit:'لیتر',price:180000,min:1},
]

type Store = { products: MenuProduct[]; orders: CafeOrder[]; purchases: PurchaseRecord[]; inventory: InventoryItem[] }
const defaults: Store = { products: starterProducts, orders: [], purchases: [], inventory: starterInventory }
export function readStore(): Store {
 try { const raw = localStorage.getItem(KEY); if (!raw) return defaults; const parsed = JSON.parse(raw) as Store; return {products:Array.isArray(parsed.products)?parsed.products:starterProducts,orders:Array.isArray(parsed.orders)?parsed.orders.map((o:CafeOrder)=>({...o,paid:o.paid===true})):[],purchases:Array.isArray(parsed.purchases)?parsed.purchases:[],inventory:Array.isArray(parsed.inventory)?parsed.inventory:starterInventory} } catch { return defaults }
}
export function writeStore(store: Store) { localStorage.setItem(KEY, JSON.stringify(store)); window.dispatchEvent(new CustomEvent('aniyar-store-updated')) }
export function purchaseStockDelta(p:PurchaseRecord, direction:1|-1) {
 const store=readStore(), name=p.productName.trim().toLocaleLowerCase('fa')
 const item=store.inventory.find(i=>i.name.trim().toLocaleLowerCase('fa')===name)
 if(!item) {
  if(direction===1) writeStore({...store,inventory:[...store.inventory,{id:'inv-'+p.id,name:p.productName,category:p.category,quantity:p.quantity,unit:p.unit,price:p.unitPrice,min:0}]})
  return
 }
 let amount=p.quantity
 const unit=p.unit
 if(unit==='گرم'&&item.unit==='کیلوگرم')amount/=1000
 else if(unit==='کیلوگرم'&&item.unit==='گرم')amount*=1000
 else if(unit!==item.unit)return
 const next=store.inventory.map(i=>i.id===item.id?{...i,quantity:Math.max(0,i.quantity+direction*amount),price:unit==='گرم'&&item.unit==='کیلوگرم'?p.unitPrice*1000:unit==='کیلوگرم'&&item.unit==='گرم'?p.unitPrice/1000:p.unitPrice}:i)
 writeStore({...store,inventory:next})
}
export function money(value:number) { return new Intl.NumberFormat('fa-IR').format(value) + ' تومان' }
export function createOrder(items:OrderItem[], source:'qr'|'staff', table:string, customer='مشتری', paid=false, customerPhone=''): CafeOrder {
 if (source !== 'staff') throw new Error('ثبت سفارش فقط از طریق صندوق کارکنان مجاز است.')
 const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2,6)}`
 const order:CafeOrder={id,code:String(Math.floor(1000+Math.random()*9000)),source,table,customer,customerPhone:customerPhone.trim(),items,total:items.reduce((s,x)=>s+x.price*x.quantity,0),status:'new',createdAt:new Date().toISOString(),paid}
 const store=readStore(); writeStore({...store,orders:[order,...store.orders]}); return order
}
