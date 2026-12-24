import { useState, type ChangeEvent, type FormEvent } from 'react'
import { ImagePlus, Pencil, Trash2, Eye, EyeOff, Save, X, UtensilsCrossed } from 'lucide-react'
import { money, readStore, writeStore, type MenuProduct } from './restaurantData'
import './Restaurant.css'

const emptyForm = { name: '', description: '', category: 'قهوه', price: '', image: '', available: true }

function makeId() {
 return `product-${Date.now()}-${Math.random().toString(36).slice(2,7)}`
}

function compressImage(file: File): Promise<string> {
 return new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onerror = () => reject(new Error('خواندن تصویر ناموفق بود.'))
  reader.onload = () => {
   const image = new Image()
   image.onerror = () => reject(new Error('فایل تصویر قابل خواندن نیست.'))
   image.onload = () => {
    const scale = Math.min(1, 1000 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) { reject(new Error('امکان پردازش تصویر وجود ندارد.')); return }
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    resolve(canvas.toDataURL('image/jpeg', 0.78))
   }
   image.src = String(reader.result)
  }
  reader.readAsDataURL(file)
 })
}

export default function MenuManagement() {
 const [products, setProducts] = useState<MenuProduct[]>(() => readStore().products)
 const [editingId, setEditingId] = useState<string | null>(null)
 const [form, setForm] = useState(emptyForm)
 const [notice, setNotice] = useState('')
 const [busy, setBusy] = useState(false)

 const persist = (next: MenuProduct[]) => {
  setProducts(next)
  const store = readStore()
  writeStore({ ...store, products: next })
 }
 const startNew = () => { setEditingId(null); setForm(emptyForm); setNotice('') }
 const edit = (product: MenuProduct) => {
  setEditingId(product.id)
  setForm({ name: product.name, description: product.description, category: product.category, price: String(product.price), image: product.image, available: product.available })
  setNotice('')
  window.scrollTo({ top: 0, behavior: 'smooth' })
 }
 const chooseImage = async (event: ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) { setNotice('لطفاً یک فایل تصویری انتخاب کن.'); return }
  if (file.size > 8 * 1024 * 1024) { setNotice('حجم تصویر باید کمتر از ۸ مگابایت باشد.'); return }
  setBusy(true)
  try {
   const image = await compressImage(file)
   setForm(current => ({ ...current, image }))
   setNotice('تصویر آماده شد؛ برای ثبت، ذخیره محصول را بزن.')
  } catch (error) {
   setNotice(error instanceof Error ? error.message : 'خطا در پردازش تصویر')
  } finally { setBusy(false) }
 }
 const submit = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault()
  const price = Number(form.price)
  if (!form.name.trim() || !form.category.trim() || !Number.isFinite(price) || price < 0) {
   setNotice('نام، دسته‌بندی و قیمت معتبر را وارد کن.')
   return
  }
  const product: MenuProduct = {
   id: editingId || makeId(),
   name: form.name.trim(),
   description: form.description.trim(),
   category: form.category.trim(),
   price,
   image: form.image,
   available: form.available,\n   recipe: editingId ? products.find(item => item.id === editingId)?.recipe ?? [] : []
  }
  persist(editingId ? products.map(item => item.id === editingId ? product : item) : [product, ...products])
  setNotice(editingId ? 'محصول ویرایش شد.' : 'محصول جدید اضافه شد.')
  setEditingId(null)
  setForm(emptyForm)
 }
 const remove = (product: MenuProduct) => {
  if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return
  persist(products.filter(item => item.id !== product.id))
  if (editingId === product.id) startNew()
  setNotice('محصول حذف شد.')
 }
 const toggle = (product: MenuProduct) => persist(products.map(item => item.id === product.id ? { ...item, available: !item.available } : item))

 return <section className="restaurant-page menu-management" dir="rtl">
  <div className="restaurant-heading"><div><span className="eyebrow">مدیریت محصولات</span><h1>مدیریت منو</h1><p>محصولات و تصاویر منوی مشتری را از اینجا کنترل کن.</p></div><span className="menu-count">{products.length.toLocaleString('fa-IR')} محصول</span></div>
  <form className="product-editor" onSubmit={submit}>
   <div className="editor-title"><h2>{editingId ? 'ویرایش محصول' : 'افزودن محصول جدید'}</h2>{editingId && <button type="button" className="subtle-action" onClick={startNew}><X size={15}/> انصراف از ویرایش</button>}</div>
   <div className="editor-grid">
    <label className="image-upload-box">
     {form.image ? <img src={form.image} alt="پیش‌نمایش محصول"/> : <><ImagePlus size={30}/><b>افزودن عکس محصول</b><small>JPG، PNG یا WebP · حداکثر ۸ مگابایت</small></>}
     <input type="file" accept="image/*" onChange={chooseImage} disabled={busy}/>
    </label>
    <div className="editor-fields">
     <label>نام محصول<input value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} placeholder="مثلاً لاته" required/></label>
     <label>توضیحات<textarea value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))} placeholder="توضیح کوتاه برای مشتری" rows={2}/></label>
     <div className="editor-row">
      <label>دسته‌بندی<input value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value}))} placeholder="قهوه، دسر، غذا..." required/></label>
      <label>قیمت (تومان)<input type="number" min="0" step="1000" value={form.price} onChange={e=>setForm(v=>({...v,price:e.target.value}))} placeholder="مثلاً ۱۳۵۰۰۰" required/></label>
     </div>
     <label className="availability-check"><input type="checkbox" checked={form.available} onChange={e=>setForm(v=>({...v,available:e.target.checked}))}/> محصول در منوی مشتری نمایش داده شود</label>
     {form.image && <button type="button" className="remove-image" onClick={()=>setForm(v=>({...v,image:''}))}>حذف عکس انتخاب‌شده</button>}
     <button className="solid-action" type="submit" disabled={busy}><Save size={16}/>{busy ? 'در حال آماده‌سازی تصویر...' : editingId ? 'ذخیره تغییرات' : 'افزودن به منو'}</button>
    </div>
   </div>
   {notice && <p className="editor-notice" role="status">{notice}</p>}
  </form>
  <div className="managed-products-heading"><h2>محصولات ثبت‌شده</h2><span>تغییرات پس از ذخیره در منوی مشتری اعمال می‌شود.</span></div>
  <div className="managed-products-list">{products.map(product=><article className="managed-product" key={product.id}>
   {product.image ? <img src={product.image} alt={product.name}/> : <div className="managed-product-placeholder"><UtensilsCrossed/></div>}
   <div className="managed-product-info"><b>{product.name}</b><small>{product.category} · {money(product.price)}</small><span className={product.available?'product-active':'product-inactive'}>{product.available?'نمایش در منو':'ناموجود / مخفی'}</span></div>
   <div className="managed-product-actions"><button title={product.available?'مخفی کردن':'نمایش در منو'} onClick={()=>toggle(product)}>{product.available?<EyeOff size={17}/>:<Eye size={17}/>}</button><button title="ویرایش" onClick={()=>edit(product)}><Pencil size={17}/></button><button title="حذف" className="delete-product" onClick={()=>remove(product)}><Trash2 size={17}/></button></div>
  </article>)}</div>
 </section>
}
