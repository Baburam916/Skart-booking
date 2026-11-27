// @ts-nocheck
import React from 'react';
import { SK_TIER_ICON, I, skInr, skEstEarnings, SkShell } from './app-data';

/* ===== Variation A — Plan Cards (Tailwind / SkartEdge) ===== */
function PlanCards({compact=false, tiers=[], feePerBooking=145, onHowCommission=null, onSubscribe=null}: {
  compact?: boolean;
  tiers?: any[];
  feePerBooking?: number;
  onHowCommission?: (() => void) | null;
  onSubscribe?: ((id: string) => void) | null;
}){
  const [sel,setSel]=React.useState(()=>tiers.find((t:any)=>t.popular)?.id||tiers[0]?.id||'');
  const tier=tiers.find((t:any)=>t.id===sel)||tiers[0];
  const feats=(t)=>[
    {on:true, txt:<span><b className="font-semibold">{t.commission}% commission</b> per referred shipment</span>},
    {on:true, txt:t.payout},
    {on:true, txt:t.links},
    {on:t.manager, txt:'Dedicated partner manager'},
    {on:t.bonus>0, txt:t.bonus>0?<span>+{t.bonus}% milestone bonus</span>:'Milestone bonus'},
    {on:true, txt:<span>Min. signup period: <b className="font-semibold">{t.minPeriod}</b></span>},
    {on:true, txt:<span>Discount: <b className="font-semibold">{t.discount}</b></span>},
  ];

  return (
    <SkShell active="Affiliate Plans" compact={compact}
      title="Affiliate Plans"
      subtitle="Choose the plan that matches your monthly booking volume"
      headerRight={!compact && <button onClick={()=>onHowCommission&&onHowCommission()} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border-[1.5px] border-mustard text-mustard-deep text-[12.5px] font-semibold hover:bg-mustard/10 transition-colors cursor-pointer">{I.bolt('#CE8C22',15)} How commission works</button>}>

      <div className={compact?'px-4 py-5':'px-8 py-7'}>
        <div className={'grid gap-4 '+(compact?'grid-cols-1':'grid-cols-4')}>
          {tiers.map((t:any)=>{
            const on=t.id===sel;
            return (
              <div key={t.id} onClick={()=>setSel(t.id)}
                className={'group relative bg-white rounded-3xl p-5 pt-6 flex flex-col cursor-pointer transition-all duration-150 '+
                  (on?'ring-2 ring-mustard shadow-[0_0_0_5px_rgba(229,164,49,.13)] -translate-y-0.5'
                     :'border border-slate-200 hover:-translate-y-1 hover:shadow-card')}>
                {t.popular && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-mustard text-white text-[10.5px] font-bold uppercase tracking-wide px-3 py-1 rounded-full shadow-soft whitespace-nowrap">Most popular</span>}
                <div className={'w-12 h-12 rounded-2xl grid place-items-center mb-3.5 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:-rotate-6 group-active:scale-95 '+(on?'animate-[skfloat_2.4s_ease-in-out_infinite]':'')} style={{background:t.soft}}>{SK_TIER_ICON[t.id]?.(t.dot,24)}</div>
                <h3 className="font-bold text-[19px] leading-none">{t.name}</h3>
                <div className="text-[12px] font-semibold text-muted mt-1.5 mb-4">{t.range}</div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-[40px] leading-none tracking-tight">{t.commission}%</span>
                  <span className="text-[12px] font-bold text-emerald-600">commission</span>
                </div>
                <div className="text-[11.5px] font-semibold text-muted mt-1.5 mb-4">{t.payout} · {t.commit}</div>
                <ul className="flex flex-col gap-2.5 mb-5 flex-1">
                  {feats(t).map((f,i)=>(
                    <li key={i} className={'flex gap-2 text-[12.5px] leading-snug font-medium '+(f.on?'text-slate-600':'text-slate-300')}>
                      <span className="shrink-0 mt-px">{f.on?I.check(on?'#CE8C22':'#2FA047',16):I.cross(16)}</span><span>{f.txt}</span>
                    </li>
                  ))}
                </ul>
                <button className={'w-full rounded-xl py-3 text-[13.5px] font-bold transition '+(on?'bg-mustard text-white shadow-[0_3px_0_rgb(var(--m-600))]':'bg-slate-50 text-ink ring-[1.5px] ring-inset ring-slate-200 hover:ring-slate-300')}>
                  {on?'✓  Selected':'Select '+t.name}
                </button>
                <p className="text-center text-[12.5px] font-bold text-slate-500 mt-2">{t.tariff}</p>
              </div>
            );
          })}
        </div>

        {/* summary bar */}
        <div className={'mt-7 bg-white rounded-3xl shadow-card border border-slate-100 flex items-center gap-5 '+(compact?'flex-col items-stretch p-5':'px-7 py-5')}>
          <div className="flex items-center gap-6 flex-1 flex-wrap">
            <div><div className="text-[11px] font-bold uppercase tracking-wider text-muted">Your plan</div><div className="font-bold text-[20px] text-mustard-deep mt-0.5">{tier?.name}</div></div>
            <div className="w-px h-9 bg-slate-200 hidden sm:block"></div>
            <div><div className="text-[11px] font-bold uppercase tracking-wider text-muted">Commission</div><div className="font-bold text-[20px] mt-0.5">{tier?.commission}%{(tier?.bonus??0)>0&&<span className="text-[13px] text-emerald-600"> +{tier?.bonus}% bonus</span>}</div></div>
            <div className="w-px h-9 bg-slate-200 hidden sm:block"></div>
            <div><div className="text-[11px] font-bold uppercase tracking-wider text-muted">Est. monthly payout*</div><div className="font-bold text-[20px] mt-0.5">{skInr(skEstEarnings((tier?.min+tier?.max)/2,tier?.commission,feePerBooking))}+</div></div>
          </div>
          <button onClick={()=>onSubscribe&&onSubscribe(tier?.id)} className="bg-mustard text-white font-bold text-[15px] rounded-xl px-6 py-3.5 shadow-[0_3px_0_rgb(var(--m-600))] active:translate-y-px whitespace-nowrap">Subscribe to {tier?.name} →</button>
        </div>
        <p className="text-[11px] font-medium text-muted mt-3 pl-1">*Estimate uses an average commissionable fee of {skInr(feePerBooking)} per booking. Actual payouts vary with volume.</p>
      </div>
    </SkShell>
  );
}
export default PlanCards;
