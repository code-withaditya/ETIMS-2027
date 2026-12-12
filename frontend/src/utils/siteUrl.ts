export function getCertificateVerifyUrl(certId: string): string {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://etims-2027-usai-ten.vercel.app')
  ).replace(/\/+$/, '');
  return `${base}/verify-certificate/?id=${encodeURIComponent(certId)}`;
}
