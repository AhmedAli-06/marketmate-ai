import { QRCodeCanvas } from 'qrcode.react';
import clsx from 'clsx';

function readableInk(hex) {
  const clean = String(hex || '#FF5A1F').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return r * 0.299 + g * 0.587 + b * 0.114 > 160 ? '#14130F' : '#FFFFFF';
}

function BrandMark({ business, ink, compact = false }) {
  return (
    <div className="flex items-center gap-2">
      {business.logoUrl ? (
        <img
          src={business.logoUrl}
          alt=""
          className={clsx('rounded-full object-cover', compact ? 'h-7 w-7' : 'h-8 w-8')}
        />
      ) : (
        <span
          className={clsx(
            'flex items-center justify-center rounded-full font-bold',
            compact ? 'h-7 w-7 text-[11px]' : 'h-8 w-8 text-[12px]'
          )}
          style={{ backgroundColor: ink, color: ink === '#FFFFFF' ? business.brandColor || '#FF5A1F' : '#FFFFFF' }}
        >
          {business.name?.slice(0, 1) || 'M'}
        </span>
      )}
      <span className={clsx('truncate font-semibold', compact ? 'text-[12px]' : 'text-[13px]')} style={{ color: ink }}>
        {business.name}
      </span>
    </div>
  );
}

function QrBlock({ value, size = 54 }) {
  return (
    <div className="rounded-[10px] bg-white p-1.5 shadow-sm" aria-label="QR code to chat on WhatsApp">
      <QRCodeCanvas value={value || 'https://wa.me'} size={size} bgColor="#FFFFFF" fgColor="#14130F" level="M" />
    </div>
  );
}

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price || 0);

export function PosterSignal({ business, product, offer, cta, qrValue, ink }) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-7"
      style={{ backgroundColor: business.brandColor, color: ink }}
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-15"
        style={{ backgroundColor: ink }}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <BrandMark business={business} ink={ink} />
        <span
          className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
          style={{ backgroundColor: ink, color: business.brandColor }}
        >
          Today
        </span>
      </div>

      <div className="relative min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-75">
          {business.city || 'Your neighbourhood'}
        </p>
        <h2 className="mt-1 line-clamp-3 font-display text-[36px] font-bold leading-[1.02] tracking-tight">
          {product.name}
        </h2>
        {offer && <p className="mt-2 line-clamp-2 text-[14px] font-medium opacity-90">{offer}</p>}
        <div className="mt-4 flex items-end gap-3">
          <p className="font-display text-[30px] font-bold leading-none">{formatPrice(product.price)}</p>
          <p className="mb-1 text-[11px] font-medium opacity-75">fresh &amp; ready</p>
        </div>
      </div>

      <div
        className="relative flex items-end justify-between gap-3 border-t pt-3"
        style={{ borderColor: ink === '#FFFFFF' ? 'rgba(255,255,255,0.22)' : 'rgba(20,19,15,0.16)' }}
      >
        <div className="min-w-0">
          <p className="line-clamp-2 text-[13px] font-semibold">{cta}</p>
          <p className="mt-0.5 text-[10px] uppercase tracking-wider opacity-75">Scan to order</p>
        </div>
        <QrBlock value={qrValue} />
      </div>
    </div>
  );
}

export function PosterStory({ business, product, offer, cta, qrValue, ink }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#FAF8F4] text-[#14130F]">
      <div
        className="relative flex flex-1 flex-col justify-between overflow-hidden p-6"
        style={{ backgroundColor: business.brandColor, color: ink }}
      >
        <div
          className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full opacity-15"
          style={{ backgroundColor: ink }}
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between">
          <BrandMark business={business} ink={ink} compact />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-80">Fresh today</span>
        </div>
        <div className="relative">
          <h2 className="line-clamp-4 font-display text-[32px] font-bold leading-[1.05] tracking-tight">
            {product.name}
          </h2>
          <p className="mt-2 line-clamp-2 text-[13px] opacity-90">{product.description || offer}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3 bg-[#FFFFFF] p-5">
        {offer && (
          <p className="rounded-[10px] bg-[#FFE9DF] px-3 py-2 text-center text-[13px] font-semibold text-[#C23604]">
            {offer}
          </p>
        )}
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#8F8B82]">Now</p>
            <p className="font-display text-[28px] font-bold leading-none text-[#14130F]">
              {formatPrice(product.price)}
            </p>
          </div>
          <QrBlock value={qrValue} size={58} />
        </div>
        <p className="text-center text-[12px] font-medium text-[#5B5850]">{cta}</p>
      </div>
    </div>
  );
}

export function PosterPortrait({ business, product, offer, cta, qrValue, ink }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#FAF8F4] p-3 text-[#14130F]">
      <div
        className="flex flex-1 flex-col justify-between overflow-hidden rounded-[14px] border-[6px] bg-[#FFFFFF] p-6"
        style={{ borderColor: business.brandColor }}
      >
        <div className="flex items-start justify-between gap-3">
          <BrandMark business={business} ink="#14130F" />
          <span
            className="rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider"
            style={{ backgroundColor: business.brandColor, color: ink }}
          >
            Special
          </span>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C23604]">
            {business.type || 'Local favourite'}
          </p>
          <h2 className="mt-1 line-clamp-3 font-display text-[32px] font-bold leading-[1.04] tracking-tight text-[#14130F]">
            {product.name}
          </h2>
          {offer && <p className="mt-2 line-clamp-2 text-[13px] font-medium text-[#5B5850]">{offer}</p>}
          <p className="mt-3 font-display text-[26px] font-bold text-[#14130F]">{formatPrice(product.price)}</p>
        </div>
        <div className="flex items-end justify-between gap-3 border-t border-[#E7E3DA] pt-3">
          <p className="line-clamp-2 text-[12px] font-semibold text-[#14130F]">{cta}</p>
          <QrBlock value={qrValue} size={50} />
        </div>
      </div>
    </div>
  );
}

export function PosterStatus({ business, product, offer, cta, qrValue, ink }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#14130F] p-6 text-[#FAF8F4]">
      <div
        className="absolute inset-x-0 top-0 h-[62%]"
        style={{ backgroundColor: business.brandColor }}
        aria-hidden="true"
      />
      <div className="relative">
        <BrandMark business={business} ink={ink} compact />
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: ink, opacity: 0.8 }}>
          {business.city || 'Near you'}
        </p>
        <h2
          className="mt-1 line-clamp-3 font-display text-[32px] font-bold leading-[1.04] tracking-tight"
          style={{ color: ink }}
        >
          {product.name}
        </h2>
      </div>
      <div className="relative space-y-2.5">
        {offer && (
          <p className="line-clamp-2 rounded-[10px] bg-[#FFFFFF] px-3 py-2 text-[13px] font-semibold text-[#14130F] shadow-sm">
            {offer}
          </p>
        )}
        <p className="line-clamp-2 text-[12px] font-medium text-[#E7E3DA]">{cta}</p>
      </div>
      <div className="relative flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#B3AFA4]">Price</p>
          <p className="font-display text-[26px] font-bold leading-none text-[#FAF8F4]">{formatPrice(product.price)}</p>
        </div>
        <QrBlock value={qrValue} size={58} />
      </div>
    </div>
  );
}

export function posterInk(brandColor) {
  return readableInk(brandColor);
}
