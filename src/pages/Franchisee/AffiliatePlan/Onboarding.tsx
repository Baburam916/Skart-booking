// @ts-nocheck
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SK_TIER_ICON, I, SkShell } from './app-data';
import { useFranchisee } from '../../../ContextProvider/FranchiseeContext';

/* ===== Post-subscribe Onboarding (Tailwind / SkartEdge) ===== */
function Onboarding({compact=false, tiers=[], tierId='boost', noShell=false}: {
  compact?: boolean;
  tiers?: any[];
  tierId?: string;
  noShell?: boolean;
}){
  const navigate = useNavigate();
  const { franchiseeName } = useFranchisee();
  const tier=tiers.find((t:any)=>t.id===tierId)||tiers[2]||tiers[0]||{};
  const STEPS=[
    {t:'Verify your payout details',d:'Add your bank account & PAN so we can send commissions on time.'},
    {t:'Grab your referral link',d:'Share it anywhere — every signup that books is tracked to you.'},
    {t:'Download your marketing kit',d:`Your ${tier.name} plan includes the ${tier.kit}.`},
    {t:'Refer your first booking',d:'Help a business ship with Skart and start earning commission.'},
  ];
  const [done,setDone]=React.useState({1:true});
  const [copied,setCopied]=React.useState(false);
  const count=Object.values(done).filter(Boolean).length;
  const pct=Math.round(count/STEPS.length*100);
  const toggle=(i)=>setDone(d=>({...d,[i]:!d[i]}));

  const renderContent=()=>(
      <div className={'flex gap-9 items-start '+(compact?'flex-col px-4 py-5':'px-8 py-7')}>
        {/* left */}
        <div className={compact?'w-full':'w-[360px] shrink-0'}>
          <div className="flex items-center gap-3.5 mb-4">
            <img src="assets/scooter-mascot.png" alt="" className="sk-mascot w-[74px] h-auto" style={{filter:'drop-shadow(0 8px 12px rgba(0,0,0,.12))'}}/>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold" style={{background:tier.soft,color:tier.dot}}>{SK_TIER_ICON[tier.id](tier.dot,15)} {tier.name} plan active</span>
          </div>
          <h2 className="font-bold text-[28px] tracking-tight leading-tight mb-2.5">You're in, {franchiseeName}! 🎉</h2>
          <p className="text-slate-600 text-[15px] font-medium leading-relaxed mb-5">
            Welcome to the Skart Partner Program. You're earning <b className="text-ink">{tier.commission}% commission</b> on every referred shipment{tier.bonus>0?<span> plus a <b className="text-emerald-600">{tier.bonus}% milestone bonus</b></span>:''}. Finish setup to start earning.
          </p>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-5">
            <div className="flex justify-between items-baseline mb-2.5">
              <span className="font-bold text-[14px]">Setup progress</span>
              <span className="font-bold text-[19px] text-emerald-600">{pct}%</span>
            </div>
            <div className="h-3 rounded-full bg-slate-200 overflow-hidden"><div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{width:pct+'%'}}></div></div>
            <div className="text-[13px] font-semibold text-muted mt-2.5">{count} of {STEPS.length} steps complete</div>

            <div className="flex items-center gap-2.5 mt-4 bg-slate-50 border-[1.5px] border-dashed border-slate-300 rounded-xl pl-4 pr-2.5 py-2.5">
              <span className="flex-1 truncate font-bold text-[13.5px] text-blue-600">skart.in/r/{franchiseeName.toLowerCase().replace(/\s+/g,'-')}</span>
              <button onClick={()=>{setCopied(true);setTimeout(()=>setCopied(false),1500);}} className={'font-bold text-[12.5px] rounded-lg px-3.5 py-2 transition '+(copied?'bg-emerald-500 text-white':'bg-mustard text-white')}>
                {copied?'Copied!':<span className="inline-flex items-center gap-1.5">{I.copy('#fff')} Copy</span>}
              </button>
            </div>
          </div>
        </div>

        {/* right: checklist */}
        <div className="flex-1 w-full min-w-0">
          <div className="font-bold text-[13px] uppercase tracking-wider text-muted mb-3.5">Get set up</div>
          <div className="flex flex-col gap-3">
            {STEPS.map((s,i)=>{const k=i+1,isDone=!!done[k];return (
              <div key={k} onClick={()=>toggle(k)} className={'flex gap-4 items-start p-4 rounded-2xl border-[1.5px] cursor-pointer transition '+(isDone?'border-emerald-400 bg-emerald-50':'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300')}>
                <div className={'shrink-0 w-9 h-9 rounded-xl grid place-items-center font-bold text-[15px] '+(isDone?'bg-emerald-500 text-white':'bg-mustard-soft text-mustard-deep')}>{isDone?I.check('#fff',20):k}</div>
                <div className="flex-1 min-w-0"><div className="font-bold text-[15px]">{s.t}</div><div className="text-[13px] font-medium text-muted leading-snug mt-0.5">{s.d}</div></div>
                <div className="self-center">{isDone?<span className="font-bold text-[13px] text-emerald-600">Done</span>:<span className="font-bold text-[13px] text-ink bg-white ring-[1.5px] ring-inset ring-slate-200 rounded-lg px-3.5 py-2">Start</span>}</div>
              </div>
            );})}
          </div>
          <div className={'flex gap-3 mt-5 '+(compact?'flex-col':'')}>
            <button onClick={() => navigate('/franchisee/dashboard')} className={'bg-emerald-500 text-white font-bold text-[15px] rounded-xl px-6 py-3.5 shadow-[0_3px_0_#2FA047] active:translate-y-px '+(compact?'':'flex-1')}>Go to my dashboard →</button>
            <button className="font-bold text-[15px] text-ink bg-white ring-[1.5px] ring-inset ring-slate-200 rounded-xl px-6 py-3.5 hover:ring-slate-300">View earnings</button>
          </div>
        </div>
      </div>
  );
  if(noShell) return renderContent();
  return (
    <SkShell active="Dashboard" compact={compact}
      title="Welcome aboard" subtitle={`${tier.name} plan · ${tier.commission}% commission active`}>
      {renderContent()}
    </SkShell>
  );
}
export default Onboarding;
