import React from 'react';
import { DnaLoader } from '@/components/ui/DnaLoader';

export default function AppLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050816] text-[#F8FAFC] px-4">
      <DnaLoader label="Initializing GenomeAI Molecular Workspace..." />
    </div>
  );
}
