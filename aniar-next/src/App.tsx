import { useState } from 'react'
import {
  LayoutDashboard, Package, ShoppingCart, Wallet, ChartNoAxesCombined,
  FileText, Settings, Search, Bell, Plus, ArrowUpRight, ArrowDownRight,
  Coffee, ChevronDown, CalendarDays, Menu, X, CircleHelp, Receipt,
} from 'lucide-react'
import './App.css'

const navigation = [
  { title: 'داشبورد', icon: LayoutDashboard },
  { title: 'انبار و موجودی', icon: Package },
  { title: 'خریدها', icon: ShoppingCart },
  { title: 'هزینه‌ها', icon: Wallet },
  { title: 'گزارش‌ها', icon: ChartNoAxesCombined },
  { title: 'فاکتورها', icon: FileText },
]

const transactions = [
  { title: 'فروش روزانه کافه', category: 'فروش', amount: '+ ۸,۴۵۰,۰۰۰', time: '۱۲:۴۵', type: 'income' },
  { title: 'خرید قهوه اسپرسو', category: 'خرید مواد اولیه', amount: '− ۱,۲۰۰,۰۰۰', time: '۱۱:۲۰', type: 'expense' },
  { title: 'هزینه مواد مصرفی', category: 'هزینه جاری', amount: '− ۶۵۰,۰۰۰', time: '۱۰:۱۰', type: 'expense' },
  { title: 'فروش میز شماره ۴', category: 'فروش', amount: '+ ۲,۳۵۰,۰۰۰', time: '۰۹:۴۰', type: 'income' },
]

function App() {
  const [activePage, setActivePage] = useState('داشبورد')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const today = new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <div className="app-shell" dir="rtl">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Coffee size={23} /></div>
          <div>
            <h2>انیار</h2>
            <span>مدیریت هوشمند کافه</span>
          </div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)}><X /></button>
        </div>

        <div className="sidebar-label">منوی اصلی</div>
        <nav className="nav-menu">
          {navigation.map(({ title, icon: Icon }) => (
            <button
              key={title}
              className={`nav-item ${activePage === title ? 'active' : ''}`}
              onClick={() => { setActivePage(title); setSidebarOpen(false) }}
            >
              <Icon size={19} />
              <span>{title}</span>
              {title === 'انبار و موجودی' && <span className="nav-badge">۳</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-label secondary-label">تنظیمات</div>
        <nav className="nav-menu">
          <button className={`nav-item ${activePage === 'تنظیمات' ? 'active' : ''}`} onClick={() => setActivePage('تنظیمات')}>
            <Settings size={19} /><span>تنظیمات</span>
          </button>
          <button className="nav-item" onClick={() => setActivePage('راهنما')}>
            <CircleHelp size={19} /><span>راهنما و پشتیبانی</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-glow" />
            <span className="upgrade-tag">ANIAR PRO</span>
            <h3>مدیریت حرفه‌ای‌تر</h3>
            <p>با امکانات بیشتر، کنترل کامل کسب‌وکارت رو در دست بگیر.</p>
            <button onClick={() => setActivePage('اشتراک')} className="upgrade-button">مشاهده امکانات <ArrowUpRight size={15} /></button>
          </div>
          <div className="profile">
            <div className="avatar">پ</div>
            <div className="profile-info"><strong>مدیر کافه</strong><span>مدیر مجموعه</span></div>
            <button className="icon-button"><ChevronDown size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setSidebarOpen(true)}><Menu /></button>
          <div className="breadcrumb"><span>انیار</span><span className="breadcrumb-dot">/</span><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <div className="date-chip"><CalendarDays size={16} /><span>{today}</span></div>