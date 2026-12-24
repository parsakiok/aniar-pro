import type { CafeOrder } from './restaurantData'

export type CustomerRecord = { id:string; name:string; phone:string; tier?:'bronze'|'silver'|'gold'|'vip'; pointsAdjustment?:number; discountPercent?:number; note?:string; createdAt:string; updatedAt:string }
export type LoyaltySettings = { pointsPerAmount:number; bronzeMin:number; silverMin:number; goldMin:number; vipMin:number; inactiveDays:number; rewardPoints:number; rewardDiscount:number }
const CUSTOMER_KEY='aniyar.customers.v1'
const SETTINGS_KEY='aniyar.loyalty.settings.v1'
export const DEFAULT_LOYALTY_SETTINGS:LoyaltySettings={pointsPerAmount:10000,bronzeMin:0,silverMin:700000,goldMin:2000000,vipMin:5000000,inactiveDays:30,rewardPoints:1000,rewardDiscount:10}
const normalizePhone=(phone:string)=>phone.replace(/[^0-9+]/g,'').replace(/^0098/,'0').replace(/^\+98/,'0')
export function readCustomers():CustomerRecord[]{try{const value=JSON.parse(localStorage.getItem(CUSTOMER_KEY)||'[]');return Array.isArray(value)?value:[]}catch{return []}}
export function saveCustomers(items:CustomerRecord[]){localStorage.setItem(CUSTOMER_KEY,JSON.stringify(items));window.dispatchEvent(new CustomEvent('aniyar-customers-updated'))}
export function findCustomerByPhone(phone:string){const key=normalizePhone(phone);return key?readCustomers().find(c=>normalizePhone(c.phone)===key):undefined}
export function upsertCustomer(name:string,phone:string):{customer:CustomerRecord;created:boolean}{
 const cleanName=name.trim(),cleanPhone=phone.trim()
 if(!cleanName) throw new Error('نام مشتری را وارد کن.')
 if(!cleanPhone) throw new Error('شماره موبایل مشتری را وارد کن.')
 const all=readCustomers(),existing=all.find(c=>normalizePhone(c.phone)===normalizePhone(cleanPhone))
 if(existing){const updated={...existing,name:cleanName,updatedAt:new Date().toISOString()};saveCustomers(all.map(c=>c.id===existing.id?updated:c));return {customer:updated,created:false}}
 const customer:CustomerRecord={id:'cus-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:cleanName,phone:cleanPhone,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}
 saveCustomers([customer,...all]);return {customer,created:true}
}
export function updateCustomer(id:string,patch:Partial<Pick<CustomerRecord,'name'|'phone'|'tier'|'pointsAdjustment'|'discountPercent'|'note'>>){
 const all=readCustomers(),target=all.find(c=>c.id===id);if(!target)return
 const nextPhone=patch.phone===undefined?target.phone:patch.phone
 const duplicate=all.find(c=>c.id!==id&&normalizePhone(c.phone)===normalizePhone(nextPhone))
 if(duplicate)throw new Error('این شماره موبایل قبلاً برای مشتری دیگری ثبت شده است.')
 saveCustomers(all.map(c=>c.id===id?{...c,...patch,updatedAt:new Date().toISOString()}:c))
}
export function readLoyaltySettings():LoyaltySettings{try{return {...DEFAULT_LOYALTY_SETTINGS,...JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')}}catch{return DEFAULT_LOYALTY_SETTINGS}}
export function saveLoyaltySettings(settings:LoyaltySettings){localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));window.dispatchEvent(new CustomEvent('aniyar-customers-updated'))}
export function normalizeCustomerPhone(phone:string){return normalizePhone(phone)}
export function inferCustomerName(phone:string,orders:CafeOrder[]){return orders.find(o=>normalizePhone(o.customerPhone||'')===normalizePhone(phone))?.customer||''}
