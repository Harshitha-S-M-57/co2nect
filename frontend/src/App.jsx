import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { api } from './api';

const roleConfig = {
  farmer: {
    label: 'Farmer',
    badge: 'Growers',
    hero: 'Operate live algae growth, carbon-credit listings, and algae sales from one dashboard.',
    accent: 'from-[#1f6d48] to-[#31c2ad]',
    cards: [
      { title: 'Manage Profile', slug: 'manage-profile', copy: 'Update personal and farm details.' },
      { title: 'Live Growth Monitor', slug: 'growth-monitor', copy: 'Track model-fed growth predictions in real time.' },
      { title: 'Sell Carbon Credits', slug: 'sell-credits', copy: 'List verified credit lots for industrial buyers.' },
      { title: 'Sell Algae', slug: 'sell-products', copy: 'Create and manage algae sale listings.' },
      { title: 'View My Algae Listings', slug: 'my-products', copy: 'Review listing status and sold quantities.' },
      { title: 'View Growth Data', slug: 'growth-data', copy: 'Audit growth history and prediction trace.' }
    ]
  },
  industrial: {
    label: 'Industrial',
    badge: 'Buyers',
    hero: 'Purchase verified carbon credits with transparent tracking and complete transaction history.',
    accent: 'from-[#244c39] to-[#4c8d6d]',
    cards: [
      { title: 'Manage Profile', slug: 'manage-profile', copy: 'Keep business details current.' },
      { title: 'Request Credits', slug: 'request-credits', copy: 'Browse matching verified farmer credits.' },
      { title: 'Credit Transactions', slug: 'transactions', copy: 'Review all completed purchases.' }
    ]
  },
  consumer: {
    label: 'Customer',
    badge: 'Shoppers',
    hero: 'Explore algae products, manage your cart, and follow every completed order.',
    accent: 'from-[#23493a] to-[#5ea98a]',
    cards: [
      { title: 'Manage Profile', slug: 'manage-profile', copy: 'Update account and delivery details.' },
      { title: 'View Products', slug: 'view-products', copy: 'Shop verified algae products from farmers.' },
      { title: 'My Cart', slug: 'cart', copy: 'Review selected items before checkout.' },
      { title: 'My Purchases', slug: 'purchases', copy: 'Track completed orders and payment history.' }
    ]
  }
};

function classNames(...parts) {
  return parts.filter(Boolean).join(' ');
}

function formatNumber(value) {
  if (value === null || value === undefined || value === '') return '0';
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(num);
}

function useCountUp(target, duration = 2400, delay = 0) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const goal = Number(target) || 0;

    let frameId = 0;
    let timeoutId = 0;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 2.35);
      setValue(goal * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    setValue(0);
    timeoutId = window.setTimeout(() => {
      frameId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
      cancelAnimationFrame(frameId);
    };
  }, [target, duration, delay]);

  return value;
}

