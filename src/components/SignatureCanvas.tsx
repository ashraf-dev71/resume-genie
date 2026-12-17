import React, { useRef, useState, useEffect } from 'react';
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

import { Eraser, Check, Upload, PenTool } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { processUploadedImage } from '../utils/helpers';

interface SignatureCanvasProps {
  isOpen?: boolean;
  onSave?: (signatureDataUrl: string) => void;
  onSaveSignature?: (signatureDataUrl: string) => void;
  onClose: () => void;
  lang: Language;
}

export const SignatureCanvas: React.FC<SignatureCanvasProps> = ({
  isOpen = true,
  onSave,
  onSaveSignature,
  onClose,
  lang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [strokeColor, setStrokeColor] = useState('#0f172a');
  const t = TRANSLATIONS[lang];
  const panelRef = useModalA11y(isOpen, onClose);
  const strokeColorRef = useRef(strokeColor); strokeColorRef.current = strokeColor;

  // Size the canvas ONCE per open — changing ink colour must not erase it.
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== 400 || canvas.height !== 160) { canvas.width = 400; canvas.height = 160; }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.5;
    ctx.strokeStyle = strokeColorRef.current;
  }, [isOpen]);

  // Canvas is 400x160 internally but CSS width varies (mobile) — scale coords.
  const canvasPoint = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.5;
    ctx.strokeStyle = strokeColorRef.current;
    const { x, y } = canvasPoint(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = strokeColorRef.current;
    const { x, y } = canvasPoint(e);

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    if (onSave) onSave(dataUrl);
    if (onSaveSignature) onSaveSignature(dataUrl);
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processUploadedImage(file, 400, 160);
      if (onSave) onSave(dataUrl);
      if (onSaveSignature) onSaveSignature(dataUrl);
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 rg-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.actions.drawSignature} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1}
 className="w-full max-w-md rg-modal-panel rounded-lg overflow-hidden outline-none"
      >
 <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)]">
 <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
 <PenTool className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.actions.drawSignature}</span>
          </div>
          <button
            onClick={onClose}
 className="text-xs text-slate-400 hover:text-slate-600"
          >
            {t.actions.close}
          </button>
        </div>

 <div className="p-5 space-y-4">
 <div className="relative border-2 border-dashed border-[#d4af37] dark:border-blue-900 rounded-xl bg-white overflow-hidden shadow-inner">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
 className="w-full h-40 cursor-crosshair touch-none"
            />
 <div className="absolute bottom-2 left-4 text-[10px] text-slate-400 pointer-events-none select-none">
              {lang === 'bn' ? 'এই বক্সে স্বাক্ষর করুন (টাচ বা মাউস)' : 'Sign inside this box (Touch or Mouse)'}
            </div>
          </div>

 <div className="flex items-center justify-between">
 <div className="flex items-center gap-2">
 <span className="text-xs text-slate-500">{lang === 'bn' ? 'কালি:' : 'Ink:'}</span>
              {['#0f172a', '#1e3a8a', '#15803d'].map((color) => (
                <button type="button" aria-label={color} aria-pressed={strokeColor === color}
                  key={color}
                  onClick={() => setStrokeColor(color)}
                  style={{ backgroundColor: color }}
 className={`w-5 h-5 rounded-full border-2 transition ${
                    strokeColor === color ? 'border-[var(--rg-accent)] scale-110' : 'border-transparent'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={handleClear}
 className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition"
            >
 <Eraser className="w-3.5 h-3.5" />
              <span>{t.actions.clearSignature}</span>
            </button>
          </div>

 <div className="pt-2 border-t border-slate-100 dark:border-[var(--rg-surface-2)] flex items-center justify-between">
 <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-800 cursor-pointer transition">
 <Upload className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
              <span>{t.actions.uploadSignature}</span>
 <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            <button
              onClick={handleSave}
              disabled={!hasDrawn}
 className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition ${
                hasDrawn
                  ? 'rg-btn-primary text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
 <Check className="w-4 h-4" />
              <span>{t.actions.apply}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
