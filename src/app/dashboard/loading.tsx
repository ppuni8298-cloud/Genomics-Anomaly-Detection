import React from 'react';
import { DnaLoader } from '@/components/ui/DnaLoader';

export default function DashboardLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
      <DnaLoader label="Loading Genomic Telemetry & Analytics..." />
    </div>
  );
}
