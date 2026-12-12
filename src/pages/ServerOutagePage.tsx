import { useState } from 'react';
import { AlertTriangle, ArrowLeft, RefreshCw, WifiOff } from 'lucide-react';

export default function ServerOutagePage() {
  const [retrying, setRetrying] = useState(false);

  const retryConnection = () => {
    if (retrying) return;
    setRetrying(true);
    window.setTimeout(() => window.location.reload(), 1100);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101820] px-5 py-16 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -left-32 -top-40 h-96 w-96 rounded-full bg-[#9A2D00] blur-[120px]" />
        <div className="absolute -bottom-48 -right-24 h-[30rem] w-[30rem] rounded-full bg-slate-600 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.025)_1px,transparent_1px)] bg-[size:44px_44px]" />
      </div>

      <section className="relative z-10 w-full max-w-2xl text-center">
        <div className="mx-auto mb-9 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] shadow-2xl shadow-black/20">
          <WifiOff size={29} strokeWidth={1.6} className="text-[#F0A16D]" />
        </div>

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/[0.08] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
          Servicio temporalmente no disponible
        </div>

        <p className="mb-3 font-mono text-sm tracking-[0.28em] text-white/40">ERROR 503</p>
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          Estamos teniendo problemas de conexión.
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-pretty text-base leading-7 text-slate-300 sm:text-lg">
          El servidor no puede responder en este momento. Nuestro equipo está trabajando para restablecer el servicio.
        </p>

        <div className="mx-auto mt-9 flex max-w-md items-start gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-4 text-left">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-300" />
          <div>
            <p className="text-sm font-medium text-white">No se perdió tu solicitud.</p>
            <p className="mt-1 text-sm leading-6 text-slate-400">
              Por favor, esperá unos instantes e intentá nuevamente.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={retryConnection}
          disabled={retrying}
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-[#9A2D00] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#B43A08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 disabled:cursor-wait disabled:opacity-80"
        >
          <RefreshCw size={16} className={retrying ? 'animate-spin' : ''} />
          {retrying ? 'Verificando conexión…' : 'Reintentar conexión'}
        </button>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-500">
          <span className="font-mono">MM-503</span>
          <span aria-hidden="true">·</span>
          <span>Mudanzas Miranda</span>
        </div>
        <p className="mt-6 text-[10px] uppercase tracking-[0.16em] text-white/25">
          Pantalla de simulación de indisponibilidad
        </p>
      </section>
    </main>
  );
}
