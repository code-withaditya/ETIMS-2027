'use client';

import React from 'react';
import { HeroSection } from '@/components/home/HeroSection';
import { Highlights } from '@/components/home/Highlights';
import { TracksTeaser } from '@/components/home/TracksTeaser';
import { ProgrammePanel } from '@/components/home/ProgrammePanel';
import { PublicSponsorsSection } from '@/components/home/SponsorsSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <Highlights />
      <TracksTeaser />
      <ProgrammePanel />
      <PublicSponsorsSection />
    </>
  );
}
