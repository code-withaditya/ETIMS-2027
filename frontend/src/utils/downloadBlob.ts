/**
 * Reliable cross-browser (desktop + mobile) Blob download helper.
 * Defers URL.revokeObjectURL so first-click PDF downloads never race and abort.
 */
export function downloadBlobSafely(blob: Blob, filename: string): void {
  if (typeof window === 'undefined') return;
  const safeName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    try {
      if (a.parentNode) a.parentNode.removeChild(a);
    } catch {
      // ignore DOM cleanup errors
    }
    window.URL.revokeObjectURL(url);
  }, 10000);
}
