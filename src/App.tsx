import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  Copy,
  Flower2,
  Handshake,
  IndianRupee,
  LayoutDashboard,
  Mail,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react';
import type { Deal, Pitch, PitchStage, TrackerData } from './types';

const STAGES: PitchStage[] = ['Pitched', 'Replied', 'Negotiating', 'Deal Confirmed', 'Lost'];
const TABS = [
  { id: 'today', label: 'Today', icon: LayoutDashboard },
  { id: 'pitches', label: 'Brand Pitches', icon: Mail },
  { id: 'deals', label: 'Deals', icon: Handshake },
  { id: 'usage', label: 'Usage Rights', icon: ShieldCheck },
  { id: 'payments', label: 'Payments', icon: IndianRupee },
  { id: 'portfolio', label: 'Portfolio', icon: UserRound },
  { id: 'templates', label: 'Templates', icon: Sparkles },
] as const;
type TabId = (typeof TABS)[number]['id'];

const TEMPLATES: Array<[string, string]> = [
  ['First pitch', "Hi [Brand] team, I'm a UGC creator in the [niche] space. I create short product videos brands use in ads and on Instagram. I loved your [product] and have 2–3 video ideas for it. Can I share my portfolio and rates?"],
  ['Follow-up after 3 days', 'Hi [Name], just floating this up. I have a slot this week to shoot UGC for [Brand]. Shall I share sample videos and my rate card?'],
  ['Usage-rights renewal', 'Hi [Name], the 30-day usage period for my video ends on [date]. Renewal for the next 30 days is ₹[amount]. Shall I send the invoice so the ad can continue without a break?'],
  ['Payment reminder (polite)', "Hi [Name], hope you're well. Sharing a gentle reminder for invoice of ₹[amount] for the videos delivered on [date]. Please let me know the expected payment date. Thank you!"],
  ['Payment reminder (firm)', 'Hi [Name], this payment of ₹[amount] is now [X] days overdue. Please process it this week or share a confirmed date, so I can plan my schedule accordingly.'],
];

const iso = (offset: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const daysBetween = (date: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(date).getTime() - today.getTime()) / 86400000);
};
const fmt = (n: number): string => '₹' + Number(n || 0).toLocaleString('en-IN');
const usageEnd = (deal: Deal): string => {
  const end = new Date(deal.usageStart);
  end.setDate(end.getDate() + Number(deal.usageDays));
  return end.toISOString().slice(0, 10);
};
const uid = (): string => Math.random().toString(36).slice(2, 10);

function seed(): TrackerData {
  return {
    pitches: [
      { id: uid(), brand: 'GlowKart Skincare', contact: '@glowkart', rate: 5000, date: iso(-4), stage: 'Pitched' },
    ],
    deals: [
      {
        id: uid(), brand: 'HairOil Co', videos: 3, amount: 9000, delivery: iso(-10),
        usageDays: 30, usageStart: iso(-24), status: 'Delivered', paid: false,
      },
    ],
    profile: { name: 'Your Name', niche: 'Beauty UGC', rate: '₹3,000/video', insta: '@yourhandle' },
  };
}

