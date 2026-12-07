import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calculator,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Pencil,
  PenLine,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Checkbox, Field, Input, Segmented, Textarea } from '../components/ui/Fields.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as productApi from '../api/business.js';
import { inr } from '../utils/format.js';
import { productImage } from '../utils/productImage.js';

const EMPTY = { name: '', category: '', description: '', price: '', cost: '', isFeatured: false };

function productMargin(product) {
  if (product.cost == null || !product.price) return null;
  return Math.round(((product.price - product.cost) / product.price) * 100);
}

export default function Products() {
  const toast = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [view, setView] = useState('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setProducts(await productApi.listProducts());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      const cat = (product.category || '').trim();
      if (cat) map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ value: `cat:${name}`, label: name, count }));
  }, [products]);

  const tabs = useMemo(() => {
    const featuredCount = products.filter((p) => p.isFeatured).length;
    return [
      { value: 'all', label: 'All products', count: products.length },
      { value: 'featured', label: 'Featured', count: featuredCount },
      ...categories,
    ];
  }, [products, categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      if (tab === 'featured' && !product.isFeatured) return false;
      if (tab.startsWith('cat:') && (product.category || '').trim() !== tab.slice(4)) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        (product.category || '').toLowerCase().includes(q) ||
        (product.description || '').toLowerCase().includes(q)
      );
    });
  }, [products, tab, search]);

  const stats = useMemo(() => {
    const withMargin = products.map((p) => productMargin(p)).filter((m) => m != null);
    const avgMargin = withMargin.length ? Math.round(withMargin.reduce((a, b) => a + b, 0) / withMargin.length) : null;
    const avgPrice = products.length
      ? Math.round(products.reduce((a, p) => a + Number(p.price || 0), 0) / products.length)
      : 0;
    const featured = products.filter((p) => p.isFeatured).length;
    return { total: products.length, featured, avgMargin, avgPrice };
  }, [products]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      category: product.category || '',
      description: product.description || '',
      price: product.price,
      cost: product.cost ?? '',
      isFeatured: Boolean(product.isFeatured),
    });
    setModalOpen(true);
  };

  const toggleFeatured = async (product) => {
    try {
      const updated = await productApi.updateProduct(product.id, { isFeatured: !product.isFeatured });
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      toast.success(updated.isFeatured ? `${updated.name} marked as featured.` : `${updated.name} unfeatured.`);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        cost: form.cost === '' ? null : Number(form.cost),
      };
      if (editing) {
        await productApi.updateProduct(editing.id, payload);
        toast.success('Product updated.');
      } else {
        await productApi.createProduct(payload);
        toast.success('Product added.');
      }
      setModalOpen(false);
      await load();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productApi.deleteProduct(deleteTarget.id);
      toast.success('Product removed.');
      setDeleteTarget(null);
      await load();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Catalog"
        title="Products & margins"
        description="Manage prices and unit costs. Every AI caption, offer simulation, and poster pulls directly from this catalog."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> Add product
          </Button>
        }
      />

      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      )}

      {!loading && error && (
        <EmptyState
          icon="chart"
          title="Could not load products"
          description={error}
          action={<Button onClick={load}>Try again</Button>}
        />
      )}

      {!loading && !error && !products.length && (
        <EmptyState
          title="No products yet"
          description="Add three or more products with prices and costs so content, offers and posters have real numbers to work with."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> Add your first product
            </Button>
          }
        />
      )}

      {!loading && !error && products.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Catalog items</p>
              <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">{stats.total}</p>
              <p className="mt-1 text-small text-ink-3">
                {categories.length || 1} categor{categories.length === 1 ? 'y' : 'ies'}
              </p>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Featured</p>
              <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">{stats.featured}</p>
              <p className="mt-1 text-small text-ink-3">prioritized in AI briefs</p>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Average price</p>
              <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">
                {inr(stats.avgPrice)}
              </p>
              <p className="mt-1 text-small text-ink-3">across menu</p>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-micro uppercase tracking-[0.06em] text-ink-3">Average margin</p>
              <p className="tabular mt-1.5 font-display text-display-sm font-semibold text-ink">
                {stats.avgMargin != null ? `${stats.avgMargin}%` : '—'}
              </p>
              <p className="mt-1 text-small text-ink-3">
                {stats.avgMargin != null ? '10% minimum floor' : 'add cost to track'}
              </p>
            </Card>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs tabs={tabs} value={tab} onChange={setTab} className="flex-1" />
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products…"
                  aria-label="Search products"
                  className="h-9 pl-8 text-small"
                />
              </div>
              <Segmented
                ariaLabel="View mode"
                value={view}
                onChange={setView}
                options={[
                  { value: 'grid', label: 'Grid', icon: LayoutGrid },
                  { value: 'table', label: 'Table', icon: List },
                ]}
              />
            </div>
          </div>

          {!filtered.length ? (
            <EmptyState
              title="No matching products"
              description="Try clearing your search or switching category tabs."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setTab('all');
                    setSearch('');
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          ) : view === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => {
                const margin = productMargin(product);
                return (
                  <Card key={product.id} interactive className="flex flex-col justify-between">
                    <div>
                      <div className="relative -mx-4 -mt-4 mb-4 aspect-[16/10] overflow-hidden rounded-t-lg border-b border-line bg-surface-2 sm:-mx-5 sm:-mt-5">
                        {productImage(product) ? (
                          <img
                            src={productImage(product)}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 ease-calm hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-soft via-surface-2 to-surface">
                            <ImageIcon size={28} className="text-ink-3" aria-hidden="true" />
                          </div>
                        )}
                        {product.isFeatured && (
                          <span className="absolute left-3 top-3 rounded-pill bg-accent px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-ink shadow-s1">
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-3">
                            {product.category || 'Uncategorized'}
                          </p>
                          <h2 className="mt-0.5 truncate text-h2 font-semibold text-ink">{product.name}</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFeatured(product)}
                          aria-label={product.isFeatured ? `Unfeature ${product.name}` : `Feature ${product.name}`}
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border transition ${
                            product.isFeatured
                              ? 'border-accent/30 bg-accent-soft text-accent-text'
                              : 'border-line bg-surface-2 text-ink-3 hover:text-ink'
                          }`}
                          title={product.isFeatured ? 'Featured product' : 'Mark as featured'}
                        >
                          <Star size={13} fill={product.isFeatured ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <p className="mt-2 line-clamp-2 min-h-[38px] text-small text-ink-2">
                        {product.description || 'No description added yet.'}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-2 rounded-sm border border-line bg-surface-2/50 p-2.5">
                        <div>
                          <p className="font-mono text-[10px] uppercase text-ink-3">Price</p>
                          <p className="tabular mt-0.5 font-display text-body font-semibold text-ink">
                            {inr(product.price)}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] uppercase text-ink-3">Cost</p>
                          <p className="tabular mt-0.5 font-mono text-small text-ink-2">
                            {product.cost != null ? inr(product.cost) : '—'}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] uppercase text-ink-3">Margin</p>
                          <p
                            className={`tabular mt-0.5 font-mono text-small font-semibold ${margin == null ? 'text-ink-3' : margin < 20 ? 'text-warn' : 'text-good'}`}
                          >
                            {margin != null ? `${margin}%` : '—'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate('/content', { state: { prefill: { productIds: [product.id] } } })}
                          title="Write copy for this product"
                        >
                          <PenLine size={13} /> Copy
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/simulator?productId=${encodeURIComponent(product.id)}`)}
                          title="Simulate discount margin"
                        >
                          <Calculator size={13} /> Offer
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate('/poster', { state: { prefill: { productId: product.id } } })}
                          title="Design poster"
                        >
                          <ImageIcon size={13} /> Poster
                        </Button>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-3 transition hover:bg-surface-2 hover:text-ink"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Delete ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-3 transition hover:bg-bad-soft hover:text-bad"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="min-w-0 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-small">
                  <thead>
                    <tr className="border-b border-line bg-surface-2/60 font-mono text-micro uppercase text-ink-3">
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-3 py-3 font-medium">Category</th>
                      <th className="px-3 py-3 text-right font-medium">Price</th>
                      <th className="px-3 py-3 text-right font-medium">Cost</th>
                      <th className="px-3 py-3 text-right font-medium">Margin</th>
                      <th className="px-3 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filtered.map((product) => {
                      const margin = productMargin(product);
                      return (
                        <tr key={product.id} className="transition-colors hover:bg-surface-2/40">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md border border-line bg-surface-2">
                                {productImage(product) ? (
                                  <img
                                    src={productImage(product)}
                                    alt={product.name}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-soft to-surface-2">
                                    <ImageIcon size={16} className="text-ink-3" aria-hidden="true" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-ink">{product.name}</p>
                                {product.description && (
                                  <p className="line-clamp-1 max-w-xs text-micro text-ink-3">{product.description}</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-ink-2">{product.category || '—'}</td>
                          <td className="tabular px-3 py-3 text-right font-mono font-medium text-ink">
                            {inr(product.price)}
                          </td>
                          <td className="tabular px-3 py-3 text-right font-mono text-ink-2">
                            {product.cost != null ? inr(product.cost) : '—'}
                          </td>
                          <td className="tabular px-3 py-3 text-right font-mono font-medium">
                            <span className={margin == null ? 'text-ink-3' : margin < 20 ? 'text-warn' : 'text-good'}>
                              {margin != null ? `${margin}%` : '—'}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            {product.isFeatured ? (
                              <Badge dot tone="accent">
                                Featured
                              </Badge>
                            ) : (
                              <Badge tone="neutral">Standard</Badge>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <Link
                                to="/content"
                                state={{ prefill: { productIds: [product.id] } }}
                                className="inline-flex min-h-[32px] items-center rounded-sm px-2 text-micro font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
                              >
                                Copy
                              </Link>
                              <Link
                                to={`/simulator?productId=${encodeURIComponent(product.id)}`}
                                className="inline-flex min-h-[32px] items-center rounded-sm px-2 text-micro font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
                              >
                                Offer
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEdit(product)}
                                aria-label={`Edit ${product.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-3 hover:bg-surface-2 hover:text-ink"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(product)}
                                aria-label={`Delete ${product.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-3 hover:bg-bad-soft hover:text-bad"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit product' : 'Add a product'}
        subtitle="Cost is optional, but it unlocks profit-checked offers."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="product-form" loading={saving}>
              {editing ? 'Save changes' : 'Add product'}
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={save} className="space-y-4">
          <Field label="Product name">
            {(id) => (
              <Input
                id={id}
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            )}
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              {(id) => (
                <Input
                  id={id}
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  placeholder="Drinks"
                />
              )}
            </Field>
            <Field label="Price (₹)">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.price}
                  onChange={(event) => setForm({ ...form, price: event.target.value })}
                />
              )}
            </Field>
          </div>
          <Field label="Cost (₹)" helper="Leave blank if you do not track unit cost.">
            {(id) => (
              <Input
                id={id}
                type="number"
                min="0"
                step="1"
                value={form.cost}
                onChange={(event) => setForm({ ...form, cost: event.target.value })}
              />
            )}
          </Field>
          <Field label="Description">
            {(id) => (
              <Textarea
                id={id}
                rows={3}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Grilled sandwich with spiced paneer and mint chutney."
              />
            )}
          </Field>
          <Checkbox
            label="Feature this product"
            description="Featured products are prioritized in AI suggestions and dashboard shortcuts."
            checked={form.isFeatured}
            onChange={(checked) => setForm({ ...form, isFeatured: checked })}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete product?"
        subtitle={
          deleteTarget
            ? `${deleteTarget.name} will be removed from future suggestions. Existing campaigns stay intact.`
            : ''
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmDelete} loading={deleting}>
              <Trash2 size={15} /> Delete
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-2">This cannot be undone.</p>
      </Modal>
    </div>
  );
}
