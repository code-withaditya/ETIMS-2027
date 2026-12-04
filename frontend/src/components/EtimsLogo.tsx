import Image from 'next/image';
import Link from 'next/link';

interface EtimsLogoProps {
  className?: string;
  width?: number;
  height?: number;
  variant?: 'full' | 'compact' | 'icon';
}

export function EtimsLogo({
  className = '',
  width = 180,
  height = 45,
  variant = 'full',
}: EtimsLogoProps) {
  if (variant === 'icon') {
    return (
      <Link href="/" className={`inline-flex items-center focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`} style={{ background: 'none', border: 'none', boxShadow: 'none' }}>
        <Image
          src="/etims-logo.png"
          alt="ETIMS 2027 Logo"
          width={45}
          height={45}
          priority
          className="object-contain shrink-0"
          style={{ width: 'auto', height: '40px', background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}
        />
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link href="/" className={`inline-flex items-center group focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`} style={{ background: 'none', border: 'none', boxShadow: 'none' }}>
        <Image
          src="/etims-logo.png"
          alt="ETIMS 2027 Logo"
          width={180}
          height={42}
          priority
          className="object-contain shrink-0 transition-transform group-hover:scale-105"
          style={{ width: 'auto', height: '40px', background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}
        />
      </Link>
    );
  }

  return (
    <Link href="/" className={`inline-flex items-center group focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`} style={{ background: 'none', border: 'none', boxShadow: 'none' }}>
      <Image
        src="/etims-logo.png"
        alt="ETIMS 2027 Logo"
        width={width}
        height={height}
        priority
        className="object-contain shrink-0 transition-transform group-hover:scale-[1.02]"
        style={{ width: 'auto', height: '42px', background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}
      />
    </Link>
  );
}