function App() {
  return (
    <div className="co2-shell min-h-screen text-ink">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login/:role" element={<LoginPage mode="login" />} />
        <Route path="/signup/:role" element={<LoginPage mode="signup" />} />
        <Route path="/dashboard/:role" element={<DashboardPage />} />
        <Route path="/module/:role/:module" element={<ModulePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function Topbar({ right, dark = false }) {
  return (
    <header className={classNames('relative z-10', dark ? 'text-white' : 'text-ink')}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className={classNames('font-display text-[2rem] font-extrabold tracking-[-0.05em]', dark ? 'text-white' : 'text-[#155e3f]')}>
          CO2NECT
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-[0.98rem] font-medium text-[#214a37]">
          {right}
        </div>
      </div>
    </header>
  );
}

function HomePage() {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    api.overview().then(setOverview).catch(() => setOverview({ totalCredits: 0, totalPopulation: 0 }));
  }, []);

  const animatedCredits = useCountUp(overview?.totalCredits ?? 0, 2400, 120);
  const animatedPopulation = useCountUp(overview?.totalPopulation ?? 0, 2600, 260);

  return (
    <main className="relative z-10 min-h-screen">
      <Topbar
        dark={false}
        right={(
          <>
            <Link to="/">Home</Link>
            <Link to="/signup/farmer">Farmer Signup</Link>
            <Link to="/signup/industrial">Industrial Signup</Link>
            <Link to="/signup/consumer">Consumer Signup</Link>
          </>
        )}
      />

      <section className="mx-auto flex min-h-[calc(100vh-88px)] max-w-[1440px] flex-col px-4 pb-4 pt-3 sm:px-6 lg:px-8">
        <div className="hero-panel hero-scene relative flex-1 overflow-hidden rounded-[2rem] border border-[#d7eadc] p-5 shadow-soft sm:p-8 lg:px-10 lg:py-9">
          <div className="hero-scene__bg" />
          <div className="hero-scene__plant" />
          <div className="hero-scene__leaf hero-scene__leaf--left" />
          <div className="hero-scene__leaf hero-scene__leaf--right" />
          <div className="relative flex h-full flex-col justify-between gap-10 lg:grid lg:grid-cols-[1.25fr_0.8fr] lg:items-end">
            <div className="max-w-3xl text-white">
              <div className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-white/82">
                Algae-powered carbon intelligence
              </div>
              <h1 className="mt-6 max-w-3xl font-display text-[2.8rem] font-extrabold leading-[0.93] tracking-[-0.05em] text-white text-shadow-soft sm:text-[4rem] lg:text-[4.8rem]">
                One ecosystem where algae growth becomes real climate value.
              </h1>
              <p className="mt-6 max-w-2xl text-[1rem] leading-8 text-white/88 sm:text-[1.1rem]">
                CO2NECT connects farmers, industries, and consumers with transparent data, verified carbon credits, and traceable algae product commerce.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ActionLink to="/login/farmer">Farmer Login</ActionLink>
                <ActionLink to="/login/industrial">Industrial Login</ActionLink>
                <ActionLink to="/login/consumer">Consumer Login</ActionLink>
              </div>
            </div>
            <div className="rounded-[1.35rem] border border-white/12 bg-[#2f5646]/55 p-6 text-white shadow-[0_24px_70px_rgba(13,55,35,0.18)] backdrop-blur-xl">
              <div className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-white/58">Platform Promise</div>
              <div className="mt-4 flex flex-1 flex-col justify-center gap-4 text-sm leading-7 text-white/92">
                <InfoLine title="Verified algae growth records" dark />
                <InfoLine title="Transparent carbon-credit listing" dark />
                <InfoLine title="Tamper-evident product sales chain" dark />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-4 px-4 pb-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <MetricCard label="Total carbon credits" value={animatedCredits} caption="Live aggregated credits from all verified farmer growth entries." tone="emerald" />
        <MetricCard label="Total CO2 count" value={animatedPopulation} caption="Sum of ML-predicted population counts from all farmer growth entries." tone="teal" />
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[2rem] p-5 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#145a3d] sm:text-4xl">Choose Your Role</h2>
              <p className="mt-2 max-w-2xl text-slate-600">Each portal is tailored to the same sustainability mission.</p>
            </div>
            <div className="rounded-full border border-[#8dd8b2] bg-[#f3fbf6] px-4 py-2 text-sm font-semibold text-[#2a7c55]">Unified experience across farmer, industry, and consumer portals.</div>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3 lg:items-stretch">
            {Object.entries(roleConfig).map(([role, config]) => (
              <RoleCard key={role} role={role} config={config} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-8 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[2rem] p-5 sm:p-8">
          <h2 className="font-display text-3xl font-bold text-[#145a3d] sm:text-4xl">How CO2NECT Works</h2>
          <div className="mt-6 grid gap-4 lg:grid-cols-3 lg:items-stretch">
            <StepCard step="01" title="Measure and Verify" copy="Algae growth is ingested, verified, and converted into measurable CO2 and credits." tone="green" />
            <StepCard step="02" title="Trade with Transparency" copy="Farmers list lots, industries purchase listed credits, and all claims are tracked." tone="blue" />
            <StepCard step="03" title="Deliver Real Products" copy="Algae product sales run with inventory limits and tamper-evident sale-chain records." tone="olive" />
          </div>
        </div>
      </section>
    </main>
  );
}

function ActionLink({ to, children }) {
  return (
    <Link to={to} className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/18 hover:shadow-glow">
      {children}
    </Link>
  );
}

function InfoLine({ title, dark = false }) {
  return (
    <div className={classNames('flex items-start gap-3 rounded-2xl px-4 py-3', dark ? 'bg-white/8' : 'bg-white/60')}>
      <span className={classNames('mt-1 h-2.5 w-2.5 rounded-full', dark ? 'bg-[#d4f4d0]' : 'bg-[#2c8d58]')} />
      <span>{title}</span>
    </div>
  );
}

function MetricCard({ label, value, caption, tone = 'emerald' }) {
  const toneStyles = {
    emerald: 'from-[#f8fcf9] via-white to-[#edf8f1] border-[#d6ebdf] shadow-[0_16px_50px_rgba(15,89,61,0.08)]',
    teal: 'from-[#f7fcfb] via-white to-[#edf8f6] border-[#d3ebe5] shadow-[0_16px_50px_rgba(15,89,76,0.08)]'
  };

  return (
    <div className={classNames('metric-card-large flex h-full min-h-[180px] flex-col justify-between rounded-[1.5rem] border bg-gradient-to-br p-6 text-center', toneStyles[tone])}>
      <div className="mx-auto flex w-full max-w-[320px] flex-col items-center">
        <div className="inline-flex rounded-full border border-[#c8ead8] bg-white/70 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#21714e]">
          {label}
        </div>
        <div className="mt-4 font-display text-[clamp(2.9rem,6vw,4.8rem)] font-bold leading-none text-[#145a3d] tabular-nums tracking-[-0.06em]">
          {formatNumber(value)}
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-500">{caption}</p>
    </div>
  );
}

function RoleCard({ role, config }) {
  return (
    <Link to={`/dashboard/${role}`} className="role-card-large group flex h-full flex-col rounded-[1.5rem] border border-slate-200/80 bg-white/85 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
      <div className="inline-flex rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#4a8f6d]">For {config.badge}</div>
      <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e9fff4] to-[#fff9e8] text-2xl">
        {role === 'farmer' ? '👩‍🌾' : role === 'industrial' ? '🏭' : '🛒'}
      </div>
      <h3 className="mt-4 font-display text-2xl font-bold text-[#1a6450]">{config.label}s</h3>
      <p className="mt-3 min-h-[3.5rem] flex-1 text-sm leading-6 text-slate-500">{config.cards[0].copy}</p>
      <div className="mt-5 text-sm font-bold uppercase tracking-[0.18em] text-[#209165]">Open module</div>
    </Link>
  );
}

function StepCard({ step, title, copy, tone }) {
  const toneClasses = {
    green: 'border-[#caefdb] bg-[#f9fffb]',
    blue: 'border-[#d0e8f9] bg-[#fafcff]',
    olive: 'border-[#dceec1] bg-[#fdfef7]'
  };

  return (
    <div className={classNames('step-card-large flex h-full flex-col rounded-[1.5rem] border p-6', toneClasses[tone])}>
      <div className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Step {step}</div>
      <h3 className="mt-3 font-display text-2xl font-bold text-[#214f3f]">{title}</h3>
      <p className="mt-3 min-h-[4.5rem] flex-1 leading-7 text-slate-600">{copy}</p>
    </div>
  );
}

function LoginPage({ mode }) {
  const { role } = useParams();
  const navigate = useNavigate();
  const config = roleConfig[role] || roleConfig.farmer;
  const isSignup = mode === 'signup';
  const authCopy = isSignup
    ? {
        badge: `${config.badge} signup`,
        title: `Create your ${config.label.toLowerCase()} account.`,
        description: 'Join the platform to monitor growth, manage credits, and run algae sales from one place.',
        panelTitle: 'What you get after signup',
        panelItems: [
          'Track model-fed growth predictions in real time',
          'List verified carbon credits with clear controls',
          'Manage algae listings and sales'
        ],
        formTitle: `${config.label} Signup`,
        formSubtitle: 'Create your account to start using the platform.',
        buttonLabel: 'Create account',
        footerText: 'Already have an account?',
        footerLink: 'Login'
      }
    : {
        badge: `${config.badge} login`,
        title: `Welcome back, ${config.label.toLowerCase()}.`,
        description: 'Sign in to monitor live growth, verify records, list carbon credits, and manage algae sales in one dashboard.',
        panelTitle: 'What you can do after login',
        panelItems: [
          'Review live growth and verification status',
          'Manage carbon-credit listings and transactions',
          'Keep algae listings and sales in sync'
        ],
        formTitle: `${config.label} Login`,
        formSubtitle: 'Use your registered email and password.',
        buttonLabel: 'Login to Dashboard',
        footerText: 'New farmer?',
        footerLink: 'Create account'
      };

  // Role-specific overrides: industrial and consumer users have different intents
  if (role === 'industrial') {
    if (isSignup) {
      authCopy.description = 'Create a company account to buy verified carbon credits and manage corporate purchases.';
      authCopy.panelTitle = 'Why industrial accounts';
      authCopy.panelItems = [
        'Purchase verified carbon credits with transparent provenance',
        'Manage corporate credit allocations and invoices',
        'Download purchase reports for compliance'
      ];
      authCopy.formSubtitle = 'Register your company to start purchasing credits.';
    } else {
      authCopy.description = 'Sign in to browse and purchase verified carbon credits and manage corporate transactions.';
      authCopy.panelTitle = 'What industrial users can do';
      authCopy.panelItems = [
        'Browse verified credit listings',
        'Complete purchases and track invoices',
        'Access reporting and purchase history'
      ];
      authCopy.formSubtitle = 'Use your corporate email to sign in.';
      authCopy.footerText = 'New buyer?';
      authCopy.footerLink = 'Create account';
    }
  }

  if (role === 'consumer') {
    if (isSignup) {
      authCopy.description = 'Create a customer account to buy algae products and support verified farmers.';
      authCopy.panelTitle = 'Why create a customer account';
      authCopy.panelItems = [
        'Shop verified algae products',
        'Track orders and deliveries',
        'Save favorites and view purchase history'
      ];
      authCopy.formSubtitle = 'Sign up to start shopping verified products.';
    } else {
      authCopy.description = 'Sign in to shop verified algae products, view orders, and manage your account.';
      authCopy.panelTitle = 'Customer actions';
      authCopy.panelItems = [
        'Browse available products',
        'Place and track orders',
        'Manage account and shipping details'
      ];
      authCopy.formSubtitle = 'Use your registered email and password.';
      authCopy.footerText = 'New here?';
      authCopy.footerLink = 'Create account';
    }
  }
  const [form, setForm] = useState({
    name: '',
    company_name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = role === 'industrial' && mode === 'signup'
        ? { ...form }
        : mode === 'signup'
          ? { ...form, name: form.name }
          : { email: form.email, password: form.password };
      await api[mode](role, payload);
      navigate(`/dashboard/${role}`);
    } catch (err) {
      setError(err.message || 'Unable to continue');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative z-10 min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <Topbar right={(
        <>
          <Link to="/">Home</Link>
          <Link to="/signup/farmer">Farmer Signup</Link>
          <Link to="/signup/industrial">Industrial Signup</Link>
          <Link to="/signup/consumer">Consumer Signup</Link>
        </>
      )} />
      <section className="mx-auto grid min-h-[calc(100vh-88px)] max-w-[1400px] gap-4 py-4 lg:grid-cols-[0.95fr_1.05fr] lg:py-6">
        <div className="hero-panel relative flex min-h-[520px] flex-col justify-between overflow-hidden rounded-[2rem] p-6 text-white shadow-soft sm:p-8 lg:min-h-[calc(100vh-132px)] lg:p-10">
          <div className="relative z-10 inline-flex w-fit rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-white/85">
            {authCopy.badge}
          </div>
          <div className="relative z-10 max-w-xl">
            <h1 className="font-display text-[clamp(3rem,4.6vw,4.9rem)] font-bold leading-[0.94] tracking-[-0.05em] text-white">
              {authCopy.title}
            </h1>
            <p className="mt-5 max-w-xl text-[1.02rem] leading-8 text-white/86 sm:text-[1.08rem]">
              {authCopy.description}
            </p>
          </div>
          <div className="auth-info-panel relative z-10 mt-8 rounded-[1.5rem] p-5 text-white sm:p-6">
            <div className="text-sm font-bold uppercase tracking-[0.2em] text-white/90">{authCopy.panelTitle}</div>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-white/92">
              {authCopy.panelItems.map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </div>
        </div>
        <form onSubmit={submit} className="glass-panel flex min-h-[520px] flex-col rounded-[2rem] p-6 sm:p-8 lg:min-h-[calc(100vh-132px)] lg:p-10">
          <div>
            <div className="font-display text-[clamp(2.2rem,3vw,3.2rem)] font-bold text-[#145a3d]">{authCopy.formTitle}</div>
            <p className="mt-3 text-slate-500">{authCopy.formSubtitle}</p>
          </div>
          <div className={classNames('mt-6 grid gap-3 sm:gap-4', isSignup ? 'sm:grid-cols-2' : 'grid-cols-1')}>
            {isSignup && role !== 'industrial' && (
              <Field className="sm:col-span-2" label="Name" value={form.name} onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
            )}
            {isSignup && role === 'industrial' && (
              <Field className="sm:col-span-2" label="Company Name" value={form.company_name} onChange={(value) => setForm((current) => ({ ...current, company_name: value }))} />
            )}
            <Field className={isSignup ? '' : 'sm:col-span-2'} label="Email" value={form.email} onChange={(value) => setForm((current) => ({ ...current, email: value }))} type="email" placeholder="name@example.com" />
            {isSignup && <Field label="Phone" value={form.phone} onChange={(value) => setForm((current) => ({ ...current, phone: value }))} />}
            {isSignup && <Field label="City" value={form.city} onChange={(value) => setForm((current) => ({ ...current, city: value }))} />}
            {isSignup && <Field label="Address" value={form.address} onChange={(value) => setForm((current) => ({ ...current, address: value }))} />}
            <Field className="sm:col-span-2" label="Password" value={form.password} onChange={(value) => setForm((current) => ({ ...current, password: value }))} type="password" placeholder="Enter password" />
          </div>
          {error && <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
          <button disabled={busy} className="mt-6 w-full rounded-2xl bg-gradient-to-r from-[#1c8a51] to-[#31c2ad] px-5 py-4 font-bold text-white shadow-glow transition hover:-translate-y-0.5 disabled:opacity-60 sm:mt-7">
            {busy ? 'Please wait...' : authCopy.buttonLabel}
          </button>
          <div className="mt-4 text-center text-sm text-slate-500">
            {authCopy.footerText}{' '}
            <Link className="font-bold text-[#1c8a51]" to={`/${isSignup ? 'login' : 'signup'}/${role}`}>{authCopy.footerLink}</Link>
          </div>
        </form>
      </section>
    </main>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, className = '' }) {
  return (
    <label className={classNames('grid gap-2', className)}>
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <input
        value={value}
        type={type}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-[0.98rem] outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}

function DashboardPage() {
  const { role } = useParams();
  const navigate = useNavigate();
  const config = roleConfig[role];
  const [me, setMe] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const quickModulesGridClass = role === 'consumer'
    ? 'mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4'
    : 'mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3';

  useEffect(() => {
    api.me().then(({ user }) => {
      setMe(user);
      if (!user || user.role !== role) {
        navigate(`/login/${role}`, { replace: true });
        return;
      }
      const loader = role === 'farmer'
        ? api.farmerDashboard
        : role === 'industrial'
          ? async () => {
            const [dashboard, marketplace] = await Promise.all([
              api.industrialDashboard(),
              api.industrialMarketplace()
            ]);
            return { ...dashboard, rows: marketplace.rows };
          }
          : async () => {
            const [products, cart, purchases] = await Promise.all([
              api.customerProducts(),
              api.customerCart(),
              api.customerPurchases()
            ]);
            return {
              products: products.products,
              cart,
              purchases: purchases.purchases
            };
          };
      loader().then(setData).catch((err) => setError(err.message));
    }).catch(() => navigate(`/login/${role}`, { replace: true }));
  }, [navigate, role]);

  if (!config) {
    return <Navigate to="/" replace />;
  }

  async function logout() {
    await api.logout();
    navigate('/', { replace: true });
  }

  const right = (
    <>
      <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm text-[#2a7c55]">Welcome, {me?.name || role}</span>
      <button onClick={logout} className="rounded-full bg-[#cbb5b4] px-4 py-2 text-sm text-white">Logout</button>
    </>
  );

  const moduleVisuals = {
    'manage-profile': { icon: '👤', badge: 'from-[#e7f9ee] to-[#d7f1e8]', glow: 'from-[#f6fb91]/60 to-[#dcf8b4]/0' },
    'growth-monitor': { icon: '⌚', badge: 'from-[#eaf7ff] to-[#d8efff]', glow: 'from-[#a3f2e2]/70 to-[#d6fbf3]/0' },
    'sell-credits': { icon: '💳', badge: 'from-[#eff4ff] to-[#e3ebff]', glow: 'from-[#c9d5ff]/65 to-[#e6ebff]/0' },
    'sell-products': { icon: '🛍️', badge: 'from-[#fff8e6] to-[#f3f8d9]', glow: 'from-[#fde8a0]/65 to-[#f8f4d2]/0' },
    'my-products': { icon: '⌚', badge: 'from-[#eaf9ff] to-[#dcf3ff]', glow: 'from-[#bdeff0]/70 to-[#e8fbff]/0' },
    'growth-data': { icon: '🔌', badge: 'from-[#f2f8df] to-[#ebf3d2]', glow: 'from-[#d9f08f]/65 to-[#eff7d3]/0' }
  };

  return (
    <main className="relative z-10 px-4 py-4 sm:px-6 lg:px-8">
      <Topbar right={right} />
      <section className="mx-auto max-w-[1400px] px-0 py-5 sm:py-6">
        <div className={classNames('hero-panel rounded-[2rem] px-6 py-8 text-white shadow-soft sm:px-10 sm:py-12', 'bg-gradient-to-r', config.accent)}>
          <div className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">{config.label.toUpperCase()} CONTROL CENTER</div>
          <h1 className="mt-3 font-display text-5xl font-bold sm:text-6xl">{config.label} Dashboard</h1>
          <p className="mt-4 max-w-4xl text-lg leading-8 text-white/84">{config.hero}</p>
        </div>
      </section>

      {role === 'industrial' ? (
        <>
          <section className="mx-auto max-w-[1400px] px-0 py-3 sm:py-4">
            <div className="glass-panel rounded-[1.6rem] border border-[#dce9e2] bg-white px-6 py-7 text-center sm:px-10">
              <div className="text-xs font-bold uppercase tracking-[0.24em] text-[#1f7c55]">Total Credits Purchased</div>
              <div className="mt-3 font-display text-5xl font-bold text-[#145a3d] sm:text-6xl">{formatNumber(data?.totalCredits ?? 0)}</div>
              <p className="mt-3 text-sm text-slate-500">Credits accumulated across all completed purchases.</p>
            </div>
          </section>

          <section className="mx-auto grid max-w-[1400px] gap-4 sm:gap-5 lg:grid-cols-3">
            {[
              ['Manage Profile', 'manage-profile', 'Keep business details current.'],
              ['Request Credits', 'request-credits', 'Browse verified farmer credits and buy them.'],
              ['Credit Transactions', 'transactions', 'Review all completed purchases and payment history.']
            ].map(([label, slug, caption]) => (
              <Link
                key={slug}
                to={`/module/${role}/${slug}`}
                className="group relative overflow-hidden rounded-[1.5rem] border border-[#cfe0d8] bg-white px-6 pb-7 pt-6 text-center shadow-[0_8px_22px_rgba(17,73,52,0.05)] transition hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(17,73,52,0.12)]"
              >
                <div className={classNames('mx-auto flex h-[4.2rem] w-[4.2rem] items-center justify-center rounded-2xl text-4xl', slug === 'manage-profile' ? 'bg-[#d9f7ea]' : slug === 'request-credits' ? 'bg-[#d9f3ff]' : 'bg-[#eef6b9]')}>
                  {slug === 'manage-profile' ? '👤' : slug === 'request-credits' ? '📄' : '📈'}
                </div>
                <h3 className="mt-5 font-display text-[2rem] font-bold leading-tight text-[#1b8b67]">{label}</h3>
                <p className="mx-auto mt-3 max-w-[23rem] text-[1.02rem] leading-7 text-[#6a778c]">{caption}</p>
              </Link>
            ))}
          </section>
        </>
      ) : (
        <section className="mx-auto grid max-w-[1400px] gap-4 sm:gap-5 lg:grid-cols-3">
          {(role === 'farmer' ? [
            ['Total Credits', data?.totalCredits ?? 0, 'Credits generated from verified growth rows'],
            ['Growth Rows', data?.growthRows?.length ?? 0, 'Latest sensor-backed entries'],
            ['Listed Credits', data?.totalListed ?? 0, 'Credits currently listed for industrial buyers']
          ] : [
            ['Products', data?.products?.length ?? 0, 'Available algae products'],
            ['Cart Items', data?.cart?.items?.length ?? 0, 'Items pending checkout'],
            ['Purchases', data?.purchases?.length ?? 0, 'Completed orders']
          ]).map(([label, value, caption]) => (
            <div key={label} className="glass-panel rounded-[1.5rem] p-6">
              <div className="text-sm font-bold uppercase tracking-[0.22em] text-[#1f7c55]">{label}</div>
              <div className="mt-2 font-display text-4xl font-bold text-[#145a3d]">{formatNumber(value)}</div>
              <p className="mt-2 text-sm text-slate-500">{caption}</p>
            </div>
          ))}
        </section>
      )}

      {role !== 'industrial' && (
        <section className="mx-auto max-w-[1400px] px-0 py-5 sm:py-6">
          <div className="glass-panel rounded-[2rem] p-5 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#145a3d]">Quick Modules</h2>
                <p className="mt-2 text-slate-500">Open the exact workflows from the screenshots, now routed through the REST backend.</p>
              </div>
              {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            </div>
            <div className={quickModulesGridClass}>
              {config.cards.map((card) => (
                <Link
                  key={card.slug}
                  to={`/module/${role}/${card.slug}`}
                  className="group relative overflow-hidden rounded-[1.2rem] border border-[#cfe0d8] bg-white px-6 pb-6 pt-5 text-center shadow-[0_8px_22px_rgba(17,73,52,0.05)] transition hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(17,73,52,0.12)]"
                >
                  <div className={classNames('pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full bg-gradient-to-br opacity-75', moduleVisuals[card.slug]?.glow || 'from-[#d9efe3]/70 to-transparent')} />
                  <div className={classNames('mx-auto flex h-[3.6rem] w-[3.6rem] items-center justify-center rounded-2xl bg-gradient-to-br text-3xl', moduleVisuals[card.slug]?.badge || 'from-[#e6fff0] to-[#eef7ff]')}>
                    {moduleVisuals[card.slug]?.icon || '🧩'}
                  </div>
                  <h3 className="mt-5 font-display text-[2.05rem] font-bold leading-tight text-[#1b8b67]">{card.title}</h3>
                  <p className="mx-auto mt-3 max-w-[23rem] text-[1.08rem] leading-7 text-[#6a778c]">{card.copy}</p>
                  <div className="mt-5 text-[1.12rem] font-semibold text-[#1c8a51]">Open Module</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

function ModulePage() {
  const { role, module } = useParams();
  const navigate = useNavigate();
  const config = roleConfig[role];
  const moduleTitle = moduleTitleMap[module] || 'Module';
  const moduleIntro = moduleIntroMap[module]
    || `Manage ${config?.label?.toLowerCase() || 'module'} workflows and related records for this section.`;
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [moduleData, setModuleData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [growthForm, setGrowthForm] = useState({
    light: '',
    nitrate: '',
    iron: '',
    phosphate: '',
    temperature: '',
    ph: '',
    co2: ''
  });
  const [verifyNote, setVerifyNote] = useState('');
  const [creditInputById, setCreditInputById] = useState({});
  const [industrialSearch, setIndustrialSearch] = useState('');
  const [transactionSearch, setTransactionSearch] = useState('');
  const [paymentDraft, setPaymentDraft] = useState(null);
  const [checkoutDraft, setCheckoutDraft] = useState(null);
  const [paymentForm, setPaymentForm] = useState({ cardNumber: '', cvv: '' });
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [productForm, setProductForm] = useState({
    product_name: '',
    quantity: '',
    price: '',
    image: null
  });
  const [profileForm, setProfileForm] = useState({
    name: '',
    company_name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    password: ''
  });

  function getAvailableConsumerProducts(products, cartItems) {
    const cartProductIds = new Set((cartItems || []).map((item) => item.product_id));
    return (products || []).filter((product) => !cartProductIds.has(product.id));
  }

  if (!config) return <Navigate to="/" replace />;

  useEffect(() => {
    let active = true;
    async function loadModule() {
      setBusy(true);
      setError('');
      setMessage('');
      try {
        if (module === 'manage-profile') {
          const profileLoader = role === 'farmer'
            ? api.farmerProfile
            : role === 'industrial'
              ? api.industrialProfile
              : api.customerProfile;
          const profileResponse = await profileLoader();
          const profile = profileResponse?.profile || {};
          if (active) {
            setProfileForm({
              name: profile.name || '',
              company_name: profile.company_name || '',
              email: profile.email || '',
              phone: profile.phone || '',
              city: profile.city || '',
              address: profile.address || '',
              password: profile.password || ''
            });
            setModuleData({ profile });
          }
          return;
        }

        if (role === 'farmer') {
          if (module === 'sell-credits') {
            // For the sell-credits module we need totals, growth rows, sale chain and sold credits
            const [dashboard, saleChain, sold] = await Promise.all([
              api.farmerDashboard(),
              api.farmerSaleChain(),
              api.farmerSoldCredits()
            ]);
            if (active) setModuleData({
              growthRows: dashboard.growthRows,
              totalCredits: dashboard.totalCredits,
              totalListed: dashboard.totalListed,
              totalVerified: dashboard.totalVerified,
              stockSummary: dashboard.stockSummary,
              products: dashboard.products || [],
              saleChain: saleChain.rows,
              soldCredits: sold.soldCredits || 0
            });
            return;
          }

          if (['growth-monitor', 'growth-data'].includes(module)) {
            const growth = await api.farmerGrowthRows();
            if (active) setModuleData({ growthRows: growth.rows });
            return;
          }

          if (module === 'sell-products') {
            const [dashboard, products] = await Promise.all([
              api.farmerDashboard(),
              api.farmerProducts()
            ]);
            if (active) setModuleData({
              growthRows: dashboard.growthRows,
              products: products.products,
              stockSummary: dashboard.stockSummary,
              totalBiomass: dashboard.stockSummary?.totalBiomass ?? (dashboard.growthRows?.reduce((sum, row) => sum + (row.algae_kg || 0), 0) || 0)
            });
            return;
          }

          if (module === 'my-products') {
            const products = await api.farmerProducts();
            if (active) setModuleData({ products: products.products });
            return;
          }
        }

        if (role === 'industrial') {
          if (module === 'request-credits') {
            const marketplace = await api.industrialMarketplace();
            if (active) setModuleData(marketplace);
            return;
          }
          if (module === 'transactions') {
            const transactions = await api.industrialTransactions();
            if (active) setModuleData(transactions);
            return;
          }
        }

        if (role === 'consumer') {
          if (module === 'view-products') {
            const [products, cart] = await Promise.all([
              api.customerProducts(),
              api.customerCart()
            ]);
            if (active) {
              setModuleData({
                products: getAvailableConsumerProducts(products.products, cart.items),
                cartItems: cart.items,
                cartTotal: cart.total
              });
            }
            return;
          }
          if (module === 'cart') {
            const cart = await api.customerCart();
            if (active) setModuleData(cart);
            return;
          }
          if (module === 'purchases') {
            const purchases = await api.customerPurchases();
            if (active) setModuleData(purchases);
            return;
          }
        }

        if (active) setModuleData(null);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load module data');
      } finally {
        if (active) setBusy(false);
      }
    }

    loadModule();
    return () => { active = false; };
  }, [module, role]);

  function updateGrowthField(field, value) {
    setGrowthForm((current) => ({ ...current, [field]: value }));
  }

  async function handlePredictGrowth() {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        light: Number(growthForm.light),
        nitrate: Number(growthForm.nitrate),
        iron: Number(growthForm.iron),
        phosphate: Number(growthForm.phosphate),
        temperature: Number(growthForm.temperature),
        ph: Number(growthForm.ph),
        co2: Number(growthForm.co2)
      };
      const response = await api.predictGrowth(payload);
      setPrediction(response);
      setMessage('Prediction generated.');
    } catch (err) {
      setError(err.message || 'Prediction failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveGrowth() {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        light: Number(growthForm.light),
        nitrate: Number(growthForm.nitrate),
        iron: Number(growthForm.iron),
        phosphate: Number(growthForm.phosphate),
        temperature: Number(growthForm.temperature),
        ph_level: Number(growthForm.ph),
        co2_level: Number(growthForm.co2),
        predicted_population: prediction?.prediction ?? null,
        algae_kg: prediction?.algae_kg ?? null,
        co2_tons: prediction?.co2_tons ?? null,
        credits: prediction?.credits ?? null,
        risk_level: prediction?.prediction ? 'Moderate' : null,
        recommendation: prediction?.prediction ? 'Prediction captured from AI service.' : null,
        entry_source: 'manual'
      };
      await api.farmerGrowth(payload);
      setMessage('Growth row saved.');
    } catch (err) {
      setError(err.message || 'Unable to save growth row');
    } finally {
      setBusy(false);
    }
  }

  async function handleListGrowth(id) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api.listGrowthRow(id);
      const growth = await api.farmerGrowthRows();
      setModuleData((current) => ({ ...(current || {}), growthRows: growth.rows }));
      setMessage('Growth row listed for sale.');
    } catch (err) {
      setError(err.message || 'Unable to list growth row');
    } finally {
      setBusy(false);
    }
  }

  async function handleUnlistGrowth(id) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api.unlistGrowthRow(id);
      const growth = await api.farmerGrowthRows();
      setModuleData((current) => ({ ...(current || {}), growthRows: growth.rows }));
      setMessage('Growth row unlisted.');
    } catch (err) {
      setError(err.message || 'Unable to unlist growth row');
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyGrowth(id) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api.verifyGrowthRow(id, { verification_note: verifyNote || null });
      const growth = await api.farmerGrowthRows();
      setModuleData((current) => ({ ...(current || {}), growthRows: growth.rows }));
      setMessage('Growth row verified.');
    } catch (err) {
      setError(err.message || 'Unable to verify growth row');
    } finally {
      setBusy(false);
    }
  }

  function handleBuyCredits(row) {
    const requested = Number(creditInputById[row.algaegrowth_id] || row.credits || 0);
    if (!requested) {
      setError('Enter a credit amount before paying.');
      return;
    }
    setError('');
    setMessage('');
    setPaymentReceipt(null);
    setPaymentForm({ cardNumber: '', cvv: '' });
    setPaymentDraft({ row, credits: requested });
    navigate(`/module/${role}/payment`);
  }

  async function handleConfirmPayment(event) {
    event.preventDefault();
    if (!paymentDraft?.row) {
      setError('Select a credit lot before paying.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await api.industrialPay(paymentDraft.row.algaegrowth_id, {
        credits: paymentDraft.credits,
        payment_type: 'card',
        card_number: paymentForm.cardNumber,
        cvv: paymentForm.cvv
      });
      const marketplace = await api.industrialMarketplace();
      const transactions = await api.industrialTransactions();
      setModuleData({ ...marketplace, transactions: transactions.transactions });
      setPaymentReceipt({
        farmer_name: response.farmer_name || paymentDraft.row.farmer_name,
        credits: response.credits || paymentDraft.credits,
        amount: response.amount || (paymentDraft.credits * 800)
      });
      setPaymentForm({ cardNumber: '', cvv: '' });
      setMessage('Payment done.');
    } catch (err) {
      setError(err.message || 'Unable to complete purchase');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddToCart(id) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api.addToCart(id);
      const [products, cart] = await Promise.all([
        api.customerProducts(),
        api.customerCart()
      ]);
      setModuleData({
        products: getAvailableConsumerProducts(products.products, cart.items),
        cartItems: cart.items,
        cartTotal: cart.total
      });
      setMessage('Added to cart.');
    } catch (err) {
      setError(err.message || 'Unable to add to cart');
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckout() {
    setError('');
    setMessage('');
    setPaymentReceipt(null);
    setPaymentForm({ cardNumber: '', cvv: '' });
    setCheckoutDraft({ cart: moduleData?.cart });
    navigate(`/module/${role}/payment`);
  }

  async function handleConfirmCheckout(event) {
    event.preventDefault();
    if (!paymentForm.cardNumber || !paymentForm.cvv) {
      setError('Enter card details to proceed.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await api.checkout({
        card_number: paymentForm.cardNumber,
        cvv: paymentForm.cvv
      });
      const cart = await api.customerCart();
      setModuleData(cart);
      setPaymentReceipt({
        message: 'Checkout successful!',
        total: response.total || 0
      });
      setPaymentForm({ cardNumber: '', cvv: '' });
      setMessage('Checkout complete.');
    } catch (err) {
      setError(err.message || 'Unable to complete checkout');
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveFromCart(cartId) {
    setBusy(true);
    setError('');
    try {
      await api.removeFromCart(cartId);
      const cart = await api.customerCart();
      setModuleData(cart);
      setMessage('Item removed from cart.');
    } catch (err) {
      setError(err.message || 'Failed to remove from cart');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddProduct(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('product_name', productForm.product_name);
      formData.append('quantity', productForm.quantity);
      formData.append('price', productForm.price);
      if (productForm.image) formData.append('image', productForm.image);
      await api.addFarmerProduct(formData);
      const dashboard = await api.farmerDashboard();
      setModuleData((current) => ({
        ...(current || {}),
        growthRows: dashboard.growthRows,
        products: dashboard.products || [],
        stockSummary: dashboard.stockSummary,
        totalBiomass: dashboard.stockSummary?.totalBiomass ?? (dashboard.growthRows?.reduce((sum, row) => sum + (row.algae_kg || 0), 0) || 0)
      }));
      setProductForm({ product_name: '', quantity: '', price: '', image: null });
      setMessage('Product added.');
    } catch (err) {
      setError(err.message || 'Unable to add product');
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateProfile(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const payload = role === 'industrial'
        ? {
            company_name: profileForm.company_name,
            email: profileForm.email,
            phone: profileForm.phone,
            city: profileForm.city,
            address: profileForm.address,
            password: profileForm.password
          }
        : {
            name: profileForm.name,
            email: profileForm.email,
            phone: profileForm.phone,
            city: profileForm.city,
            address: profileForm.address,
            password: profileForm.password
          };

      const updater = role === 'farmer'
        ? api.updateFarmerProfile
        : role === 'industrial'
          ? api.updateIndustrialProfile
          : api.updateCustomerProfile;

      await updater(payload);

      const profileLoader = role === 'farmer'
        ? api.farmerProfile
        : role === 'industrial'
          ? api.industrialProfile
          : api.customerProfile;
      const refreshed = await profileLoader();
      const profile = refreshed?.profile || {};
      setProfileForm({
        name: profile.name || '',
        company_name: profile.company_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        city: profile.city || '',
        address: profile.address || '',
        password: profile.password || ''
      });
      setModuleData({ profile });
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update profile');
    } finally {
      setBusy(false);
    }
  }

  const latestGrowthRow = moduleData?.growthRows?.[0] || null;
  const previousGrowthRows = (moduleData?.growthRows || []).slice(1, 6);

  return (
    <main className="relative z-10 px-4 py-4 sm:px-6 lg:px-8">
      <Topbar right={<Link to={`/dashboard/${role}`}>Back to dashboard</Link>} />
      <section className="mx-auto max-w-[1200px] py-6">
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8">
          <div className="inline-flex rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-[#2a7c55]">{config.label} module</div>
          {module !== 'sell-credits' && (
            <>
              <h1 className="mt-4 font-display text-4xl font-bold text-[#145a3d] sm:text-5xl">{moduleTitle}</h1>
              <p className="mt-3 max-w-3xl text-slate-500">{moduleIntro}</p>
            </>
          )}
          {busy && <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">Loading...</div>}
          {error && <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
          {message && <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-[#276b4e]">{message}</div>}

          {module === 'manage-profile' && (
            <form onSubmit={handleUpdateProfile} className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                {role === 'industrial' ? (
                  <Field
                    className="sm:col-span-2"
                    label="Company Name"
                    value={profileForm.company_name}
                    onChange={(value) => setProfileForm((current) => ({ ...current, company_name: value }))}
                  />
                ) : (
                  <Field
                    className="sm:col-span-2"
                    label="Name"
                    value={profileForm.name}
                    onChange={(value) => setProfileForm((current) => ({ ...current, name: value }))}
                  />
                )}
                <Field
                  className="sm:col-span-2"
                  label="Email"
                  type="email"
                  value={profileForm.email}
                  onChange={(value) => setProfileForm((current) => ({ ...current, email: value }))}
                />
                <Field
                  label="Phone"
                  value={profileForm.phone}
                  onChange={(value) => setProfileForm((current) => ({ ...current, phone: value }))}
                />
                <Field
                  label="City"
                  value={profileForm.city}
                  onChange={(value) => setProfileForm((current) => ({ ...current, city: value }))}
                />
                <Field
                  label="Address"
                  value={profileForm.address}
                  onChange={(value) => setProfileForm((current) => ({ ...current, address: value }))}
                />
                <Field
                  label="Password"
                  type="password"
                  value={profileForm.password}
                  onChange={(value) => setProfileForm((current) => ({ ...current, password: value }))}
                />
              </div>
              <button disabled={busy} className="mt-6 rounded-2xl bg-gradient-to-r from-[#1c8a51] to-[#31c2ad] px-6 py-3 text-base font-bold text-white shadow-glow transition hover:-translate-y-0.5 disabled:opacity-60">
                Update Profile
              </button>
            </form>
          )}

          {role === 'farmer' && module === 'growth-monitor' && (
            <div className="mt-6 space-y-6">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <strong>Live sensor mode is active.</strong> New readings are injected every hour, signed by server, and only verified rows can generate credits.
              </div>
              {moduleData?.growthRows && moduleData.growthRows.length > 0 ? (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Latest prediction (highlighted)</div>
                    {latestGrowthRow && (
                      <div className="mt-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5">
                        <h3 className="text-[2.05rem] font-bold text-[#17804f]">Latest Prediction (Highlighted)</h3>
                        <div className="mt-3 space-y-1 text-lg leading-relaxed text-slate-700">
                          <div><span className="font-semibold text-slate-800">Captured At:</span> {latestGrowthRow.created_at?.slice(0, 19).replace('T', ' ')}</div>
                          <div><span className="font-semibold text-slate-800">Predicted Population Count:</span> {formatNumber(latestGrowthRow.predicted_population)}</div>
                          <div><span className="font-semibold text-slate-800">Growth Level:</span> {latestGrowthRow.risk_level || 'Normal'}</div>
                          <div>
                            <span className="font-semibold text-slate-800">Verification:</span>{' '}
                            <span className={latestGrowthRow.is_verified ? 'font-semibold text-emerald-700' : 'font-semibold text-slate-600'}>
                              {latestGrowthRow.is_verified ? 'Verified' : 'Unverified'}
                            </span>
                            <span className="text-slate-600"> ({latestGrowthRow.entry_source || 'manual'})</span>
                          </div>
                          <div><span className="font-semibold text-slate-800">Equivalent CO2 Units:</span> {formatNumber(latestGrowthRow.co2_tons)}</div>
                          <div><span className="font-semibold text-slate-800">Carbon Credit Count:</span> {formatNumber(latestGrowthRow.credits)}</div>
                          {latestGrowthRow.recommendation && (
                            <div><span className="font-semibold text-slate-800">Suggested Action:</span> {latestGrowthRow.recommendation}</div>
                          )}
                          <div><span className="font-semibold text-slate-800">Verification Note:</span> {latestGrowthRow.verification_note || 'Signature verified'}</div>
                        </div>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><strong>Light:</strong> {formatNumber(latestGrowthRow.light)}</div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><strong>Nitrate:</strong> {formatNumber(latestGrowthRow.nitrate)}</div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><strong>Iron:</strong> {formatNumber(latestGrowthRow.iron)}</div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><strong>Phosphate:</strong> {formatNumber(latestGrowthRow.phosphate)}</div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><strong>Temperature:</strong> {formatNumber(latestGrowthRow.temperature)}</div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><strong>pH:</strong> {formatNumber(latestGrowthRow.ph_level)}</div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:col-span-2"><strong>CO2 Concentration:</strong> {formatNumber(latestGrowthRow.co2_level)}</div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Previous 5 predictions</div>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50">
                          <tr>
                            <th className="px-3 py-2 text-left font-semibold text-slate-600">Captured at</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">Light</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">Nitrate</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">Iron</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">Phosphate</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">Temp</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">pH</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">CO2 Concentration</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">Population</th>
                            <th className="px-3 py-2 text-right font-semibold text-slate-600">Growth Level</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previousGrowthRows.map((row) => (
                            <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                              <td className="px-3 py-2 text-slate-600">{row.created_at?.slice(0, 10)}<br />{row.created_at?.slice(11, 19)}</td>
                              <td className="px-3 py-2 text-right">{formatNumber(row.light)}</td>
                              <td className="px-3 py-2 text-right">{formatNumber(row.nitrate)}</td>
                              <td className="px-3 py-2 text-right">{formatNumber(row.iron)}</td>
                              <td className="px-3 py-2 text-right">{formatNumber(row.phosphate)}</td>
                              <td className="px-3 py-2 text-right">{formatNumber(row.temperature)}</td>
                              <td className="px-3 py-2 text-right">{formatNumber(row.ph_level)}</td>
                              <td className="px-3 py-2 text-right">{formatNumber(row.co2_level)}</td>
                              <td className="px-3 py-2 text-right font-semibold text-[#145a3d]">{formatNumber(row.predicted_population)}</td>
                              <td className="px-3 py-2 text-right"><span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">{row.risk_level || 'Normal'}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-500">
                  No predictions yet. The sensor will generate readings automatically every hour.
                </div>
              )}
            </div>
          )}

          {role === 'farmer' && module === 'sell-credits' && (
            <div className="mt-6 space-y-6">
              <div className="rounded-2xl border border-transparent bg-gradient-to-br from-emerald-50 to-white p-8 shadow-sm">
                <div className="max-w-6xl mx-auto">
                  <div className="mb-4 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">CARBON CREDIT MARKETPLACE</div>
                  <h1 className="mt-3 text-4xl sm:text-5xl font-display font-extrabold text-[#0f5a39] leading-tight">Sell Carbon Credits</h1>
                  <p className="mt-3 text-slate-600 max-w-3xl">Choose which verified lots are listed for industry buyers and track sold history in one place.</p>

                  <div className="mt-6 flex gap-3 flex-wrap">
                    <div className="rounded-full bg-emerald-100 text-emerald-700 px-4 py-2 text-sm">1. Verify growth lots</div>
                    <div className="rounded-full bg-emerald-100 text-emerald-700 px-4 py-2 text-sm">2. Click List for Sale</div>
                    <div className="rounded-full bg-emerald-100 text-emerald-700 px-4 py-2 text-sm">3. Industry purchases listed lots</div>
                  </div>

                  <div className="mt-8 grid gap-6 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
                      <div className="text-sm font-semibold text-slate-500">Available Credit Count (Ready to Sell)</div>
                      <div className="mt-3 text-3xl sm:text-4xl font-bold text-[#145a3d]">{formatNumber((moduleData?.totalCredits || 0) - (moduleData?.totalListed || 0) - (moduleData?.soldCredits || 0))}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
                      <div className="text-sm font-semibold text-slate-500">Credit Count Listed in Marketplace</div>
                      <div className="mt-3 text-3xl sm:text-4xl font-bold text-[#b06b00]">{formatNumber(moduleData?.totalListed || 0)}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
                      <div className="text-sm font-semibold text-slate-500">Credit Count Already Sold</div>
                      <div className="mt-3 text-3xl sm:text-4xl font-bold text-[#1e60b0]">{formatNumber(moduleData?.soldCredits || 0)}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Available lots</div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 bg-emerald-50">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">Growth Row ID</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">Captured At</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-700">Estimated Biomass (kg, calibrated)</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-700">CO2 Equivalent Units (proxy)</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-700">Credit Count</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-700">Delta</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-700">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(moduleData?.growthRows || []).map((row) => (
                        <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="px-4 py-3 text-slate-700">{row.id}</td>
                          <td className="px-4 py-3 text-slate-600">{row.created_at?.slice(0, 19).replace('T', ' ')}</td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-700">{formatNumber(row.algae_kg)}</td>
                          <td className="px-4 py-3 text-right">{formatNumber(row.co2_tons)}</td>
                          <td className="px-4 py-3 text-right font-semibold text-[#145a3d]">{formatNumber(row.credits)}</td>
                          <td className="px-4 py-3 text-right text-sm text-slate-600">{formatNumber(row.credits_delta ?? row.credits)}</td>
                          <td className="px-4 py-3">
                            {row.is_listed_for_sale ? (
                              <div className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700">Listed for Industry Purchase</div>
                            ) : (
                              <div className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">Ready but not listed</div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {row.is_listed_for_sale ? (
                              <button onClick={() => handleUnlistGrowth(row.id)} className="rounded-md bg-emerald-50 px-3 py-1 text-sm text-emerald-700">Remove Listing</button>
                            ) : (
                              <button onClick={() => handleListGrowth(row.id)} className="rounded-md bg-emerald-600 px-3 py-1 text-sm font-semibold text-white">List for Sale</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {role === 'farmer' && module === 'growth-data' && (
              <div className="mt-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Growth history - all predictions</div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50">
                        <tr>
                          <th className="px-3 py-2 text-left font-semibold text-slate-600">Captured at</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">Light</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">Nitrate</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">Iron</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">Phosphate</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">Temp</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">pH</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">CO2 Concentration</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">Population</th>
                          <th className="px-3 py-2 text-right font-semibold text-slate-600">Growth Level</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(moduleData?.growthRows || []).map((row) => (
                          <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="px-3 py-2 text-slate-600">{row.created_at?.slice(0, 10)}<br />{row.created_at?.slice(11, 19)}</td>
                            <td className="px-3 py-2 text-right">{formatNumber(row.light)}</td>
                            <td className="px-3 py-2 text-right">{formatNumber(row.nitrate)}</td>
                            <td className="px-3 py-2 text-right">{formatNumber(row.iron)}</td>
                            <td className="px-3 py-2 text-right">{formatNumber(row.phosphate)}</td>
                            <td className="px-3 py-2 text-right">{formatNumber(row.temperature)}</td>
                            <td className="px-3 py-2 text-right">{formatNumber(row.ph_level)}</td>
                            <td className="px-3 py-2 text-right">{formatNumber(row.co2_level)}</td>
                            <td className="px-3 py-2 text-right font-semibold text-[#145a3d]">{formatNumber(row.predicted_population)}</td>
                            <td className="px-3 py-2 text-right"><span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">{row.risk_level || 'Normal'}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
              </div>
            </div>
          )}

          {role === 'farmer' && module === 'sell-products' && (
            <div className="mt-6 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="grid gap-4 sm:grid-cols-4">
                  {(() => {
                    const stockSummary = moduleData?.stockSummary || {};
                    const fallbackGrowthRows = moduleData?.growthRows || [];
                    const fallbackProducts = moduleData?.products || [];
                    const totalBiomass = Number(
                      stockSummary.totalBiomass ??
                      fallbackGrowthRows.reduce((sum, row) => sum + (Number(row.algae_kg) || 0), 0)
                    );
                    const alreadyListed = Number(
                      stockSummary.alreadyListed ??
                      fallbackProducts.filter((p) => !(p.is_sold === 1 || p.is_sold === true)).reduce((sum, p) => sum + (Number(p.quantity) || 0), 0)
                    );
                    const alreadySold = Number(
                      stockSummary.alreadySold ??
                      fallbackProducts.filter((p) => p.is_sold === 1 || p.is_sold === true).reduce((sum, p) => sum + (Number(p.quantity) || 0), 0)
                    );
                    const availableToList = Number(
                      stockSummary.availableToList ??
                      Math.max(0, totalBiomass - alreadyListed - alreadySold)
                    );
                    return (
                      <>
                        <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 text-center">
                          <div className="text-sm font-semibold text-slate-600">Total Verified Grown</div>
                          <div className="mt-3 text-3xl font-bold text-[#145a3d]">{formatNumber(totalBiomass)} kg</div>
                        </div>
                        <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-amber-50 to-amber-100 p-6 text-center">
                          <div className="text-sm font-semibold text-slate-600">Already Listed</div>
                          <div className="mt-3 text-3xl font-bold text-[#b06b00]">{formatNumber(alreadyListed)} kg</div>
                        </div>
                        <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-rose-50 to-rose-100 p-6 text-center">
                          <div className="text-sm font-semibold text-slate-600">Already Sold (Ledger)</div>
                          <div className="mt-3 text-3xl font-bold text-rose-700">{formatNumber(alreadySold)} kg</div>
                        </div>
                        <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-blue-50 to-blue-100 p-6 text-center">
                          <div className="text-sm font-semibold text-slate-600">Available to List</div>
                          <div className="mt-3 text-3xl font-bold text-[#1e60b0]">{formatNumber(Math.max(0, availableToList))} kg</div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  <strong>Note:</strong> Sales are written to a tamper-evident hash-chain ledger, so sold algae cannot be counted back into available stock.
                </div>
              </div>

              <form onSubmit={handleAddProduct} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-[#145a3d] mb-4">Create Product Listing</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Product Name" value={productForm.product_name} onChange={(value) => setProductForm((current) => ({ ...current, product_name: value }))} />
                  <Field label="Quantity" value={productForm.quantity} onChange={(value) => setProductForm((current) => ({ ...current, quantity: value }))} />
                  <Field label="Price" value={productForm.price} onChange={(value) => setProductForm((current) => ({ ...current, price: value }))} />
                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-slate-700">Product Image</span>
                    <input type="file" onChange={(event) => setProductForm((current) => ({ ...current, image: event.target.files?.[0] || null }))} />
                  </label>
                </div>
                <button disabled={busy} className="mt-6 rounded-2xl bg-[#1c8a51] px-6 py-3 text-sm font-semibold text-white hover:bg-[#15634a]">List Product for Sale</button>
              </form>
            </div>
          )}

          {role === 'farmer' && module === 'my-products' && (
            <div className="mt-6 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-[#145a3d]">My Algae Listings</h2>
                    <p className="mt-2 text-slate-500">Review listing status and sold quantities.</p>
                  </div>
                </div>

                {(moduleData?.products || []).length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-slate-700">Product Name</th>
                          <th className="px-4 py-3 text-right font-semibold text-slate-700">Quantity (kg)</th>
                          <th className="px-4 py-3 text-right font-semibold text-slate-700">Price (Rs)</th>
                          <th className="px-4 py-3 text-center font-semibold text-slate-700">Sold</th>
                          <th className="px-4 py-3 text-left font-semibold text-slate-700">Created At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(moduleData?.products || []).map((product) => (
                          <tr key={product.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="px-4 py-3 font-semibold text-[#145a3d]">{product.product_name}</td>
                            <td className="px-4 py-3 text-right">{formatNumber(product.quantity)}</td>
                            <td className="px-4 py-3 text-right">{formatNumber(product.price)}</td>
                            <td className="px-4 py-3 text-center">
                              {(product.effective_is_sold ?? product.is_sold) ? (
                                <span className="inline-flex items-center rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">Yes</span>
                              ) : (
                                <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">No</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-slate-600">{product.created_at?.slice(0, 10)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
                    <div className="text-slate-500">No products listed yet. Create your first product from the Sell Algae module.</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {role === 'industrial' && module === 'request-credits' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Available Algaegrowth (City Match)</div>
                  <p className="mt-1 text-sm text-slate-500">Only verified, unsold rows from farmers in your city are shown.</p>
                </div>
                <input
                  className="w-full max-w-[34rem] rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
                  placeholder="Search by credits, captured CO2 or farmer..."
                  value={industrialSearch}
                  onChange={(event) => setIndustrialSearch(event.target.value)}
                />
              </div>
              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[980px] text-sm">
                  <thead className="bg-[#1f7c55] text-white">
                    <tr>
                      <th className="px-4 py-4 text-left font-semibold">Farmer</th>
                      <th className="px-4 py-4 text-left font-semibold">Estimated Biomass (kg, calibrated)</th>
                      <th className="px-4 py-4 text-left font-semibold">CO2 Equivalent Units (proxy)</th>
                      <th className="px-4 py-4 text-left font-semibold">Credit Count</th>
                      <th className="px-4 py-4 text-left font-semibold">Verification</th>
                      <th className="px-4 py-4 text-left font-semibold">Posted</th>
                      <th className="px-4 py-4 text-left font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(moduleData?.rows || [])
                      .filter((row) => {
                        const haystack = `${row.farmer_name || ''} ${row.credits || ''} ${row.co2_tons || ''} ${row.algae_kg || ''} ${row.risk_level || ''}`.toLowerCase();
                        return haystack.includes(industrialSearch.toLowerCase());
                      })
                      .map((row) => (
                        <tr key={row.algaegrowth_id} className="border-t border-slate-100 bg-white even:bg-slate-50">
                          <td className="px-4 py-4 align-top font-medium text-slate-700">
                            <div>{row.farmer_name}</div>
                            <div className="text-xs text-slate-500">{row.farmer_city}</div>
                          </td>
                          <td className="px-4 py-4 align-top text-slate-700">{formatNumber(row.algae_kg)}</td>
                          <td className="px-4 py-4 align-top text-slate-700">{formatNumber(row.co2_tons)}</td>
                          <td className="px-4 py-4 align-top font-semibold text-slate-700">{formatNumber(row.credits)}</td>
                          <td className="px-4 py-4 align-top">
                            <div className="font-semibold text-[#1f7c55]">Verified</div>
                            <div className="text-xs text-slate-500">{row.risk_level || 'sensor_sim'}</div>
                          </td>
                          <td className="px-4 py-4 align-top text-slate-700">{row.created_at?.slice(0, 10)}<br />{row.created_at?.slice(11, 19)}</td>
                          <td className="px-4 py-4 align-top">
                            <button onClick={() => handleBuyCredits(row)} className="rounded-xl bg-[#1c8a51] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#167347]">Pay &amp; Buy</button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {role === 'industrial' && module === 'transactions' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Credit Transactions</div>
                  <p className="mt-1 text-sm text-slate-500">Your complete purchase history.</p>
                </div>
                <input
                  className="w-full max-w-[34rem] rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
                  placeholder="Search by farmer, credits, amount..."
                  value={transactionSearch}
                  onChange={(event) => setTransactionSearch(event.target.value)}
                />
              </div>
              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[980px] text-sm">
                  <thead className="bg-[#1f7c55] text-white">
                    <tr>
                      <th className="px-4 py-4 text-left font-semibold">Farmer Name</th>
                      <th className="px-4 py-4 text-left font-semibold">Phone</th>
                      <th className="px-4 py-4 text-left font-semibold">Email</th>
                      <th className="px-4 py-4 text-left font-semibold">Credits</th>
                      <th className="px-4 py-4 text-left font-semibold">Amount (Rs.)</th>
                      <th className="px-4 py-4 text-left font-semibold">Payment Type</th>
                      <th className="px-4 py-4 text-left font-semibold">Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(moduleData?.transactions || [])
                      .filter((tx) => {
                        const haystack = `${tx.farmer_name || ''} ${tx.farmer_phone || ''} ${tx.farmer_email || ''} ${tx.credits || ''} ${tx.amount || ''} ${tx.transaction_type || ''}`.toLowerCase();
                        return haystack.includes(transactionSearch.toLowerCase());
                      })
                      .map((tx) => (
                        <tr key={tx.id} className="border-t border-slate-100 bg-white even:bg-slate-50">
                          <td className="px-4 py-4 align-top font-medium text-slate-700">{tx.farmer_name}</td>
                          <td className="px-4 py-4 align-top text-slate-700">{tx.farmer_phone}</td>
                          <td className="px-4 py-4 align-top text-slate-700">{tx.farmer_email}</td>
                          <td className="px-4 py-4 align-top text-slate-700">{formatNumber(tx.credits)}</td>
                          <td className="px-4 py-4 align-top text-slate-700">Rs.{formatNumber(tx.amount)}</td>
                          <td className="px-4 py-4 align-top text-slate-700">{tx.transaction_type}</td>
                          <td className="px-4 py-4 align-top text-slate-700">{tx.created_at?.slice(0, 10)}<br />{tx.created_at?.slice(11, 19)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {role === 'industrial' && module === 'payment' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Payment Page</div>
                <h2 className="mt-3 font-display text-3xl font-bold text-[#145a3d]">Card Payment</h2>
                <p className="mt-2 text-slate-500">Enter your card number and CVV to complete the purchase.</p>

                {paymentReceipt ? (
                  <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-[#1f7c55]">
                    <div className="text-sm font-bold uppercase tracking-[0.2em]">Done</div>
                    <div className="mt-2 text-2xl font-bold">Payment done</div>
                    <div className="mt-2 text-sm text-slate-600">
                      {paymentReceipt.credits} credits purchased from {paymentReceipt.farmer_name} for Rs.{formatNumber(paymentReceipt.amount)}.
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleConfirmPayment} className="mt-6 space-y-4">
                    <label className="block">
                      <span className="text-sm font-semibold text-slate-600">Card Number</span>
                      <input
                        required
                        inputMode="numeric"
                        maxLength={19}
                        value={paymentForm.cardNumber}
                        onChange={(event) => setPaymentForm((current) => ({ ...current, cardNumber: event.target.value }))}
                        placeholder="1234 5678 9012 3456"
                        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-400"
                      />
                    </label>
                    <label className="block max-w-[12rem]">
                      <span className="text-sm font-semibold text-slate-600">CVV</span>
                      <input
                        required
                        inputMode="numeric"
                        maxLength={4}
                        value={paymentForm.cvv}
                        onChange={(event) => setPaymentForm((current) => ({ ...current, cvv: event.target.value }))}
                        placeholder="123"
                        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-400"
                      />
                    </label>
                    <button disabled={busy} type="submit" className="rounded-2xl bg-[#1c8a51] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#167347] disabled:cursor-not-allowed disabled:opacity-60">
                      {busy ? 'Processing...' : 'Pay Now'}
                    </button>
                  </form>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Purchase Summary</div>
                {paymentDraft?.row ? (
                  <div className="mt-4 space-y-3 text-sm text-slate-600">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <div className="font-semibold text-[#145a3d]">Farmer</div>
                      <div>{paymentDraft.row.farmer_name}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <div className="font-semibold text-[#145a3d]">Credits</div>
                      <div>{formatNumber(paymentDraft.credits)}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <div className="font-semibold text-[#145a3d]">Amount</div>
                      <div>Rs.{formatNumber(paymentDraft.credits * 800)}</div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                    No payment selected. Go back to Request Credits and choose a lot.
                  </div>
                )}
              </div>
            </div>
          )}

          {role === 'consumer' && module === 'payment' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Payment Page</div>
                <h2 className="mt-3 font-display text-3xl font-bold text-[#145a3d]">Card Payment</h2>
                <p className="mt-2 text-slate-500">Enter your card number and CVV to complete your purchase.</p>

                {paymentReceipt ? (
                  <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-[#1f7c55]">
                    <div className="text-sm font-bold uppercase tracking-[0.2em]">Done</div>
                    <div className="mt-2 text-2xl font-bold">Checkout complete</div>
                    <div className="mt-2 text-sm text-slate-600">
                      {paymentReceipt.message}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleConfirmCheckout} className="mt-6 space-y-4">
                    <label className="block">
                      <span className="text-sm font-semibold text-slate-600">Card Number</span>
                      <input
                        required
                        inputMode="numeric"
                        maxLength={19}
                        value={paymentForm.cardNumber}
                        onChange={(event) => setPaymentForm((current) => ({ ...current, cardNumber: event.target.value }))}
                        placeholder="1234 5678 9012 3456"
                        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-400"
                      />
                    </label>
                    <label className="block max-w-[12rem]">
                      <span className="text-sm font-semibold text-slate-600">CVV</span>
                      <input
                        required
                        inputMode="numeric"
                        maxLength={4}
                        value={paymentForm.cvv}
                        onChange={(event) => setPaymentForm((current) => ({ ...current, cvv: event.target.value }))}
                        placeholder="123"
                        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-400"
                      />
                    </label>
                    <button disabled={busy} type="submit" className="rounded-2xl bg-[#1c8a51] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#167347] disabled:cursor-not-allowed disabled:opacity-60">
                      {busy ? 'Processing...' : 'Complete Purchase'}
                    </button>
                  </form>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Order Summary</div>
                {checkoutDraft?.cart?.items?.length > 0 ? (
                  <div className="mt-4 space-y-3 text-sm text-slate-600">
                    {checkoutDraft.cart.items.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <div className="font-semibold text-[#145a3d]">{item.product_name}</div>
                        <div className="mt-1 text-xs text-slate-500">Rs.{formatNumber(item.price)}</div>
                      </div>
                    ))}
                    <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                      <div className="font-semibold text-[#1f7c55]">Total</div>
                      <div className="mt-1 text-lg font-bold text-[#145a3d]">Rs.{formatNumber(checkoutDraft.cart.items.reduce((sum, item) => sum + (item.price || 0), 0))}</div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                    No items in cart. Go back to Shop Products and add items.
                  </div>
                )}
              </div>
            </div>
          )}

          {role === 'consumer' && module === 'view-products' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Shop products</div>
              {((moduleData?.products || []).length > 0) ? (
                <div className="mt-4 space-y-3 text-sm">
                  {(moduleData?.products || []).map((product) => (
                    <div key={product.id} className="rounded-xl border border-slate-200 p-3">
                      <div className="font-semibold text-[#145a3d]">{product.product_name}</div>
                      <div className="text-slate-500">Price: {product.price} | Qty: {product.quantity}</div>
                      <button onClick={() => handleAddToCart(product.id)} className="mt-2 rounded-full border border-emerald-200 px-3 py-1 text-xs text-[#1c8a51]">Add to cart</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                  No products available right now.
                </div>
              )}
            </div>
          )}

          {role === 'consumer' && module === 'cart' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Cart</div>
              <div className="mt-4 space-y-3 text-sm">
                {(moduleData?.items || []).map((item) => (
                  <div key={item.cart_id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                    <div>
                      <div className="font-semibold text-[#145a3d]">{item.product_name}</div>
                      <div className="text-slate-500">Price: {item.price}</div>
                    </div>
                    <button onClick={() => handleRemoveFromCart(item.cart_id)} disabled={busy} className="rounded-md bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100">Remove</button>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-sm text-slate-500">Total: {formatNumber(moduleData?.total || 0)}</div>
              <button onClick={handleCheckout} disabled={busy} className="mt-4 rounded-2xl bg-[#1c8a51] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15634a]">Checkout</button>
            </div>
          )}

          {role === 'consumer' && module === 'purchases' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Purchases</div>
              <div className="mt-4 space-y-3 text-sm">
                {(moduleData?.purchases || []).map((purchase) => (
                  <div key={purchase.purchase_id} className="rounded-xl border border-slate-200 p-3">
                    <div className="font-semibold text-[#145a3d]">{purchase.product_name}</div>
                    <div className="text-slate-500">Price: {purchase.price} | {purchase.created_at?.slice(0, 19)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

const moduleTitleMap = {
  'manage-profile': 'Manage Profile',
  'growth-monitor': 'Live Growth Monitor',
  'sell-credits': 'Sell Carbon Credits',
  'sell-products': 'Sell Algae',
  'my-products': 'View My Algae Listings',
  'growth-data': 'View Growth Data',
  'request-credits': 'Request Credits',
  payment: 'Card Payment',
  transactions: 'Credit Transactions',
  'view-products': 'View Products',
  cart: 'My Cart',
  purchases: 'My Purchases'
};

const moduleIntroMap = {
  'manage-profile': 'Update and maintain your account details used for transactions and verification.',
  'growth-monitor': 'Manual input is disabled. Sensor-like readings are inserted in the background every hour and predicted automatically.',
  'sell-credits': 'List verified growth rows for sale and fulfill industrial credit purchase requests.',
  'sell-products': 'Create algae sale listings with quantity, price, and image details for buyers.',
  'my-products': 'Review your algae listings, sold status, and current available quantities.',
  'growth-data': 'Audit historical growth entries, verification outcomes, and sale-chain records.',
  'request-credits': 'Browse verified farmer credit lots and complete purchases based on your required quantity.',
  payment: 'Complete the selected purchase using card number and CVV, then review the done state.',
  transactions: 'Review completed industrial credit purchases, pricing, and transaction history.',
  'view-products': 'Browse available algae listings from farmers and add suitable items to your cart.',
  cart: 'Review selected algae items, adjust checkout details, and place orders.',
  purchases: 'Track completed purchases with quantity, price, and payment status.'
};

export default App;
