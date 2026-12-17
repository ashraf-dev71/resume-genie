import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, Check, X, RotateCw } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/i18n';

type CropShape = 'circle' | 'rounded' | 'square';
interface ImageCropperModalProps {
  isOpen: boolean;
  imageSrc: string;
  shape?: CropShape;
  /** Current callers (App) pass this. */
  onCropComplete?: (croppedDataUrl: string, shape: CropShape) => void;
  /** Legacy alias, still supported. */
  onSaveCrop?: (croppedDataUrl: string, shape: CropShape) => void;
  onClose: () => void;
  lang: Language;
}
/** Focus trap + Escape + focus restore for modal dialogs. */
function useModalA11y(isOpen: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    const focusables = () => (Array.from(panelRef.current?.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])') ?? []) as HTMLElement[])
      .filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    const timer = setTimeout(() => {
      const f = focusables();
      (f.find((el) => el.dataset.autofocus !== undefined) || f[0] || panelRef.current)?.focus();
    }, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey, true); prev?.focus?.(); };
  }, [isOpen]);
  return panelRef;
}


export const ImageCropperModal: React.FC<ImageCropperModalProps> = ({
  isOpen,
  imageSrc,
  shape: initialShape = 'rounded',
  onCropComplete,
  onSaveCrop,
  onClose,
  lang,
}) => {
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [shape, setShape] = useState<CropShape>(initialShape);
  const panelRef = useModalA11y(isOpen, onClose);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => { setShape(initialShape); }, [initialShape, isOpen]);

  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImgElement(img);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setRotation(0);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    if (!imgElement || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 300;
    canvas.width = size;
    canvas.height = size;

    ctx.clearRect(0, 0, size, size);

    // Save context state
    ctx.save();

    // Clip to shape preview
    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
      ctx.clip();
    } else if (shape === 'rounded') {
      const radius = 32;
      ctx.beginPath();
      ctx.moveTo(radius, 0);
      ctx.lineTo(size - radius, 0);
      ctx.quadraticCurveTo(size, 0, size, radius);
      ctx.lineTo(size, size - radius);
      ctx.quadraticCurveTo(size, size, size - radius, size);
      ctx.lineTo(radius, size);
      ctx.quadraticCurveTo(0, size, 0, size - radius);
      ctx.lineTo(0, radius);
      ctx.quadraticCurveTo(0, 0, radius, 0);
      ctx.closePath();
      ctx.clip();
    }

    // Apply translations & rotation
    ctx.translate(size / 2 + panX, size / 2 + panY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(zoom, zoom);

    // Calculate aspect fit base dimensions
    const scaleFactor = Math.max(size / imgElement.width, size / imgElement.height);
    const drawWidth = imgElement.width * scaleFactor;
    const drawHeight = imgElement.height * scaleFactor;

    ctx.drawImage(imgElement, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

    ctx.restore();
  }, [imgElement, zoom, panX, panY, rotation, shape]);

  const handleApply = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    if (onCropComplete) onCropComplete(dataUrl, shape);
    else if (onSaveCrop) onSaveCrop(dataUrl, shape);
    onClose();
  };

  if (!isOpen) return null;

  return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 rg-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.actions.cropPhoto} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1}
 className="w-full max-w-md rg-modal-panel rounded-lg overflow-hidden outline-none"
      >
 <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)]">
 <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t.actions.cropPhoto}
          </h3>
          <button type="button" aria-label={t.actions.close}
            onClick={onClose}
 className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
 <X className="w-5 h-5" />
          </button>
        </div>

 <div className="p-6 space-y-5">
          {/* Canvas Preview Area */}
 <div className="flex justify-center items-center py-4 bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)]/60 rounded-xl border border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)]">
            <canvas
              ref={canvasRef}
 className="w-[220px] h-[220px] shadow-md border-2 border-[var(--rg-accent)]/50 bg-white dark:bg-[#0a1128]"
            />
          </div>

          {/* Shape Switcher */}
 <div className="flex items-center justify-center gap-2">
            {(['circle', 'rounded', 'square'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setShape(s)}
 className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition ${
                  shape === s
                    ? 'bg-[var(--rg-accent)] text-white shadow-xs'
                    : 'bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-border)]'
                }`}
              >
                {lang === 'bn' ? ({ circle: 'গোল', rounded: 'গোল কোণা', square: 'চারকোণা' } as const)[s] : s}
              </button>
            ))}
            <button
              onClick={() => setRotation((r) => (r + 90) % 360)}
 className="p-1.5 rounded-lg bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-border)]"
              title={lang === 'bn' ? '৯০ ডিগ্রি ঘোরান' : 'Rotate 90 degrees'}
            >
 <RotateCw className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom Slider */}
 <div className="space-y-1.5">
 <div className="flex justify-between text-xs text-slate-500 font-medium">
 <span className="flex items-center gap-1"><ZoomOut className="w-3.5 h-3.5" /> {lang === 'bn' ? 'সাইজ' : 'Scale'}</span>
              <span>{Math.round(zoom * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="2.5"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
 className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#b8912a]"
            />
          </div>

          {/* Pan X / Y Sliders */}
 <div className="grid grid-cols-2 gap-3">
 <div className="space-y-1">
 <span className="text-[11px] text-slate-500 font-medium">{lang === 'bn' ? 'ডানে-বামে সরান' : 'Horizontal Pan'}</span>
              <input
                type="range"
                min="-120"
                max="120"
                value={panX}
                onChange={(e) => setPanX(parseInt(e.target.value))}
 className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#b8912a]"
              />
            </div>
 <div className="space-y-1">
 <span className="text-[11px] text-slate-500 font-medium">{lang === 'bn' ? 'উপরে-নিচে সরান' : 'Vertical Pan'}</span>
              <input
                type="range"
                min="-120"
                max="120"
                value={panY}
                onChange={(e) => setPanY(parseInt(e.target.value))}
 className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#b8912a]"
              />
            </div>
          </div>
        </div>

 <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-[var(--rg-bg-soft)]/50 dark:bg-[var(--rg-surface-2)]/40">
          <button
            onClick={onClose}
 className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-800"
          >
            {t.actions.cancel}
          </button>
          <button type="button" data-autofocus
            onClick={handleApply}
 className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold rg-btn-primary text-white shadow-xs"
          >
 <Check className="w-4 h-4" />
            <span>{t.actions.apply}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
