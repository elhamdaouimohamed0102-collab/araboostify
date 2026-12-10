import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useApp } from '../../context/AppContext';

export function QrCodeBox({ value, label }: { value: string; label?: string }) {
  const { t } = useApp();
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!value) return;
    QRCode.toDataURL(value, {
      width: 220,
      margin: 2,
      color: { dark: '#0B0F1A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setSvgMarkup('QR');
      });
    return () => {
      active = false;
    };
  }, [value]);

  return (
    <div className="inline-flex flex-col items-center p-3 rounded-2xl bg-white border border-slate-200 dark:border-slate-700 shadow-sm">
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={label || `QR ${value}`}
          className="w-40 h-40 rounded-lg"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-40 h-40 flex items-center justify-center text-xs text-slate-500">
          {svgMarkup || t.controls.generatingQr}
        </div>
      )}
    </div>
  );
}
