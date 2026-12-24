import { useEffect, useState } from 'react'
import { Plus, Save, Trash2, ChefHat } from 'lucide-react'
import { readStore, writeStore, type MenuProduct, type InventoryItem, type RecipeIngredient } from './restaurantData'
import './Restaurant.css'

function ProductRecipeEditor({product,inventory,onSaved}:{product:MenuProduct;inventory:InventoryItem[];onSaved:()=>void}){
 const [recipe,setRecipe]=useState<RecipeIngredient[]>(()=> (product.recipe||[]).map(x=>({...x})))
 const [notice,setNotice]=useState('')
 const update=(index:number,patch:Partial<RecipeIngredient>)=>setRecipe(rows=>rows.map((r,i)=>i===index?{...r,...patch}:r))
 const save=()=>{const store=readStore(),next=store.products.map(p=>p.id===product.id?{...p,recipe:recipe.filter(r=>r.inventoryItemId&&r.quantity>0)}:p);writeStore({...store,products:next});onSaved();setNotice('دستور تهیه ذخیره شد؛ از سفارش بعدی مصرف مواد به‌صورت خودکار محاسبه می‌شود.')}
 return <section className="product-editor recipe-editor">
  <div className="managed-products-heading"><h2>مواد لازم برای هر واحد فروش</h2><span>مثلاً برای یک دبل، ۱۸ گرم قهوه</span></div>
  {recipe.map((row,index)=><div className="recipe-row" key={index}><label>ماده اولیه<select value={row.inventoryItemId} onChange={e=>update(index,{inventoryItemId:e.target.value})}><option value="">انتخاب از انبار</option>{inventory.map(item=><option key={item.id} value={item.id}>{item.name} · موجودی {item.quantity} {item.unit}</option>)}</select></label><label>مقدار مصرف<input type="number" min="0" step="any" value={row.quantity} onChange={e=>update(index,{quantity:Number(e.target.value)})}/></label><label>واحد مصرف<select value={row.unit} onChange={e=>update(index,{unit:e.target.value})}><option>گرم</option><option>کیلوگرم</option><option>میلی‌لیتر</option><option>لیتر</option><option>عدد</option></select></label><button type="button" className="subtle-action" onClick={()=>setRecipe(rows=>rows.filter((_,i)=>i!==index))} aria-label="حذف ماده"><Trash2 size={16}/></button></div>)}
  <div className="recipe-actions"><button type="button" className="subtle-action" onClick={()=>setRecipe(rows=>[...rows,{inventoryItemId:'',quantity:0,unit:'گرم'}])}><Plus size={16}/> افزودن ماده اولیه</button><button type="button" className="solid-action" onClick={save}><Save size={16}/> ذخیره دستور تهیه</button></div>
  {notice&&<p className="editor-notice" role="status">{notice}</p>}
  <p className="local-note">مصرف مواد با ثبت سفارش جدید در صندوق از موجودی کم می‌شود. سفارش‌های قدیمی دوباره محاسبه نمی‌شوند. واحدهای گرم/کیلوگرم و میلی‌لیتر/لیتر قابل تبدیل‌اند.</p>
 </section>
}

export default function Recipes(){
 const [store,setStore]=useState(readStore())
 const [productId,setProductId]=useState(store.products[0]?.id||'')
 useEffect(()=>{const refresh=()=>setStore(readStore());window.addEventListener('aniyar-store-updated',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('aniyar-store-updated',refresh);window.removeEventListener('storage',refresh)}},[])
 const selected=store.products.find(p=>p.id===productId)||store.products[0]
 return <div className="restaurant-page"><div className="restaurant-heading"><div><span className="eyebrow">مصرف مواد اولیه</span><h1>دستور تهیه محصولات</h1><p>برای هر محصول مشخص کن از هر ماده اولیه چقدر مصرف می‌شود.</p></div><ChefHat size={28}/></div>
 <label className="recipe-product-select">انتخاب محصول<select value={selected?.id||''} onChange={e=>setProductId(e.target.value)}>{store.products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 {selected?<ProductRecipeEditor key={selected.id} product={selected} inventory={store.inventory} onSaved={()=>setStore(readStore())}/>:<p className="empty-orders">ابتدا یک محصول در مدیریت منو ثبت کن.</p>}
 </div>
}
