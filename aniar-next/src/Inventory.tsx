import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, AlertTriangle, Boxes } from 'lucide-react'

type Item = {
  id: number
  name: string
  category: string
  quantity: number
  unit: string
  price: number
  min: number
}

const initialItems: Item[] = [
  { id: 1, name: 'قهوه اسپرسو', category: 'قهوه', quantity: 4.5, unit: 'کیلوگرم', price: 850000, min: 2 },
  { id: 2, name: 'شیر پرچرب', category: 'لبنیات', quantity: 12, unit: 'لیتر', price: 85000, min: 5 },
  { id: 3, name: 'شکر', category: 'مواد اولیه', quantity: 3, unit: 'کیلوگرم', price: 65000, min: 2 },
  { id: 4, name: 'سیروپ کارامل', category: 'سیروپ', quantity: 2, unit: 'عدد', price: 220000, min: 3 },
  { id: 5, name: 'لیوان بیرون‌بر', category: 'ملزومات', quantity: 150, unit: 'عدد', price: 2500, min: 50 },
  { id: 6, name: 'خامه', category: 'لبنیات', quantity: 1.5, unit: 'لیتر', price: 180000, min: 1 },
]

const money = (value: number) => new Intl.NumberFormat('fa-IR').format(value)
const quantityFormat = (value: number) =>
  new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 }).format(value)

export default function Inventory() {
  const [items, setItems] = useState<Item[]>(initialItems)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Item | null>(null)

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
      id: editing?.id ?? Date.now(),
      name: form.name.trim(),
      category: form.category.trim() || 'مواد اولیه',
      quantity: Number(form.quantity),
      unit: form.unit,
      price: Number(form.price),
      min: Number(form.min || 0),
    }

    if (editing) {
      setItems(prev => prev.map(x => x.id === editing.id ? item : x))
    } else {
      setItems(prev => [...prev, item])
    }

    setModal(false)
  }

  const remove = (id: number) => {
    if (confirm('آیا از حذف این کالا مطمئن هستید؟')) {
      setItems(prev => prev.filter(item => item.id !== id))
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

      <div className="inventory-table-card">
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
                      <span className="inventory-status-low">
                        <AlertTriangle size={14} />
                        کمبود
                      </span>
                    ) : (
                      <span className="inventory-status-ok">مناسب</span>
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