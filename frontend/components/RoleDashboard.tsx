'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001';

type Role = 'SELLER' | 'ADMIN';
type User = { id: string; name: string; email: string; role: 'CUSTOMER' | Role };
type Product = { id: string; title: string; description: string; category: string; price: number; stock: number; sellerId: string; active: boolean };
type Order = { id: string; customerId: string; status: string; total: number; createdAt: string; items: { title: string; quantity: number }[] };
type Movement = { id: string; productId: string; delta: number; reason: string; reference: string };

const money = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function RoleDashboard({ role }: { role: Role }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'Home', price: '999', stock: '10' });

  const signOut = () => {
    localStorage.removeItem('marketsphere_token');
    localStorage.removeItem('marketsphere_user');
    window.location.href = '/login';
  };

  const request = useCallback(async (path: string, authToken: string, init: RequestInit = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...init,
      headers: { ...(init.headers || {}), Authorization: `Bearer ${authToken}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }, []);

  const refresh = useCallback(async (authToken: string, currentUser: User) => {
    const [productData, summaryData, movementData] = await Promise.all([
      request('/api/products', authToken),
      request(role === 'ADMIN' ? '/api/admin/summary' : '/api/seller/summary', authToken),
      request('/api/inventory/movements', authToken)
    ]);
    const allProducts: Product[] = productData.items || [];
    setProducts(role === 'SELLER' ? allProducts.filter(p => p.sellerId === currentUser.id) : allProducts);
    setSummary(summaryData);
    setMovements(movementData || []);
    if (role === 'ADMIN') setOrders(await request('/api/orders', authToken));
  }, [request, role]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const savedToken = localStorage.getItem('marketsphere_token') || '';
        if (!savedToken) throw new Error('Please sign in to access this workspace.');
        const verified = await request('/api/me', savedToken) as User;
        if (verified.role !== role) {
          window.location.replace(verified.role === 'CUSTOMER' ? '/' : verified.role === 'SELLER' ? '/dashboard/seller' : '/dashboard/admin');
          return;
        }
        if (!alive) return;
        setToken(savedToken);
        setUser(verified);
        await refresh(savedToken, verified);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : 'Could not load workspace.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [request, refresh, role]);

  const lowStock = useMemo(() => products.filter(p => p.stock < 5), [products]);

  const addProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || !user) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await request('/api/products', token, { method: 'POST', body: JSON.stringify({
        title: form.title, description: form.description, category: form.category,
        price: Number(form.price), stock: Number(form.stock)
      }) });
      setForm({ title: '', description: '', category: 'Home', price: '999', stock: '10' });
      setShowAdd(false);
      await refresh(token, user);
      setMessage('Product added to the catalogue.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not add product.'); }
    finally { setBusy(false); }
  };

  const updateStock = async (product: Product, nextStock: string) => {
    const value = Number(nextStock);
    if (!Number.isInteger(value) || value < 0) { setError('Stock must be a whole number greater than or equal to zero.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      await request(`/api/products/${product.id}/stock`, token, { method: 'PATCH', body: JSON.stringify({ stock: value }) });
      if (user) await refresh(token, user);
      setMessage(`Stock updated for ${product.title}.`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not update stock.'); }
    finally { setBusy(false); }
  };

  const title = role === 'SELLER' ? 'Seller workspace' : 'Marketplace administration';
  const subtitle = role === 'SELLER'
    ? 'Manage your catalogue, stock levels and inventory activity.'
    : 'Monitor marketplace performance, orders, catalogue health and inventory activity.';

  if (loading) return <main className="app"><div className="panel">Loading your secure workspace…</div></main>;
  if (!user || error && !token) return <main className="app"><div className="panel role-error"><h1>Workspace unavailable</h1><p>{error || 'Please sign in again.'}</p><Link className="btn primary" href="/login">Go to sign in</Link></div></main>;

  return <main className="app role-app">
    <header className="top">
      <Link href="/" className="brand" style={{ textDecoration: 'none', color: 'inherit' }}>market<span>sphere</span>.</Link>
      <div className="topright"><span className="pill">{role === 'SELLER' ? 'Seller portal' : 'Admin console'}</span><span className="pill">{user.name}</span><Link className="btn" href="/">View storefront</Link><button className="btn" onClick={signOut}>Sign out</button></div>
    </header>

    <section className="role-heading">
      <div><div className="eyebrow">{role === 'SELLER' ? 'SELLER OPERATIONS' : 'PLATFORM OPERATIONS'}</div><h1>{title}</h1><p>{subtitle}</p></div>
      <div className="role-avatar">{role === 'SELLER' ? 'S' : 'A'}</div>
    </section>

    {(error || message) && <div className={error ? 'role-alert error' : 'role-alert success'}>{error || message}<button onClick={() => { setError(''); setMessage(''); }}>×</button></div>}

    {role === 'SELLER' ? <>
      <section className="role-stats">
        <div className="role-stat"><span>My products</span><b>{summary.products ?? products.length}</b><small>Active catalogue items</small></div>
        <div className="role-stat"><span>Units in stock</span><b>{summary.unitsInStock ?? products.reduce((n, p) => n + p.stock, 0)}</b><small>Across your products</small></div>
        <div className="role-stat"><span>Low-stock items</span><b>{summary.lowStock ?? lowStock.length}</b><small>Fewer than 5 units</small></div>
        <div className="role-stat"><span>Inventory events</span><b>{movements.length}</b><small>Recorded stock changes</small></div>
      </section>
      <section className="role-panel">
        <div className="role-panel-head"><div><h2>Your product catalogue</h2><p>Only products owned by your seller account are shown here.</p></div><button className="btn primary" onClick={() => setShowAdd(v => !v)}>{showAdd ? 'Close form' : '+ Add product'}</button></div>
        {showAdd && <form className="product-form" onSubmit={addProduct}>
          <label>Product name<input required minLength={2} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
          <label>Description<input required minLength={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
          <label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Home</option><option>Accessories</option><option>Electronics</option><option>Beauty</option></select></label>
          <label>Price (₹)<input required type="number" min="1" step="1" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>
          <label>Opening stock<input required type="number" min="0" step="1" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></label>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        </form>}
        <div className="table-wrap"><table className="role-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Available stock</th><th>Update stock</th></tr></thead><tbody>
          {products.map(p => <tr key={p.id}><td><b>{p.title}</b><small>{p.description}</small></td><td>{p.category}</td><td>{money(p.price)}</td><td><span className={p.stock < 5 ? 'stock-badge low' : 'stock-badge'}>{p.stock} units</span></td><td><form className="stock-edit" onSubmit={e => { e.preventDefault(); const input = (e.currentTarget.elements.namedItem('stock') as HTMLInputElement); updateStock(p, input.value); }}><input aria-label={`New stock for ${p.title}`} name="stock" type="number" min="0" defaultValue={p.stock} /><button className="btn" disabled={busy}>Save</button></form></td></tr>)}
          {!products.length && <tr><td colSpan={5}>No products are assigned to this seller yet.</td></tr>}
        </tbody></table></div>
      </section>
      <section className="role-panel"><div className="role-panel-head"><div><h2>Recent inventory activity</h2><p>Stock adjustments and order reservations for your products.</p></div></div><MovementTable movements={movements} products={products} /></section>
      <div className="role-note">Seller access is limited by the API to products owned by this seller account. Order management and payout features are not exposed by the current backend.</div>
    </> : <>
      <section className="role-stats">
        <div className="role-stat"><span>Total products</span><b>{summary.products ?? products.length}</b><small>Marketplace catalogue</small></div>
        <div className="role-stat"><span>Total orders</span><b>{summary.orders ?? orders.length}</b><small>All customer orders</small></div>
        <div className="role-stat"><span>Recognised revenue</span><b>{money(summary.revenue ?? 0)}</b><small>Paid orders only</small></div>
        <div className="role-stat"><span>Low-stock products</span><b>{summary.lowStock ?? lowStock.length}</b><small>Fewer than 5 units</small></div>
      </section>
      <section className="role-panel"><div className="role-panel-head"><div><h2>Marketplace order activity</h2><p>All orders visible to the administrator account.</p></div><span className="status">{orders.length} orders</span></div>
        <div className="table-wrap"><table className="role-table"><thead><tr><th>Order</th><th>Customer ID</th><th>Items</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead><tbody>
          {orders.slice(0, 12).map(o => <tr key={o.id}><td><b>#{o.id.slice(0, 8)}</b></td><td>{o.customerId}</td><td>{o.items.map(i => `${i.title} × ${i.quantity}`).join(', ')}</td><td>{money(o.total)}</td><td><span className="stock-badge">{o.status}</span></td><td>{new Date(o.createdAt).toLocaleString()}</td></tr>)}
          {!orders.length && <tr><td colSpan={6}>No customer orders have been placed yet.</td></tr>}
        </tbody></table></div>
      </section>
      <section className="role-panel"><div className="role-panel-head"><div><h2>Marketplace catalogue</h2><p>Platform-wide inventory visibility and stock correction.</p></div></div>
        <div className="table-wrap"><table className="role-table"><thead><tr><th>Product</th><th>Seller ID</th><th>Category</th><th>Price</th><th>Stock</th><th>Adjust stock</th></tr></thead><tbody>
          {products.map(p => <tr key={p.id}><td><b>{p.title}</b><small>{p.description}</small></td><td>{p.sellerId}</td><td>{p.category}</td><td>{money(p.price)}</td><td><span className={p.stock < 5 ? 'stock-badge low' : 'stock-badge'}>{p.stock}</span></td><td><form className="stock-edit" onSubmit={e => { e.preventDefault(); const input = (e.currentTarget.elements.namedItem('stock') as HTMLInputElement); updateStock(p, input.value); }}><input aria-label={`New stock for ${p.title}`} name="stock" type="number" min="0" defaultValue={p.stock} /><button className="btn" disabled={busy}>Save</button></form></td></tr>)}
        </tbody></table></div>
      </section>
      <section className="role-panel"><div className="role-panel-head"><div><h2>Audit of inventory changes</h2><p>Recorded inventory movements across the marketplace.</p></div><span className="status">{movements.length} events</span></div><MovementTable movements={movements} products={products} /></section>
      <div className="role-note">Administrator view includes marketplace-wide metrics, orders, products and inventory activity. User administration, refunds and payment reconciliation are not currently implemented in the API.</div>
    </>}

    <footer className="footer"><span>© 2026 MarketSphere · {role === 'SELLER' ? 'Seller workspace' : 'Administration console'}</span><span>Demo environment · Synthetic data only</span></footer>
  </main>;
}

function MovementTable({ movements, products }: { movements: Movement[]; products: Product[] }) {
  const name = (id: string) => products.find(p => p.id === id)?.title || id;
  return <div className="table-wrap"><table className="role-table"><thead><tr><th>Product</th><th>Change</th><th>Reason</th><th>Reference</th></tr></thead><tbody>
    {movements.slice().reverse().slice(0, 10).map(m => <tr key={m.id}><td>{name(m.productId)}</td><td className={m.delta < 0 ? 'delta negative' : 'delta'}>{m.delta > 0 ? '+' : ''}{m.delta}</td><td>{m.reason.replaceAll('_', ' ')}</td><td>{m.reference || '—'}</td></tr>)}
    {!movements.length && <tr><td colSpan={4}>No inventory activity recorded yet.</td></tr>}
  </tbody></table></div>;
}
