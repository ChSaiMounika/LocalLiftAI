import { useEffect, useMemo, useState } from 'react';
import {
  Phone,
  MessageCircle,
  Share2,
  Link2,
  MapPin,
  Clock,
  Download,
  Store,
  Wrench,
  QrCode,
  FileDown,
  Loader2,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { supabase } from '@/lib/supabase';
import { logEvent, profileUrl } from '@/lib/data';
import { drawQrToCanvas } from '@/lib/qr';
import { downloadBytes, PdfBuilder } from '@/lib/pdf';
import { Alert, Badge, Spinner } from '@/components/ui';
import type { Business, CatalogItem, EventType } from '@/lib/types';

const PAGE_W = 595.28; // A4 points, matches PDF builder
const PAGE_H = 841.89; // A4 points, matches PDF builder

function PublicProfileInner({ id, viaQr = false }: { id: string; viaQr?: boolean }) {
  const { t, profile } = useApp();
  const [business, setBusiness] = useState<Business | null>(null);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        // Public profiles are addressable by id or slug.
        let row: Business | null = null;
        const byId = await supabase.from('businesses').select('*').eq('id', id).maybeSingle();
        row = (byId.data as Business) ?? null;
        if (!row) {
          const bySlug = await supabase.from('businesses').select('*').eq('name', id).maybeSingle();
          row = (bySlug.data as Business) ?? null;
        }
        if (!row || (!row.is_published && !row.is_demo)) {
          setNotFound(true);
          return;
        }
        setBusiness(row);
        const cat = await supabase
          .from('catalog_items')
          .select('*')
          .eq('business_id', row.id)
          .order('sort_order');
        setItems((cat.data as CatalogItem[]) ?? []);
        logEvent(row.id, 'profile_view', row.is_demo);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load profile.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const url = useMemo(() => (business ? profileUrl(business.id) : ''), [business]);

  async function track(type: EventType) {
    if (!business) return;
    await logEvent(business.id, type, business.is_demo);
  }

  async function openWhatsApp() {
    if (!business) return;
    await track('whatsapp_click');
    const text = encodeURIComponent(`Hello ${business.name}, I found your profile on LocalLift AI.`);
    window.open(`https://wa.me/${business.whatsapp.replace(/\D/g, '')}?text=${text}`, '_blank', 'noopener');
  }

  async function share() {
    if (!business) return;
    await track('share_click');
    if (navigator.share) {
      try {
        await navigator.share({ title: business.name, text: `View ${business.name}`, url });
      } catch {
        /* user cancelled */
      }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    }
  }

  async function downloadPdf() {
    if (!business) return;
    setPdfBusy(true);
    setError('');
    try {
      await track('pdf_download');
      const pdf = new PdfBuilder();
      const page = pdf.addPage();
      const TEAL: [number, number, number] = [0.12, 0.5, 0.51];
      const NAVY: [number, number, number] = [0.11, 0.16, 0.25];

      // Header band
      page.rects.push({ x: 0, y: PAGE_H - 120, w: PAGE_W, h: 120, fill: TEAL });
      page.lines.push({ text: business.name, x: 48, y: PAGE_H - 70, size: 24, bold: true, color: [1, 1, 1] });
      page.lines.push({ text: `${business.category || ''}${business.city ? ' · ' + business.city : ''}  |  LocalLift AI`, x: 48, y: PAGE_H - 92, size: 11, color: [0.85, 0.97, 0.97] });

      let y = PAGE_H - 160;
      const addSection = (title: string, body: string) => {
        if (!body) return;
        page.lines.push({ text: title.toUpperCase(), x: 48, y, size: 10, bold: true, color: TEAL });
        y -= 16;
        for (const line of pdf.wrapText(body, 10.5, PAGE_W - 96)) {
          page.lines.push({ text: line, x: 48, y, size: 10.5, color: NAVY });
          y -= 15;
        }
        y -= 10;
      };

      addSection('About', business.description_en || business.description_te);
      addSection('Products', business.products_text);
      addSection('Services', business.services_text);
      addSection('Prices', business.prices_text);
      addSection('Hours', business.opening_hours);
      addSection(
        'Contact',
        [business.phone && `Phone: ${business.phone}`, business.whatsapp && `WhatsApp: ${business.whatsapp}`, business.address && `Address: ${business.address}`, business.city, business.pincode]
          .filter(Boolean)
          .join('  |  ')
      );

      // Catalogue summary
      if (items.length) {
        page.lines.push({ text: 'CATALOGUE', x: 48, y, size: 10, bold: true, color: TEAL });
        y -= 16;
        for (const it of items.slice(0, 12)) {
          page.lines.push({ text: `• ${it.name}${it.price ? ' — ' + it.price : ''}${it.is_available ? '' : ' (unavailable)'}`, x: 54, y, size: 10, color: NAVY });
          y -= 14;
        }
        y -= 8;
      }

      // QR (raw RGB embed)
      const qrCanvas = document.createElement('canvas');
      await drawQrToCanvas(qrCanvas, url, { width: 280, margin: 2 });
      const ctx = qrCanvas.getContext('2d')!;
      const { width, height } = qrCanvas;
      const rgba = ctx.getImageData(0, 0, width, height).data;
      const rgb = new Uint8Array(width * height * 3);
      for (let i = 0; i < width * height; i++) {
        rgb[i * 3] = rgba[i * 4];
        rgb[i * 3 + 1] = rgba[i * 4 + 1];
        rgb[i * 3 + 2] = rgba[i * 4 + 2];
      }
      page.images.push({ kind: 'rgb', rgb, pixelWidth: width, pixelHeight: height, x: 448, y: 96, w: 100, h: 100 });
      page.lines.push({ text: 'Scan to view online', x: 458, y: 82, size: 8, color: NAVY });
      page.lines.push({ text: url, x: 48, y: 60, size: 8, color: [0.45, 0.5, 0.55] });
      page.lines.push({ text: 'Powered by LocalLift AI', x: 48, y: 44, size: 9, bold: true, color: TEAL });

      downloadBytes(pdf.build(), `${business.name.replace(/\s+/g, '-').toLowerCase()}-profile.pdf`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF generation failed.');
    } finally {
      setPdfBusy(false);
    }
  }

  if (loading) return <Spinner label={t('common.loading')} />;

  if (notFound || !business) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-navy-900">Profile not available</h1>
        <p className="mt-3 text-navy-500">This business profile does not exist or is not published yet.</p>
      </div>
    );
  }

  const waShare = `https://wa.me/?text=${encodeURIComponent(`Check out ${business.name} on LocalLift AI: ${url}`)}`;

  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 py-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(50% 80% at 80% 0%, rgba(39,158,159,0.5) 0%, rgba(17,26,42,0) 70%)' }}
        />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 text-center sm:px-6 sm:flex-row sm:text-left">
          {business.photo_url ? (
            <img src={business.photo_url} alt={business.name} className="h-24 w-24 rounded-3xl object-cover ring-4 ring-white/20" />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-teal-600 text-white ring-4 ring-white/20">
              {business.category === 'Tailoring' ? <Wrench className="h-10 w-10" /> : <Store className="h-10 w-10" />}
            </div>
          )}
          <div className="flex-1">
            {business.is_demo ? (
              <span className="badge bg-amber-400/20 text-amber-200 ring-1 ring-amber-300/40">Demonstration profile</span>
            ) : null}
            <h1 className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">{business.name}</h1>
            <p className="mt-1 text-navy-200">{business.category}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Contact buttons */}
        <div className="card -mt-6 grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
          <a
            href={`tel:${business.phone}`}
            onClick={() => track('call_click')}
            className="btn-primary flex-col gap-1 py-3"
            aria-label={`Call ${business.name}`}
          >
            <Phone className="h-5 w-5" /> Call
          </a>
          <button onClick={openWhatsApp} className="btn-primary flex-col gap-1 bg-leaf-600 py-3 hover:bg-leaf-700">
            <MessageCircle className="h-5 w-5" /> WhatsApp
          </button>
          <button onClick={share} className="btn-secondary flex-col gap-1 py-3">
            <Share2 className="h-5 w-5" /> Share
          </button>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            }}
            className="btn-secondary flex-col gap-1 py-3"
          >
            <Link2 className="h-5 w-5" /> {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>

        {error ? <div className="mt-4"><Alert kind="error" message={error} /></div> : null}

        {/* Description */}
        <div className="card mt-6 p-6">
          <h2 className="text-lg font-bold text-navy-900">About</h2>
          <p className="mt-2 leading-[150%] text-navy-600" dir="auto">
            {business.description_en || business.description_te || 'No description yet.'}
          </p>
          {business.description_en && business.description_te ? (
            <>
              <h3 className="mt-4 text-sm font-bold text-teal-700" lang="te">తెలుగు</h3>
              <p className="mt-1 leading-[150%] text-navy-600" dir="auto" lang="te">{business.description_te}</p>
            </>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-navy-500">
            {business.address || business.city ? (
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-teal-600" /> {[business.address, business.city, business.pincode].filter(Boolean).join(', ')}</span>
            ) : null}
            {business.opening_hours ? (
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-teal-600" /> {business.opening_hours}</span>
            ) : null}
          </div>
        </div>

        {/* Catalogue */}
        {items.length > 0 ? (
          <div className="mt-6">
            <h2 className="text-lg font-bold text-navy-900">Catalogue</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div key={item.id} className="card overflow-hidden">
                  <div className="flex h-32 items-center justify-center bg-gradient-to-br from-teal-50 to-leaf-50">
                    {item.images[0] ? (
                      <img src={item.images[0]} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <Store className="h-8 w-8 text-teal-300" />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-navy-900">{item.name}</h3>
                      {item.price ? <span className="font-display font-extrabold text-teal-700">{item.price}</span> : null}
                    </div>
                    {item.description ? <p className="mt-1 text-sm text-navy-500" dir="auto">{item.description}</p> : null}
                    {!item.is_available ? <span className="badge mt-2 bg-red-50 text-red-600">Unavailable</span> : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Highlights */}
        {business.highlights.length > 0 ? (
          <div className="card mt-6 p-6">
            <h2 className="text-lg font-bold text-navy-900">Highlights</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {business.highlights.map((h, i) => (
                <Badge key={i} tone="teal">{h}</Badge>
              ))}
            </div>
          </div>
        ) : null}

        {/* QR + PDF */}
        <div className="card mt-6 mb-10 flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <canvas
              aria-label="QR code to this profile"
              ref={(el) => {
                if (el && url) drawQrToCanvas(el, url, { scale: 4, quiet: 2 });
              }}
              className="rounded-xl"
            />
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                <QrCode className="h-5 w-5 text-teal-600" /> Share this profile
              </h2>
              <p className="mt-1 max-w-xs text-sm text-navy-400">Scan the code or download the business PDF.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <a
              href={waShare}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('share_click')}
              className="btn-secondary"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp share
            </a>
            <button onClick={downloadPdf} disabled={pdfBusy} className="btn-primary">
              {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PublicProfile({ id }: { id: string }) {
  return <PublicProfileInner id={id} key={id} />;
}