export default function App() {
  const [tab, setTab] = useState<TabId>('today');
  const [copied, setCopied] = useState<number | null>(null);
  const [db, setDb] = useState<TrackerData>(() => {
    try {
      const raw = localStorage.getItem('ugcTracker');
      return raw ? (JSON.parse(raw) as TrackerData) : seed();
    } catch {
      return seed();
    }
  });

  useEffect(() => {
    localStorage.setItem('ugcTracker', JSON.stringify(db));
  }, [db]);

  const followUps = useMemo(
    () => db.pitches.filter((p) => p.stage === 'Pitched' && daysBetween(p.date) <= -3),
    [db.pitches],
  );
  const pending = useMemo(() => db.deals.filter((d) => !d.paid), [db.deals]);
  const expiring = useMemo(
    () => db.deals.filter((d) => { const n = daysBetween(usageEnd(d)); return n >= 0 && n <= 7; }),
    [db.deals],
  );
  const earned = db.deals.filter((d) => d.paid).reduce((sum, d) => sum + Number(d.amount), 0);

  const addPitch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const pitch: Pitch = {
      id: uid(),
      brand: String(f.get('brand') || ''),
      contact: String(f.get('contact') || ''),
      rate: Number(f.get('rate') || 0),
      date: String(f.get('date') || iso(0)),
      stage: 'Pitched',
    };
    setDb((prev) => ({ ...prev, pitches: [pitch, ...prev.pitches] }));
    e.currentTarget.reset();
  };

  const addDeal = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const deal: Deal = {
      id: uid(),
      brand: String(f.get('brand') || ''),
      videos: Number(f.get('videos') || 1),
      amount: Number(f.get('amount') || 0),
      delivery: String(f.get('delivery') || ''),
      usageDays: Number(f.get('usageDays') || 30),
      usageStart: String(f.get('usageStart') || iso(0)),
      status: 'Confirmed',
      paid: false,
    };
    setDb((prev) => ({ ...prev, deals: [deal, ...prev.deals] }));
    e.currentTarget.reset();
  };

  const saveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setDb((prev) => ({
      ...prev,
      profile: {
        name: String(f.get('name') || ''),
        niche: String(f.get('niche') || ''),
        rate: String(f.get('rate') || ''),
        insta: String(f.get('insta') || ''),
      },
    }));
  };

  const nextStage = (id: string) =>
    setDb((prev) => ({
      ...prev,
      pitches: prev.pitches.map((p) =>
        p.id === id ? { ...p, stage: STAGES[Math.min(STAGES.indexOf(p.stage) + 1, STAGES.length - 1)] } : p,
      ),
    }));
  const deletePitch = (id: string) =>
    setDb((prev) => ({ ...prev, pitches: prev.pitches.filter((p) => p.id !== id) }));
  const deleteDeal = (id: string) =>
    setDb((prev) => ({ ...prev, deals: prev.deals.filter((d) => d.id !== id) }));
  const markPaid = (id: string) =>
    setDb((prev) => ({
      ...prev,
      deals: prev.deals.map((d) => (d.id === id ? { ...d, paid: true, status: 'Paid' } : d)),
    }));

  const attention = [
    ...followUps.map((p) => ({
      key: 'f' + p.id, title: `Follow up: ${p.brand}`,
      detail: `Pitched ${-daysBetween(p.date)} days ago · ${p.contact}`, tag: 'Follow-up', cls: 'warn',
    })),
    ...pending.map((d) => ({
      key: 'p' + d.id, title: `Payment pending: ${d.brand}`,
      detail: `${fmt(d.amount)} · ${d.videos} video(s) · ${d.status}`, tag: 'Unpaid', cls: 'bad',
    })),
    ...expiring.map((d) => ({
      key: 'u' + d.id, title: `Usage expiring: ${d.brand}`,
      detail: `Ends ${usageEnd(d)} · charge renewal now`, tag: 'Usage', cls: 'warn',
    })),
  ];

  return (
    <>
      <header>
        <h1>🌸 UGC Tracker 🌷</h1>
        <p>Never lose a brand follow-up, a payment, or usage-rights money again.</p>
        <span className="badge"><Flower2 size={14} style={{ verticalAlign: -2 }} /> Made for UGC creators in India</span>
      </header>

      <nav>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </nav>

      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {tab === 'today' && (
              <>
                <div className="grid">
                  <div className="stat"><b>{followUps.length}</b><span>Follow-ups due</span></div>
                  <div className="stat"><b>{fmt(pending.reduce((s, d) => s + Number(d.amount), 0))}</b><span>Payment pending</span></div>
                  <div className="stat"><b>{expiring.length}</b><span>Usage expiring in 7 days</span></div>
                  <div className="stat"><b>{fmt(earned)}</b><span>Earned (paid deals)</span></div>
                </div>
                <h2><CalendarClock size={22} style={{ verticalAlign: -3 }} /> Needs your attention</h2>
                {attention.length ? attention.map((item) => (
                  <div className="card" key={item.key}>
                    <div><h3>{item.title}</h3><p>{item.detail}</p></div>
                    <span className={`tag ${item.cls}`}>{item.tag}</span>
                  </div>
                )) : <p className="empty">All clear today 🎉</p>}
              </>
            )}

            {tab === 'pitches' && (
              <>
                <form onSubmit={addPitch}>
                  <h3>Add a brand pitch</h3>
                  <input name="brand" placeholder="Brand name" required />
                  <input name="contact" placeholder="Contact (Insta handle / email)" />
                  <input name="rate" type="number" placeholder="Rate quoted ₹" />
                  <input name="date" type="date" required defaultValue={iso(0)} />
                  <button className="act" type="submit">Add pitch</button>
                </form>
                <h2>Your pitches</h2>
                {db.pitches.length ? db.pitches.map((p) => (
                  <div className="card" key={p.id}>
                    <div><h3>{p.brand}</h3><p>{p.contact} · {fmt(p.rate)} · pitched {p.date}</p></div>
                    <div className="row">
                      <span className="tag">{p.stage}</span>
                      <button className="ghost" onClick={() => nextStage(p.id)}>Next stage →</button>
                      <button className="ghost" onClick={() => deletePitch(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                )) : <p className="empty">No pitches yet. Add your first brand above.</p>}
              </>
            )}

            {tab === 'deals' && (
              <>
                <form onSubmit={addDeal}>
                  <h3>Add a confirmed deal</h3>
                  <input name="brand" placeholder="Brand name" required />
                  <input name="videos" type="number" placeholder="No. of videos" defaultValue={1} />
                  <input name="amount" type="number" placeholder="Total amount ₹" required />
                  <input name="delivery" type="date" title="Delivery date" />
                  <input name="usageDays" type="number" placeholder="Usage days (e.g. 30)" defaultValue={30} />
                  <input name="usageStart" type="date" title="Usage start date" defaultValue={iso(0)} />
                  <button className="act" type="submit">Add deal</button>
                </form>
                <h2>Your deals</h2>
                {db.deals.length ? db.deals.map((d) => (
                  <div className="card" key={d.id}>
                    <div>
                      <h3>{d.brand}</h3>
                      <p>{d.videos} video(s) · {fmt(d.amount)} · delivery {d.delivery || '-'} · usage ends {usageEnd(d)}</p>
                    </div>
                    <div className="row">
                      <span className={`tag ${d.paid ? 'good' : ''}`}>{d.paid ? 'Paid' : d.status}</span>
                      {!d.paid && <button className="ghost" onClick={() => markPaid(d.id)}>Mark paid</button>}
                      <button className="ghost" onClick={() => deleteDeal(d.id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                )) : <p className="empty">No deals yet.</p>}
              </>
            )}

            {tab === 'usage' && (
              <>
                <h2>Usage rights</h2>
                {db.deals.length ? db.deals.map((d) => {
                  const n = daysBetween(usageEnd(d));
                  return (
                    <div className="card" key={d.id}>
                      <div><h3>{d.brand}</h3><p>{d.usageDays}-day usage · ends {usageEnd(d)}</p></div>
                      <span className={`tag ${n < 0 ? 'bad' : n <= 7 ? 'warn' : 'good'}`}>
                        {n < 0 ? `Expired ${-n}d ago — charge again` : `${n} days left`}
                      </span>
                    </div>
                  );
                }) : <p className="empty">No usage periods yet.</p>}
              </>
            )}

            {tab === 'payments' && (
              <>
                <h2>Payments</h2>
                {db.deals.length ? db.deals.map((d) => (
                  <div className="card" key={d.id}>
                    <div><h3>{d.brand}</h3><p>{fmt(d.amount)} · {d.paid ? 'paid' : 'pending'}</p></div>
                    {d.paid
                      ? <span className="tag good">Paid</span>
                      : <button className="act" onClick={() => markPaid(d.id)}>Mark paid</button>}
                  </div>
                )) : <p className="empty">No payments yet.</p>}
              </>
            )}

            {tab === 'portfolio' && (
              <>
                <form onSubmit={saveProfile}>
                  <h3>Your portfolio</h3>
                  <input name="name" placeholder="Your name" defaultValue={db.profile.name} />
                  <input name="niche" placeholder="Niche (beauty / food / tech)" defaultValue={db.profile.niche} />
                  <input name="rate" placeholder="Starting rate (e.g. ₹3,000/video)" defaultValue={db.profile.rate} />
                  <input name="insta" placeholder="Instagram handle" defaultValue={db.profile.insta} />
                  <button className="act" type="submit">Save portfolio</button>
                </form>
                <div className="card">
                  <div>
                    <h3>{db.profile.name}</h3>
                    <p>{db.profile.niche} · Starting at {db.profile.rate} · {db.profile.insta}</p>
                    <p>Share this page link in your Instagram bio and brand pitches.</p>
                  </div>
                  <span className="tag">Portfolio</span>
                </div>
              </>
            )}

            {tab === 'templates' && (
              <>
                <h2>Ready message templates</h2>
                {TEMPLATES.map(([title, body], i) => (
                  <div className="tpl" key={title}>
                    <h3>{title}</h3>
                    <p>{body}</p>
                    <button
                      className="ghost"
                      onClick={() => { navigator.clipboard.writeText(body); setCopied(i); }}
                    >
                      <Copy size={14} style={{ verticalAlign: -2 }} /> {copied === i ? 'Copied ✓' : 'Copy template'}
                    </button>
                  </div>
                ))}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer>UGC Tracker MVP · Built with React + TypeScript · Your data is saved in this browser · ₹799/month founding price</footer>
    </>
  );
}
