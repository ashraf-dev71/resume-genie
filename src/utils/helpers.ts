
/** Safe raw localStorage access — never throws (quota, privacy mode, disabled storage). */
export const safeGetItem = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};

export const safeSetItem = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.warn('LocalStorage save failed:', err);
    return false;
  }
};

export const safeRemoveItem = (key: string): boolean => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
};

/** Returns true only when the value was actually written (false on quota etc.). */
export const saveToLocalStorage = <T>(key: string, data: T): boolean => {
  let text: string;
  try {
    text = JSON.stringify(data);
  } catch (err) {
    console.warn('LocalStorage save failed:', err);
    return false;
  }
  return safeSetItem(key, text);
};

export const loadFromLocalStorage = <T>(key: string, fallback: T): T => {
  try {
    const item = safeGetItem(key);
    if (!item) return fallback;
    return JSON.parse(item) as T;
  } catch (err) {
    console.warn('LocalStorage load failed:', err);
    return fallback;
  }
};

/**
 * Resizes and converts an uploaded user image to a clean compressed Data URL
 * to avoid exceeding localStorage limits while keeping crisp print resolution.
 */
export const processUploadedImage = (
  file: File,
  maxWidth = 600,
  maxHeight = 600,
  quality = 0.85
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        // JPEG has no transparency: fill white first so transparent
        // logos/signatures don't become black boxes.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Generates an SVG or PNG data URL for a QR Code
 */
export const generateQRCodeDataUrl = async (text: string): Promise<string> => {
  try {
    if (!text || text.trim() === '') {
      return ''; // never substitute a fake verify URL
    }
    const QRCode = (await import('qrcode')).default;
    const dataUrl = await QRCode.toDataURL(text, {
      width: 256,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });
    return dataUrl;
  } catch (err) {
    console.error('Error generating QR code:', err);
    return '';
  }
};

/**
 * Triggers clean print dialog formatted specifically for A4 portrait, A4 landscape, or CR80 ID Card
 */
export const triggerPrint = (
  documentTitle = 'Resume',
  orientation: 'portrait' | 'landscape' = 'portrait'
): void => {
  const originalTitle = document.title;
  document.title = documentTitle;

  if (orientation === 'landscape') {
    document.body.classList.add('print-certificate');
  } else {
    document.body.classList.add('print-portrait');
  }

  const cleanup = () => {
    document.title = originalTitle;
    document.body.classList.remove('print-certificate', 'print-portrait');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  // Fallback only: some browsers never fire afterprint. Long enough that
  // the print preview has captured the print layout first.
  setTimeout(cleanup, 60000);
};
