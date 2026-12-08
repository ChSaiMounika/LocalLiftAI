import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Package, Loader2, Upload } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { supabase } from '@/lib/supabase';
import { fetchCatalog, getOrCreateBusiness } from '@/lib/data';
import { Alert, Field, Modal, Spinner } from '@/components/ui';
import type { Route } from '@/App';
import type { Business, CatalogItem, ItemType } from '@/lib/types';

interface Draft {
  id?: string;
  name: string;
  description: string;
  price: string;
  category: string;
  item_type: ItemType;
  images: string[];
  is_available: boolean;
}

const emptyDraft: Draft = {
  name: '',
  description: '',
  price: '',
  category: '',
  item_type: 'product',
  images: [],
  is_available: true,
};

export function Catalogue({ navigate }: { navigate: (r: Route) => void }) {
  const { profile, t } = useApp();
  const [business, setBusiness] = useState<Business | null>(null);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saveBusy, setSaveBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [filter, setFilter] = useState<'all' | ItemType>('all');

  useEffect(() => {
    (async () => {
      if (!profile?.user_id) {
        setLoading(false);
        return;
      }
      try {
        const b = await getOrCreateBusiness(profile, profile.user_id);
        setBusiness(b);
        setItems(await fetchCatalog(b.id));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load catalogue.');
      } finally {
        setLoading(false);
      }
    })();
  }, [profile?.user_id, profile?.full_name, profile]);

  if (loading) return <Spinner label={t('common.loading')} />;

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-navy-900">Sign in to manage your catalogue</h1>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => navigate({ name: 'login' })} className="btn-primary">Sign in</button>
          <button onClick={() => navigate({ name: 'register' })} className="btn-secondary">Create account</button>
        </div>
      </div>
    );
  }

  if (!business) return <Spinner label={t('common.loading')} />;

  const visible = filter === 'all' ? items : items.filter((i) => i.item_type === filter);

  async function save() {
    if (!business || !profile?.user_id) return;
    if (!draft.name.trim()) {
      setError('Item name is required.');
      return;
    }
    setSaveBusy(true);
    setError('');
    try {
      const payload = {
        business_id: business.id,
        user_id: profile.user_id,
        name: draft.name.trim(),
        description: draft.description,
        price: draft.price,
        category: draft.category,
        item_type: draft.item_type,
        images: draft.images,
        is_available: draft.is_available,
      };
      const res = draft.id
        ? await supabase.from('catalog_items').update(payload).eq('id', draft.id).select().single()
        : await supabase.from('catalog_items').insert(payload).select().single();
      if (res.error) throw res.error;
      setItems(await fetchCatalog(business.id));
      setModalOpen(false);
      setDraft(emptyDraft);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed.');
    } finally {
      setSaveBusy(false);
    }
  }

  async function remove(id: string) {
    if (!business) return;
    const { error: err } = await supabase.from('catalog_items').delete().eq('id', id);
    if (err) {
      setError(err.message);
      return;
    }
    setItems(await fetchCatalog(business.id));
  }

  async function uploadImage(file: File) {
    if (!profile?.user_id) return;
    setUploadBusy(true);
    setError('');
    try {
      const ext = file.name.split('.').pop() ?? 'jpg';
      const path = `${profile.user_id}/item-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('catalog-images')
        .upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) throw upErr;
      const { data: { publicUrl } } = supabase.storage.from('catalog-images').getPublicUrl(path);
      setDraft((d) => ({ ...d, images: [...d.images, publicUrl] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Image upload failed.');
    } finally {
      setUploadBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl animate-fade-up px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900">Catalogue</h1>
          <p className="mt-1 text-navy-500">{business.name}</p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-navy-200 p-0.5">
            {(['all', 'product', 'service'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1 text-xs font-bold capitalize transition-colors ${
                  filter === f ? 'bg-teal-600 text-white' : 'text-navy-500 hover:text-navy-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setDraft(emptyDraft);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> Add item
          </button>
        </div>
      </div>

      {error ? <div className="mt-4"><Alert kind="error" message={error} /></div> : null}

      {visible.length === 0 ? (
        <div className="card mt-8 flex flex-col items-center py-16 text-center">
          <Package className="h-10 w-10 text-navy-200" />
          <p className="mt-4 font-semibold text-navy-700">No items yet</p>
          <p className="mt-1 text-sm text-navy-400">Add your first product or service to show customers.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => (
            <div key={item.id} className="card group overflow-hidden">
              <div className="flex h-36 items-center justify-center bg-gradient-to-br from-teal-50 to-leaf-50">
                {item.images[0] ? (
                  <img src={item.images[0]} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <Package className="h-9 w-9 text-teal-300" />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-navy-900">{item.name}</h3>
                  <span className={`badge ${item.item_type === 'service' ? 'bg-sky-50 text-sky-700' : 'bg-teal-50 text-teal-700'}`}>
                    {item.item_type}
                  </span>
                </div>
                {item.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-navy-500">{item.description}</p>
                ) : null}
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-display font-extrabold text-teal-700">{item.price || '—'}</span>
                  <span className={`text-xs font-semibold ${item.is_available ? 'text-leaf-600' : 'text-red-500'}`}>
                    {item.is_available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div className="mt-3 flex gap-2 border-t border-navy-50 pt-3">
                  <button
                    onClick={() => {
                      setDraft({
                        id: item.id,
                        name: item.name,
                        description: item.description,
                        price: item.price,
                        category: item.category,
                        item_type: item.item_type,
                        images: item.images,
                        is_available: item.is_available,
                      });
                      setModalOpen(true);
                    }}
                    className="btn-ghost flex-1 justify-center"
                  >
                    <Pencil className="h-3.5 w-3.5" /> {t('common.edit')}
                  </button>
                  <button onClick={() => remove(item.id)} className="btn-ghost text-red-500 hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={draft.id ? 'Edit item' : 'Add item'} wide>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} required />
            <Field label="Price (e.g. ₹40 / plate)" value={draft.price} onChange={(v) => setDraft((d) => ({ ...d, price: v }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Type</label>
              <select
                className="input-field"
                value={draft.item_type}
                onChange={(e) => setDraft((d) => ({ ...d, item_type: e.target.value as ItemType }))}
              >
                <option value="product">Product</option>
                <option value="service">Service</option>
              </select>
            </div>
            <Field label="Category" value={draft.category} onChange={(v) => setDraft((d) => ({ ...d, category: v }))} placeholder="Snacks, Repairs…" />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              className="input-field"
              dir="auto"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
            />
          </div>
          <div>
            <span className="label-text">Photos</span>
            <div className="flex flex-wrap items-center gap-3">
              {draft.images.map((img) => (
                <div key={img} className="relative">
                  <img src={img} alt="item" className="h-16 w-16 rounded-xl object-cover" />
                  <button
                    onClick={() => setDraft((d) => ({ ...d, images: d.images.filter((i) => i !== img) }))}
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white"
                    aria-label="Remove image"
                  >
                    ×
                  </button>
                </div>
              ))}
              <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-navy-200 text-navy-300 hover:border-teal-400 hover:text-teal-500">
                {uploadBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); }} />
              </label>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-navy-700">
            <input
              type="checkbox"
              checked={draft.is_available}
              onChange={(e) => setDraft((d) => ({ ...d, is_available: e.target.checked }))}
              className="h-4 w-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500"
            />
            Available to customers
          </label>
          <div className="flex justify-end gap-2 border-t border-navy-100 pt-4">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">{t('common.cancel')}</button>
            <button onClick={save} disabled={saveBusy} className="btn-primary">
              {saveBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {t('common.save')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
