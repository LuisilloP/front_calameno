"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type UserOut = {
  id: number;
  email: string;
  full_name?: string | null;
  is_active: boolean;
  is_superuser: boolean;
  tenant_id: number;
};

export default function CuentaPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/me", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(
            typeof payload?.message === "string"
              ? payload.message
              : "No pudimos cargar el perfil."
          );
        }
        return response.json();
      })
      .then((data) => setUser(data as UserOut))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Error desconocido.");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen bg-[hsl(var(--surface))] p-6 text-[hsl(var(--foreground))]">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-2 rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-6 shadow-lg shadow-black/10">
          <p className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
            Mi cuenta
          </p>
          <h1 className="text-3xl font-semibold text-[hsl(var(--foreground))]">
            Perfil y tenant
          </h1>
          <p className="text-sm text-[hsl(var(--muted))]">
            Datos de tu usuario y contexto del tenant activo.
          </p>
        </header>

        <section className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-6 shadow-lg shadow-black/10">
          {loading && (
            <p className="text-sm text-[hsl(var(--muted))]">
              Cargando perfil...
            </p>
          )}
          {error && (
            <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}
          {user && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
                  Usuario
                </p>
                <p className="text-lg font-semibold">{user.email}</p>
                {user.full_name && (
                  <p className="text-sm text-[hsl(var(--muted))]">
                    {user.full_name}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
                  Tenant
                </p>
                <p className="text-lg font-semibold">
                  ID {user.tenant_id}
                </p>
                <p className="text-sm text-[hsl(var(--muted))]">
                  {user.is_active ? "Cuenta activa" : "Cuenta inactiva"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
                  Permisos
                </p>
                <p className="text-sm text-[hsl(var(--muted))]">
                  {user.is_superuser
                    ? "Administrador del sistema"
                    : "Usuario estandar"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--muted))]">
                  ID usuario
                </p>
                <p className="text-sm text-[hsl(var(--muted))]">
                  {user.id}
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-6 shadow-lg shadow-black/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Sesion activa</p>
              <p className="text-xs text-[hsl(var(--muted))]">
                Cierra sesion en este dispositivo.
              </p>
            </div>
            <button
              type="button"
              className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface-strong))] px-4 py-2 text-sm font-semibold text-[hsl(var(--foreground))] transition hover:border-[hsl(var(--accent))]"
              onClick={() => {
                fetch("/api/auth/logout", { method: "POST" })
                  .catch(() => undefined)
                  .finally(() => router.replace("/auth/login"));
              }}
            >
              Cerrar sesion
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
