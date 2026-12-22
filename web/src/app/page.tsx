import { HealthCheck } from '../components/health-check';

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 sm:px-10 sm:py-24">
      <h1 className="text-balance text-4xl font-semibold sm:text-6xl">Starter web profile</h1>
      <section className="mt-10 border-l-4 border-blue-800 bg-white p-5 sm:p-7" aria-labelledby="service-health">
        <h2 id="service-health" className="text-balance text-xl font-semibold">Service health</h2>
        <p className="mb-5 mt-2 text-pretty text-slate-700">Confirm this deployment is responding.</p>
        <HealthCheck />
      </section>
    </main>
  );
}
