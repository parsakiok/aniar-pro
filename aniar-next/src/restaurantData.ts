export type MenuProduct = { id: string; name: string; description: string; category: string; price: number; image: string; available: boolean }
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served' | 'cancelled'
export type OrderItem = { productId: string; name: string; price: number; quantity: number }
export type CafeOrder = { id: string; code: string; source: 'qr' | 'staff'; table: string; customer: string; items: OrderItem[]; total: number; status: OrderStatus; createdAt: string; paid: boolean }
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
type Store = { products: MenuProduct[]; orders: CafeOrder[]; purchases: PurchaseRecord[] }
const defaults: Store = { products: starterProducts, orders: [], purchases: [] }
export function readStore(): Store {
 try { const raw = localStorage.getItem(KEY); if (!raw) return defaults; const parsed = JSON.parse(raw) as Store; return {products:Array.isArray(parsed.products)?parsed.products:starterProducts,orders:Array.isArray(parsed.orders)?parsed.orders.map((o:CafeOrder)=>({...o,paid:o.paid===true})):[],purchases:Array.isArray(parsed.purchases)?parsed.purchases:[]} } catch { return defaults }
}
export function writeStore(store: Store) { localStorage.setItem(KEY, JSON.stringify(store)); window.dispatchEvent(new CustomEvent('aniyar-store-updated')) }
export function money(value:number) { return new Intl.NumberFormat('fa-IR').format(value) + ' تومان' }
export function createOrder(items:OrderItem[], source:'qr'|'staff', table:string, customer='مشتری', paid=false): CafeOrder {
 if (source !== 'staff') throw new Error('ثبت سفارش فقط از طریق صندوق کارکنان مجاز است.')
 const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2,6)}`
 const order:CafeOrder={id,code:String(Math.floor(1000+Math.random()*9000)),source,table,customer,items,total:items.reduce((s,x)=>s+x.price*x.quantity,0),status:'new',createdAt:new Date().toISOString(),paid}
 const store=readStore(); writeStore({...store,orders:[order,...store.orders]}); return order
}
