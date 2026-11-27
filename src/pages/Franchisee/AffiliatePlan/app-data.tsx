// @ts-nocheck
import React from 'react';

/* ===== Skart Affiliate — shared data + helpers (Tailwind / SkartEdge theme) ===== */

const skInr = (n)=>'₹'+Math.round(n).toLocaleString('en-IN');
function skTierForBookings(n, tiers){ for(const t of tiers){ if(n < t.max || t===tiers[tiers.length-1]) return t; } return tiers[tiers.length-1]; }
function skEstEarnings(b, c, feePerBooking){ return b * feePerBooking * (c/100); }

/* ---- icons (UI glyphs) ---- */
const I = {
  check:(c='#2FA047',s=17)=>(<svg width={s} height={s} viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill={c} opacity=".15"/><path d="M5 9.2l2.6 2.6L13 6.4" stroke={c} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  cross:(s=17)=>(<svg width={s} height={s} viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#EEEDEA"/><path d="M6.2 6.2l5.6 5.6M11.8 6.2l-5.6 5.6" stroke="#BCC0C6" strokeWidth="1.9" strokeLinecap="round"/></svg>),
  bolt:(c,s=22)=>(<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill={c}/></svg>),
  copy:(c='currentColor')=>(<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke={c} strokeWidth="1.7"><rect x="5.5" y="5.5" width="9" height="9" rx="2.2"/><path d="M3.5 11.5V4.2A1.7 1.7 0 015.2 2.5h6.3"/></svg>),
};
/* ---- distinct, expressive icon per tier (speed/journey progression) ---- */
const SK_TIER_ICON = {
  spark:(c,s=24)=>(<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 2.4l1.8 5.6 5.8 1.8-5.8 1.8L12 17.6l-1.8-6L4.4 9.8l5.8-1.8L12 2.4z" fill={c}/><circle cx="19" cy="5" r="1.5" fill={c} opacity=".5"/></svg>),
  boost:(c,s=24)=>(<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 2.2c2.6 1.7 4.1 4.7 4.1 8.1 0 2-.6 3.7-1.4 5.2H9.3C8.5 14 7.9 12.3 7.9 10.3c0-3.4 1.5-6.4 4.1-8.1z" fill={c}/><circle cx="12" cy="8.8" r="1.8" fill="#fff"/><path d="M7.9 13.6L5.3 16l2.6.5M16.1 13.6L18.7 16l-2.6.5" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M10.4 16.8h3.2l-1.6 3.4-1.6-3.4z" fill={c} opacity=".55"/></svg>),
  turbo:(c,s=24)=>(<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 17.2a8 8 0 1 1 16 0" stroke={c} strokeWidth="2" strokeLinecap="round"/><path d="M12 17.2l4.6-4.2" stroke={c} strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="17.2" r="1.9" fill={c}/><path d="M6.6 8.8l1 1M17.4 8.8l-1 1" stroke={c} strokeWidth="1.6" strokeLinecap="round" opacity=".55"/></svg>),
  hyper:(c,s=24)=>(<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3.6 8.6l3.5 3.1L12 5l4.9 6.7 3.5-3.1-1.7 9.6H5.3L3.6 8.6z" fill={c}/><circle cx="12" cy="5" r="1.4" fill={c}/><circle cx="3.6" cy="8.6" r="1.3" fill={c}/><circle cx="20.4" cy="8.6" r="1.3" fill={c}/></svg>),
};

const NAV = {
  dash:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2.5" y="2.5" width="6" height="6" rx="1.5"/><rect x="11.5" y="2.5" width="6" height="6" rx="1.5"/><rect x="2.5" y="11.5" width="6" height="6" rx="1.5"/><rect x="11.5" y="11.5" width="6" height="6" rx="1.5"/></svg>),
  box:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M10 2.5l6.5 3.5v8L10 17.5 3.5 14V6L10 2.5z"/><path d="M3.6 6L10 9.5 16.4 6M10 9.5v8"/></svg>),
  link:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M8 11a3 3 0 004.5.4l2.5-2.5a3 3 0 10-4.2-4.2L11 6"/><path d="M12 9a3 3 0 00-4.5-.4L5 11.1a3 3 0 104.2 4.2L11 14"/></svg>),
  plan:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2.7" y="3.5" width="14.6" height="13" rx="2.5"/><path d="M2.7 7.5h14.6M7 3.5v3M13 3.5v3" /></svg>),
  coin:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="10" r="7.3"/><path d="M10 6v8M12 7.6c-.6-.7-3.4-1.1-3.4.9 0 1.9 3.4 1 3.4 2.9 0 2-2.8 1.6-3.4.9" strokeLinecap="round"/></svg>),
  pay:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2.5" y="4.5" width="15" height="11" rx="2.2"/><path d="M2.5 8h15"/></svg>),
  kit:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2.7" y="5.5" width="14.6" height="11" rx="2"/><path d="M7 5.5V4.2A1.6 1.6 0 018.6 2.6h2.8A1.6 1.6 0 0113 4.2v1.3"/></svg>),
  gear:(<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="10" r="2.6"/><path d="M10 1.8v2.2M10 16v2.2M3.5 3.5l1.6 1.6M14.9 14.9l1.6 1.6M1.8 10h2.2M16 10h2.2M3.5 16.5l1.6-1.6M14.9 5.1l1.6-1.6"/></svg>),
};

/* ---- logo ---- */
function SkLogo({className=''}){
  return (
    <div className={'flex items-center gap-2 select-none '+className}>
      <span className="grid place-items-center w-8 h-8 rounded-full border-2 border-mustard text-white font-extrabold text-[15px]" style={{boxShadow:'0 0 0 3px rgba(229,164,49,.18)'}}>s</span>
      <span className="font-bold text-[21px] tracking-tight leading-none text-white">Kart<span className="text-mustard">Edge</span></span>
    </div>
  );
}

/* ---- sidebar ---- */
const SK_NAV=[
  {id:'Dashboard',ic:NAV.dash},{id:'My Bookings',ic:NAV.box},{id:'Referral Links',ic:NAV.link},
  {id:'Affiliate Plans',ic:NAV.plan},{id:'Earnings',ic:NAV.coin},{id:'Payouts',ic:NAV.pay},
  {id:'Marketing Kit',ic:NAV.kit},{id:'Settings',ic:NAV.gear},
];
function SkSidebar({active='Affiliate Plans'}){
  return (
    <aside className="w-[214px] shrink-0 flex flex-col py-5" style={{background:'linear-gradient(180deg,#54545700,#0000)', backgroundColor:'#56565a'}}>
      <div className="px-5 pb-5"><SkLogo/></div>
      <nav className="flex flex-col gap-0.5 px-3 mt-1">
        {SK_NAV.map(n=>{
          const on=n.id===active;
          return (
            <a key={n.id} href="#" className={'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition '+(on?'bg-white/15 text-white font-semibold':'text-white/70 hover:bg-white/8 hover:text-white')}>
              <span className={on?'text-mustard':'text-white/65'}>{n.ic}</span>{n.id}
            </a>
          );
        })}
      </nav>
      <div className="mt-auto px-5 pt-6 text-white/45 text-[11.5px] font-medium leading-relaxed">SkartEdge Partner Portal<br/>v2.4</div>
    </aside>
  );
}

/* ---- shell ---- */
function SkShell({active='Affiliate Plans', title, subtitle, headerRight, compact=false, children}){
  return (
    <div className="sk font-sans text-ink bg-canvas min-h-full flex" style={{minHeight:'100%'}}>
      {!compact && <SkSidebar active={active}/>}
      <main className="flex-1 min-w-0 flex flex-col">
        {compact && (
          <div className="flex items-center gap-3 px-4 py-3" style={{backgroundColor:'#56565a'}}>
            <button className="text-white/85"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
            <SkLogo className="scale-95"/>
            <div className="ml-auto w-8 h-8 rounded-full grid place-items-center text-white font-bold text-sm" style={{background:'linear-gradient(135deg,#E5A431,#F0BC53)'}}>A</div>
          </div>
        )}
        <div className={'flex-1 bg-white shadow-card overflow-hidden '+(compact?'':'rounded-tl-[38px] mt-2.5')}>
          <header className={'flex items-start gap-4 border-b border-slate-100 '+(compact?'px-5 py-4':'px-8 py-5')}>
            <div className="min-w-0">
              <h1 className={'font-bold uppercase tracking-wide text-slate-500 '+(compact?'text-[18px]':'text-[23px]')}>{title}</h1>
              {subtitle && <p className="text-muted text-[13.5px] font-medium mt-0.5">{subtitle}</p>}
            </div>
            <div className="ml-auto flex items-center gap-3 shrink-0">{headerRight}</div>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}

export { skInr, skTierForBookings, skEstEarnings, I, SK_TIER_ICON, NAV, SkLogo, SkSidebar, SkShell };
