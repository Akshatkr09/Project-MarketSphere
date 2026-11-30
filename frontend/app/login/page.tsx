'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001';
const accounts = [
  { role: 'Customer', email: 'customer@marketsphere.local', detail: 'Shop products, manage your bag and place sandbox orders.' },
  { role: 'Seller', email: 'seller@marketsphere.local', detail: 'Manage your own products, stock and inventory activity.' },
  { role: 'Administrator', email: 'admin@marketsphere.local', detail: 'Monitor marketplace orders, catalogue and platform metrics.' }
];
const destination = (role: string) => role === 'ADMIN' ? '/dashboard/admin' : role === 'SELLER' ? '/dashboard/seller' : '/';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(accounts[0].email);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async (event?: FormEvent, selectedEmail?: string) => {
    event?.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch(`${API}/api/auth/demo-login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: (selectedEmail || email).trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Sign-in failed.');
      localStorage.setItem('marketsphere_token', data.token);
      localStorage.setItem('marketsphere_user', JSON.stringify(data.user));
      router.replace(destination(data.user.role));
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign in. Check that the API is running.'); }
    finally { setBusy(false); }
  };

  return <main className="app loginpage">
    <header className="top"><Link href="/" className="brand" style={{ textDecoration: 'none', color: 'inherit' }}>market<span>sphere</span>.</Link><Link href="/" className="btn">← Back to store</Link></header>
    <section className="loginlayout"><div className="loginintro"><div className="eyebrow">Welcome to MarketSphere</div><h1>Good to see<br/>you again.</h1><p>Choose the workspace that matches your demo role. Each role opens a separate dashboard with role-appropriate tools.</p></div>
      <div className="panel loginpanel"><h2>Sign in</h2><p className="notice">Demo email sign-in is enabled for this assessment. No password or real account is required.</p>
        <form onSubmit={signIn}><label className="loginlabel" htmlFor="email">Demo account email</label><input id="email" className="search logininput" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          {error && <div className="loginerror" role="alert">{error}</div>}<button className="btn primary loginsubmit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Continue securely →'}</button></form>
        <div className="loginseparator">CHOOSE A DEMO WORKSPACE</div><div className="demoroles">{accounts.map(a => <button type="button" className={`demorole ${email === a.email ? 'selected' : ''}`} key={a.email} disabled={busy} onClick={() => { setEmail(a.email); signIn(undefined, a.email); }}><span><b>{a.role}</b><small>{a.detail}</small><em>{a.email}</em></span><span>→</span></button>)}</div>
      </div>
    </section><footer className="footer"><span>© 2026 MarketSphere · Marketplace demo</span><span>Demo identities and synthetic data only</span></footer>
  </main>;
}
