import { useEffect, useState } from 'react'
import { readStore, writeStore, type InventoryItem } from './restaurantData'
import { Plus, Search, Pencil, Trash2, AlertTriangle } from 'lucide-react'

type Item = InventoryItem

const money = (value: number) => new Intl.NumberFormat('fa-IR').format(value)
const quantityFormat = (value: number) =>
  new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 }).format(value)

export default function Inventory() {
  const [items, setItems] = useState<Item[]>(readStore().inventory)
  useEffect(() => { const refresh=()=>setItems(readStore().inventory); window.addEventListener('aniyar-store-updated',refresh); window.addEventListener('storage',refresh); return()=>{window.removeEventListener('aniyar-store-updated',refresh);window.removeEventListener('storage',refresh)} }, [])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Item | null>(null)
  const [useItemId,setUseItemId]=useState('')
  const [useAmount,setUseAmount]=useState('')
  const [useNotice,setUseNotice]=useState('')

  const [form, setForm] = useState({
    name: '',
    category: 'مواد اولیه',
    quantity: '',
    unit: 'کیلوگرم',
    price: '',
    min: '',
  })

  const totalValue = items.reduce((sum, item) => sum + item.quantity * item.price, 0)
  const lowStock = items.filter(item => item.quantity <= item.min).length
  const registerUsage=()=>{const item=items.find(x=>x.id===useItemId),amount=Number(useAmount);if(!item||!Number.isFinite(amount)||amount<=0)return;const amountInItemUnit=item.unit==='کیلوگرم'||item.unit==='لیتر'?amount/1000:amount;const next=items.map(x=>x.id===item.id?{...x,quantity:Math.max(0,x.quantity-amountInItemUnit)}:x);writeStore({...readStore(),inventory:next});setItems(next);setUseAmount('');setUseNotice('مصرف ثبت شد و از موجودی کم شد.')}

  const filtered = items.filter(item =>
    `${item.name} ${item.category}`.includes(search.trim())
  )

  const openAdd = () => {
    setEditing(null)
    setForm({
      name: '',
      category: 'مواد اولیه',
      quantity: '',
      unit: 'کیلوگرم',
      price: '',
      min: '',
    })
    setModal(true)
  }

  const openEdit = (item: Item) => {
    setEditing(item)
    setForm({
      name: item.name,
      category: item.category,
      quantity: String(item.quantity),
      unit: item.unit,
      price: String(item.price),
      min: String(item.min),
    })
    setModal(true)
  }

  const save = (e: React.FormEvent) => {
    e.preventDefault()

    const item: Item = {
      id: editing?.id ?? `inv-${Date.now()}`,
      name: form.name.trim(),
      category: form.category.trim() || 'مواد اولیه',
      quantity: Number(form.quantity),
      unit: form.unit,
      price: Number(form.price),
      min: Number(form.min || 0),
    }

    if (editing) {
      { const store=readStore(); const next=store.inventory.map(x=>x.id===editing.id?item:x); writeStore({...store,inventory:next}); setItems(next) }
    } else {
      { const store=readStore(); const next=[...store.inventory,item]; writeStore({...store,inventory:next}); setItems(next) }
    }

    setModal(false)
  }

  const remove = (id: string) => {
    if (confirm('آیا از حذف این کالا مطمئن هستید؟')) {
      { const store=readStore(); const next=store.inventory.filter(item=>item.id!==id); writeStore({...store,inventory:next}); setItems(next) }
    }
  }

  return (
    <div className="inventory-page">
      <div className="inventory-header">
        <div>
          <h1>انبار و موجودی</h1>
          <p>مدیریت مواد اولیه و موجودی کافه</p>
        </div>

        <button className="inventory-add-btn" onClick={openAdd}>
          <Plus size={18} />
          افزودن کالا
        </button>
      </div>

      <div className="inventory-stats">
        <div className="inventory-stat">
          <span>ارزش کل موجودی</span>
          <strong>{money(totalValue)} تومان</strong>
        </div>

        <div className="inventory-stat">
          <span>تعداد کالاها</span>
          <strong>{quantityFormat(items.length)} کالا</strong>
        </div>

        <div className="inventory-stat">
          <span>کمبود موجودی</span>
          <strong className={lowStock ? 'inventory-warning' : ''}>
            {quantityFormat(lowStock)} مورد
          </strong>
        </div>
      </div>

      <div className="inventory-table-card" style={{marginBottom:18}}><div className="inventory-table-header"><h3>ثبت مصرف دستی</h3><span className="local-note">مثلاً ۲۰۰ گرم شکر</span></div><div className="purchase-fields"><label>ماده اولیه<select value={useItemId} onChange={e=>{setUseItemId(e.target.value);setUseNotice('')}}><option value="">انتخاب از انبار</option>{items.map(item=><option key={item.id} value={item.id}>{item.name} · {quantityFormat(item.quantity)} {item.unit}</option>)}</select></label><label>مقدار مصرف<input type="number" min="0" step="any" value={useAmount} onChange={e=>setUseAmount(e.target.value)} placeholder="مثلاً ۲۰۰"/></label><div style={{display:"flex",alignItems:"end",gap:8}}><button className="solid-action" type="button" onClick={registerUsage} disabled={!useItemId||Number(useAmount)<=0}>ثبت مصرف</button></div></div>{useNotice&&<p className="editor-notice">{useNotice}</p>}</div><div className="inventory-table-card">
        <div className="inventory-table-header">
          <h3>لیست کالاها</h3>

          <div className="inventory-search">
            <Search size={17} />
            <input
              placeholder="جستجوی کالا..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="inventory-table-wrap">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>نام کالا</th>
                <th>دسته‌بندی</th>
                <th>موجودی</th>
                <th>قیمت واحد</th>
                <th>ارزش کل</th>
                <th>وضعیت</th>
                <th>عملیات</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{quantityFormat(item.quantity)} {item.unit}</td>
                  <td>{money(item.price)} تومان</td>
                  <td>{money(item.quantity * item.price)} تومان</td>
                  <td>
                    {item.quantity <= item.min ? (
                      <span className="inventory-status-low"><AlertTriangle size={14}/>{quantityFormat(item.quantity)} {item.unit} باقی‌مانده · نیاز به تأمین</span>
                    ) : (
                      <span className="inventory-status-ok">موجودی مناسب · {quantityFormat(item.quantity)} {item.unit}</span>
                    )}
                  </td>
                  <td>
                    <div className="inventory-actions">
                      <button onClick={() => openEdit(item)} title="ویرایش">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => remove(item.id)} title="حذف">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="inventory-empty">
                    کالایی پیدا نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="inventory-modal-overlay" onClick={() => setModal(false)}>
          <div className="inventory-modal" onClick={e => e.stopPropagation()}>
            <div className="inventory-modal-header">
              <h3>{editing ? 'ویرایش کالا' : 'افزودن کالای جدید'}</h3>
              <button onClick={() => setModal(false)}>×</button>
            </div>

            <form onSubmit={save}>
              <label>نام کالا</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="مثلاً قهوه اسپرسو"
              />

              <label>دسته‌بندی</label>
              <input
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              />

              <div className="inventory-form-row">
                <div>
                  <label>موجودی</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.quantity}
                    onChange={e => setForm({ ...form, quantity: e.target.value })}
                  />
                </div>

                <div>
                  <label>واحد</label>
                  <select
                    value={form.unit}
                    onChange={e => setForm({ ...form, unit: e.target.value })}
                  >
                    <option>کیلوگرم</option>
                    <option>گرم</option>
                    <option>لیتر</option>
                    <option>عدد</option>
                    <option>بسته</option>
                  </select>
                </div>
              </div>

              <label>قیمت واحد (تومان)</label>
              <input
                type="number"
                required
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
              />

              <label>حداقل موجودی</label>
              <input
                type="number"
                step="any"
                value={form.min}
                onChange={e => setForm({ ...form, min: e.target.value })}
              />

              <button className="inventory-save-btn" type="submit">
                ذخیره کالا
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}