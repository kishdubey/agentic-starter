'use client';

import { useState } from 'react';
import { Button } from './ui/button';

const messages = {
  idle: '',
  checking: 'Checking service health…',
  healthy: 'Service is healthy.',
  unavailable: 'Could not confirm service health. Try again.',
};

export function HealthCheck() {
  const [status, setStatus] = useState<keyof typeof messages>('idle');

  async function checkHealth() {
    setStatus('checking');

    try {
      const response = await fetch('/api/health', { cache: 'no-store', signal: AbortSignal.timeout(5000) });
      const healthy = response.ok && (await response.json())?.status === 'ok';
      setStatus(healthy ? 'healthy' : 'unavailable');
    } catch {
      setStatus('unavailable');
    }
  }

  return (
    <div>
      <Button onClick={checkHealth} disabled={status === 'checking'}>
        Check service health
      </Button>
      <p role="status" className="mt-3 min-h-6 text-pretty text-sm text-slate-700">
        {messages[status]}
      </p>
    </div>
  );
}
