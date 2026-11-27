import React, { useEffect, useRef, useState } from 'react';
import PlanCards from './PlanCards';
import BookingSlider from './BookingSlider';
import Onboarding from './Onboarding';
import './affiliate-plan.css';
import { getAffiliatePlansApi } from '../../../AllServices/config.service';

type View = 'plans' | 'loading' | 'onboarding';

const shellOverride = `
  .affiliate-plan-root aside { display: none !important; }
  .affiliate-plan-root .sk > main > div:first-child[style*="56565a"] { display: none !important; }
  .affiliate-plan-root .sk > main > .flex-1 { border-radius: 0 !important; margin-top: 0 !important; }
`;

const AffiliatePlan: React.FC = () => {
  const [view, setView] = useState<View>('plans');
  const [tierId, setTierId] = useState('boost');
  const [showSlider, setShowSlider] = useState(false);
  const [fade, setFade] = useState(false);
  const [tiers, setTiers] = useState<any[]>([]);
  const [feePerBooking, setFeePerBooking] = useState<number>(145);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const linkId = 'affiliate-poppins-font';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }

    getAffiliatePlansApi()
      .then((res: any) => {
        const rows: any[] = res?.data?.data ?? [];
        const mapped = rows.map((row: any) => ({
          id:         row.icon,
          name:       row.name,
          dot:        row.dot,
          soft:       row.soft,
          min:        row.min_bookings,
          max:        row.max_bookings,
          range:      row.range_desc,
          commission: parseFloat(row.commission),
          payout:     row.payout,
          commit:     row.commit_period,
          links:      row.links,
          kit:        row.kit,
          manager:    row.manager,
          bonus:      parseFloat(row.bonus),
          minPeriod:  row.min_period,
          discount:   row.discount,
          tariff:     row.tariff,
          ...(row.popular && { popular: true }),
        }));
        setTiers(mapped);
        setFeePerBooking(rows[0]?.fee_per_booking ?? 145);
        const defaultTier = mapped.find((t: any) => t.popular) ?? mapped[0];
        if (defaultTier) setTierId(defaultTier.id);
      })
      .catch(() => setPlansError(true))
      .finally(() => setPlansLoading(false));

    return () => clearTimeout(timerRef.current);
  }, []);

  const transition = (toView: View, id?: string) => {
    setFade(true);
    timerRef.current = setTimeout(() => {
      if (id) setTierId(id);
      setView(toView);
      setFade(false);
    }, 320);
  };

  const handleSubscribe = (id: string) => {
    transition('loading', id);
    timerRef.current = setTimeout(() => {
      setFade(true);
      timerRef.current = setTimeout(() => {
        setView('onboarding');
        setFade(false);
      }, 320);
    }, 1800);
  };

  const activeTier = tiers.find(t => t.id === tierId) ?? tiers[0];
  const dot  = activeTier?.dot  ?? '#E5A431';
  const name = activeTier?.name ?? tierId;

  if (plansLoading) {
    return (
      <div className="flex flex-col items-center justify-center font-sans" style={{ minHeight: '60vh', gap: 16 }}>
        <div style={{ position: 'relative', width: 52, height: 52 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '4px solid #E5A43122' }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '4px solid transparent', borderTopColor: '#E5A431', animation: 'spin 0.9s linear infinite' }} />
        </div>
        <p style={{ fontWeight: 600, fontSize: 14, color: '#888E96', margin: 0 }}>Loading plans…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (plansError) {
    return (
      <div className="flex flex-col items-center justify-center font-sans text-center" style={{ minHeight: '60vh', gap: 12 }}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="22" stroke="#CF6A4C" strokeWidth="2" opacity=".4"/><path d="M24 15v11M24 31v2" stroke="#CF6A4C" strokeWidth="2.5" strokeLinecap="round"/></svg>
        <p style={{ fontWeight: 700, fontSize: 17, color: '#3E4248', margin: 0 }}>Failed to load plans</p>
        <p style={{ fontSize: 13, color: '#888E96', fontWeight: 500, margin: 0 }}>Could not fetch affiliate plans. Please try again later.</p>
      </div>
    );
  }

  if (tiers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center font-sans text-center" style={{ minHeight: '60vh', gap: 12 }}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="22" stroke="#E5A431" strokeWidth="2" strokeDasharray="5 3" opacity=".5"/><path d="M16 24h16" stroke="#E5A431" strokeWidth="2.5" strokeLinecap="round" opacity=".5"/></svg>
        <p style={{ fontWeight: 700, fontSize: 17, color: '#3E4248', margin: 0 }}>No plans available</p>
        <p style={{ fontSize: 13, color: '#888E96', fontWeight: 500, margin: 0 }}>Affiliate plans are not configured yet. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="affiliate-plan-root" style={{ minHeight: '100%' }}>
      <style>{shellOverride}</style>

      {/* ── view container with fade + slide transition ── */}
      <div
        style={{
          opacity: fade ? 0 : 1,
          transform: fade ? 'translateY(10px)' : 'translateY(0)',
          transition: 'opacity 0.32s ease, transform 0.32s ease',
        }}
      >
        {view === 'plans' && (
          <PlanCards
            tiers={tiers}
            feePerBooking={feePerBooking}
            onHowCommission={() => setShowSlider(true)}
            onSubscribe={handleSubscribe}
          />
        )}

        {view === 'loading' && (
          <div className="flex flex-col items-center justify-center font-sans" style={{ minHeight: '60vh', gap: 28 }}>
            {/* animated ring */}
            <div style={{ position: 'relative', width: 72, height: 72 }}>
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                border: `4px solid ${dot}22`,
              }} />
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                border: `4px solid transparent`,
                borderTopColor: dot,
                animation: 'spin 0.9s linear infinite',
              }} />
              <div style={{
                position: 'absolute', inset: 10, borderRadius: '50%',
                border: `3px solid transparent`,
                borderTopColor: dot + '66',
                animation: 'spin 1.4s linear infinite reverse',
              }} />
            </div>

            {/* pulsing plan badge */}
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              animation: 'pulse 1.6s ease-in-out infinite',
            }}>
              <span style={{
                background: dot + '18', color: dot,
                fontWeight: 700, fontSize: 13, letterSpacing: '0.06em',
                textTransform: 'uppercase', padding: '4px 14px', borderRadius: 999,
              }}>
                {name} Plan
              </span>
              <p style={{ fontWeight: 700, fontSize: 20, color: '#3E4248', margin: 0 }}>
                Activating your account…
              </p>
              <p style={{ fontSize: 13.5, color: '#888E96', fontWeight: 500, margin: 0 }}>
                Setting up commission tracking & referral links
              </p>
            </div>

            {/* progress dots */}
            <div style={{ display: 'flex', gap: 6 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: '50%', background: dot,
                  animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>

            <style>{`
              @keyframes spin { to { transform: rotate(360deg); } }
              @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.75;transform:scale(.97)} }
              @keyframes bounce { 0%,80%,100%{transform:translateY(0);opacity:.4} 40%{transform:translateY(-8px);opacity:1} }
            `}</style>
          </div>
        )}

        {view === 'onboarding' && (
          <div>
            <div className="px-8 pt-6 pb-0">
              <button
                onClick={() => transition('plans')}
                className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-slate-500 hover:text-slate-700 transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Back to plans
              </button>
            </div>
            <Onboarding tiers={tiers} tierId={tierId} noShell />
          </div>
        )}
      </div>

      {/* ── How commission works modal ── */}
      {showSlider && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)' }}
          onClick={() => setShowSlider(false)}
        >
          <div
            className="affiliate-plan-root relative bg-white rounded-3xl shadow-2xl overflow-y-auto w-full"
            style={{ maxWidth: 1100, maxHeight: '90vh' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div>
                <h2 className="font-bold text-[20px] text-slate-600 uppercase tracking-wide font-sans">
                  How Commission Works
                </h2>
                <p className="text-slate-400 text-[13px] font-medium mt-0.5 font-sans">
                  Drag the slider to estimate your monthly volume and earnings
                </p>
              </div>
              <button
                onClick={() => setShowSlider(false)}
                className="w-9 h-9 rounded-full grid place-items-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition text-[22px] leading-none"
              >
                ×
              </button>
            </div>
            <BookingSlider noShell tiers={tiers} feePerBooking={feePerBooking} />
          </div>
        </div>
      )}
    </div>
  );
};

export default AffiliatePlan;
