// @ts-nocheck
import React from 'react';
import { SK_TIER_ICON, I, skInr, skEstEarnings, skTierForBookings, SkShell } from './app-data';

/* ===== Variation B — Booking Slider (Tailwind / SkartEdge) ===== */
function BookingSlider({compact=false, noShell=false, tiers=[], feePerBooking=145}: {
  compact?: boolean;
  noShell?: boolean;
  tiers?: any[];
  feePerBooking?: number;
}){
  const BOUNDS=[0,100,700,1500,3000], NSEG=4;
  const posFromB=(b)=>{for(let i=0;i<NSEG;i++){if(b<=BOUNDS[i+1]){return (i+(b-BOUNDS[i])/(BOUNDS[i+1]-BOUNDS[i]))/NSEG;}}return 1;};
  const bFromPos=(p)=>{p=Math.max(0,Math.min(1,p));const s=Math.min(NSEG-1,Math.floor(p*NSEG));const l=p*NSEG-s;return Math.round(BOUNDS[s]+l*(BOUNDS[s+1]-BOUNDS[s]));};
  const [bookings,setBookings]=React.useState(480);
  const trackRef=React.useRef(null);
  const tier=skTierForBookings(bookings,tiers)||tiers[0]||{}, pos=posFromB(bookings), earn=skEstEarnings(bookings,tier.commission,feePerBooking);
  const drag=(x)=>{const r=trackRef.current.getBoundingClientRect();setBookings(bFromPos((x-r.left)/r.width));};
  const onDown=(e)=>{e.preventDefault();const mv=(ev)=>drag((ev.touches?ev.touches[0]:ev).clientX);mv(e);const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);};window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);};
  const bl=bookings>=3000?'3,000+':bookings.toLocaleString('en-IN');

  const rows=[
    {lab:'Commission rate', get:t=><span className="font-bold text-[17px]">{t.commission}%</span>},
    {lab:'Payout cycle', get:t=>t.payout.replace(' payout','')},
    {lab:'Referral links', get:t=>t.links.replace(' referral','').replace(' links','').replace(' link','')},
    {lab:'Partner manager', get:t=>t.manager?<span className="inline-flex justify-center">{I.check('#2FA047',16)}</span>:<span className="text-slate-300">—</span>},
    {lab:'Milestone bonus', get:t=>t.bonus>0?'+'+t.bonus+'%':<span className="text-slate-300">—</span>},
    {lab:'Min. signup period', get:t=>t.minPeriod},
    {lab:'Discount', get:t=>t.discount},
  ];

  const stat=(label,node,opts={})=>(
    <div className={'rounded-2xl px-4 py-3.5 flex items-center gap-3 '+(opts.dark?'':'bg-white border border-slate-100 shadow-soft')} style={opts.dark?{backgroundColor:'#42454b'}:{}}>
      <div className="w-11 h-11 rounded-xl grid place-items-center shrink-0" style={{background:opts.icoBg||'#FAEACB'}}>{opts.ico}</div>
      <div className="min-w-0">
        <div className={'text-[10.5px] font-bold uppercase tracking-wider '+(opts.dark?'text-white/55':'text-muted')}>{label}</div>
        <div className={'font-bold text-[22px] leading-tight mt-0.5 '+(opts.dark?'text-mustard':'')}>{node}</div>
      </div>
    </div>
  );

  const renderContent=()=>(
      <div className={compact?'px-4 py-5':'px-8 py-7'}>
        <div className="font-semibold text-[15px] text-slate-700 mb-1">How many bookings will you refer each month?</div>
        <p className="text-muted text-[13px] font-medium mb-7">Drag the slider to your expected monthly volume.</p>

        {/* slider */}
        <div className="px-2 sm:px-6">
          <div className="relative pt-9">
            <div ref={trackRef} onPointerDown={onDown} className="relative h-3.5 rounded-full bg-slate-200 cursor-pointer">
              <div className="absolute left-0 top-0 bottom-0 rounded-full" style={{width:(pos*100)+'%',background:'linear-gradient(90deg,rgb(var(--m-200)),rgb(var(--m-500)))'}}></div>
              <div onPointerDown={onDown} className="absolute top-1/2 w-9 h-9 rounded-full bg-white grid place-items-center cursor-grab active:cursor-grabbing"
                   style={{left:(pos*100)+'%',transform:'translate(-50%,-50%)',border:'3px solid rgb(var(--m-500))',boxShadow:'0 3px 0 rgb(var(--m-600)),0 5px 12px rgba(0,0,0,.16)'}}>
                <div style={{width:5,height:13,borderLeft:'2px solid rgb(var(--m-600))',borderRight:'2px solid rgb(var(--m-600))'}}></div>
                <div className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg text-white text-[12.5px] font-bold whitespace-nowrap" style={{backgroundColor:'#42454b'}}>
                  {bl} <span className="opacity-60 font-semibold">/mo</span>
                  <span className="absolute top-full left-1/2 -translate-x-1/2 border-[5px] border-transparent" style={{borderTopColor:'#42454b'}}></span>
                </div>
              </div>
            </div>
            <div className="relative mt-3.5 h-9">
              {tiers.map((t,i)=>(
                <React.Fragment key={t.id}>
                  <div className="absolute -translate-x-1/2 text-center" style={{left:(i/NSEG)*100+'%'}}>
                    <div className="w-0.5 h-2 bg-slate-300 mx-auto mb-1.5 rounded-full"></div>
                    <div className="text-[11px] font-bold text-muted">{BOUNDS[i].toLocaleString('en-IN')}</div>
                  </div>
                  <div className="absolute -translate-x-1/2 top-0.5 text-center" style={{left:((i+0.5)/NSEG)*100+'%'}}>
                    <div className="text-[12.5px] font-bold" style={{color:t.id===tier?.id?t.dot:'#9aa0a8'}}>{t.name}</div>
                  </div>
                </React.Fragment>
              ))}
              <div className="absolute -translate-x-1/2 text-center" style={{left:'100%'}}><div className="w-0.5 h-2 bg-slate-300 mx-auto mb-1.5 rounded-full"></div><div className="text-[11px] font-bold text-muted">3k+</div></div>
            </div>
          </div>
        </div>

        {/* live stats */}
        <div className={'grid gap-3.5 mt-7 '+(compact?'grid-cols-1':'grid-cols-3')}>
          {stat('Your plan', <span style={{color:tier?.dot}}>{tier?.name}</span>, {ico:SK_TIER_ICON[tier?.id]?.(tier?.dot,22), icoBg:tier?.soft})}
          {stat('Commission', <span>{tier?.commission}%{(tier?.bonus??0)>0&&<span className="text-[13px] text-emerald-600"> +{tier?.bonus}%</span>}</span>, {ico:I.bolt('#2FA047',22), icoBg:'#E4F7E7'})}
          {stat('Est. monthly payout', <span>{skInr(earn)}<span className="text-[12px] text-white/45 font-semibold"> /mo</span></span>, {dark:true, ico:I.bolt('#E5A431',22), icoBg:'rgba(229,164,49,.18)'})}
        </div>

        {/* comparison */}
        <div className="mt-7">
          {compact ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft px-4 divide-y divide-slate-100">
              {rows.map((r,i)=>(<div key={i} className="flex justify-between items-center py-3"><span className="font-semibold text-[13px] text-muted">{r.lab}</span><span className="font-bold text-[14px]">{r.get(tier)}</span></div>))}
            </div>
          ):(
            <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-soft">
              <table className="w-full border-collapse">
                <thead><tr style={{background:'linear-gradient(180deg,#F0C46A,#E3A639)'}}>
                  <th className="text-left text-white/95 font-bold uppercase text-[11.5px] tracking-wide px-4 py-3"></th>
                  {tiers.map(t=><th key={t.id} className="text-white font-bold uppercase text-[12.5px] tracking-wide px-3 py-3">{t.name}</th>)}
                </tr></thead>
                <tbody>
                  {rows.map((r,ri)=>(
                    <tr key={ri} className={ri%2?'bg-slate-50/60':'bg-white'}>
                      <td className="text-left font-bold text-[12.5px] text-muted px-4 py-3">{r.lab}</td>
                      {tiers.map(t=><td key={t.id} className={'text-center font-semibold text-[13.5px] px-3 py-3 '+(t.id===tier?.id?'bg-mustard-soft':'')}>{r.get(t)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex justify-end mt-5">
            <button className={'bg-mustard text-white font-bold text-[15px] rounded-xl px-6 py-3.5 shadow-[0_3px_0_rgb(var(--m-600))] active:translate-y-px '+(compact?'w-full':'')}>Subscribe to {tier?.name} — {tier?.commission}% →</button>
          </div>
        </div>
      </div>
  );
  if(noShell) return renderContent();
  return(
    <SkShell active="Affiliate Plans" compact={compact}
      title="Affiliate Plans" subtitle="Estimate your volume — we'll match the plan & commission">
      {renderContent()}
    </SkShell>
  );
}
export default BookingSlider;
