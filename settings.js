/* settings.js – konfigurasi simulasi (default + state aktif). Tidak berisi data sensitif. */
export const VERSION=9;
const DEFAULTS={
 version:VERSION,
 mode:'day',            // day | night
 speed:1,               // 1 | 2 | 4
 camMode:'tour',        // tour | free
 autoTour:true,
 viewPref:'auto',       // auto | mobile | desktop
 panels:{drawer:false,tab:'dashboard',info:'peek',dashboard:true,feed:true},
 sim:{secPerMin:4,maxAway:4,maxConv:2,convMin:6,convMax:13,smoking:true,bubbles:true,nameTags:false,crossDivision:true,autoSave:true,events:true,eventRate:1,vehicles:true,autoUpdate:false,sound:false,cat:true,ob:true,vehRate:1,maxQueue:4,quality:'auto'},
 schedule:{start:'08:00',rest1:'09:30',lunch:'12:00',rest2:'15:00',ashar:'15:15',end:'17:00',toiletMin:1,toiletMax:2,jitter:4},
 chars:{} // per id: {ibadah,smoker,stagger}
};
const clone=o=>JSON.parse(JSON.stringify(o));
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
/* gabung hanya kunci yang dikenal & bertipe sama (aman untuk import file sembarang) */
export function sanitize(src,base=DEFAULTS){
 const out=clone(base);if(!isObj(src))return out;
 for(const k in base){if(!(k in src))continue;const b=base[k],v=src[k];
  if(k==='chars'){if(isObj(v))for(const id in v)if(/^[A-Z]{2,3}-\d{2}$/.test(id)&&isObj(v[id]))out.chars[id]={ibadah:!!v[id].ibadah,smoker:!!v[id].smoker,stagger:Math.max(0,Math.min(40,+v[id].stagger||0))};continue}
  if(isObj(b))out[k]=sanitize(v,b);else if(typeof b===typeof v&&(typeof v!=='number'||isFinite(v)))out[k]=v}
 return out;
}
export const parseT=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec(s||'');return m?Math.min(1439,+m[1]*60+ +m[2]):null};
export const fmtT=m=>{m=Math.floor(m);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function validate(s){ // batasi nilai ke rentang aman
 s.speed=[1,2,4].includes(s.speed)?s.speed:1;s.mode=s.mode==='night'?'night':'day';s.camMode=s.camMode==='free'?'free':'tour';
 s.viewPref=['auto','mobile','desktop'].includes(s.viewPref)?s.viewPref:'auto';
 const q=s.sim;q.eventRate=clamp(q.eventRate,.3,3);q.secPerMin=clamp(q.secPerMin,.5,10);q.maxAway=clamp(Math.round(q.maxAway),1,6);q.maxConv=clamp(Math.round(q.maxConv),1,3);
 q.vehRate=clamp(q.vehRate,.3,3);q.maxQueue=clamp(Math.round(q.maxQueue),1,6);q.quality=['auto','high','low'].includes(q.quality)?q.quality:'auto';
 q.convMin=clamp(q.convMin,2,20);q.convMax=clamp(q.convMax,q.convMin,40);
 for(const k of ['start','rest1','lunch','rest2','ashar','end'])if(parseT(s.schedule[k])===null)s.schedule[k]=DEFAULTS.schedule[k];
 if(parseT(s.schedule.end)<=parseT(s.schedule.start)+120){s.schedule.start='08:00';s.schedule.end='17:00'}
 s.schedule.toiletMin=clamp(Math.round(s.schedule.toiletMin),0,3);s.schedule.toiletMax=clamp(Math.round(s.schedule.toiletMax),s.schedule.toiletMin,4);s.schedule.jitter=clamp(Math.round(s.schedule.jitter),0,15);
 return s;
}
export const state=validate(clone(DEFAULTS));
const subs=new Set();
export const onChange=f=>(subs.add(f),()=>subs.delete(f));
export function replace(next){const n=validate(sanitize(next));for(const k in n)state[k]=n[k];subs.forEach(f=>f('replace'))}
export function set(path,val,silent){let o=state;const p=path.split('.');for(let i=0;i<p.length-1;i++)o=o[p[i]]=o[p[i]]||{};o[p[p.length-1]]=val;validate(state);if(!silent)subs.forEach(f=>f(path))}
export const defaults=()=>clone(DEFAULTS);
export const snapshot=()=>clone(state);
