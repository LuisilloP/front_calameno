"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Input from "@/components/form/Input";

type Status = "idle" | "loading" | "error" | "success";

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(() => {
    const rawNext = searchParams.get("next") ?? "/";
    if (rawNext.startsWith("/") && !rawNext.startsWith("//")) {
      return rawNext;
    }
    return "/";
  }, [searchParams]);

  const [tenantName, setTenantName] = useState("");
  const [tenantSlug, setTenantSlug] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setError(null);

    const payload = {
      tenant_name: tenantName.trim(),
      ...(tenantSlug.trim() ? { tenant_slug: tenantSlug.trim() } : {}),
      email: email.trim(),
      password,
      ...(fullName.trim() ? { full_name: fullName.trim() } : {}),
    };

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(
        typeof data?.message === "string"
          ? data.message
          : "No pudimos completar el registro."
      );
      setStatus("error");
      return;
    }

    const loginResponse = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: email, password }),
    });

    if (loginResponse.ok) {
      setStatus("success");
      router.replace(nextPath);
      return;
    }

    setStatus("success");
    router.replace("/auth/login");
  };

  return (
    <main className="min-h-screen bg-[hsl(var(--background))] p-6 text-[hsl(var(--foreground))]">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-xl items-center">
        <div className="w-full rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-6 shadow-lg shadow-black/10">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-[hsl(var(--muted))]">
              Nuevo tenant
            </p>
            <h1 className="text-3xl font-semibold text-[hsl(var(--foreground))]">
              Crear cuenta
            </h1>
            <p className="text-sm text-[hsl(var(--muted))]">
              Registra tu tenant y el usuario administrador inicial.
            </p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <Input
              label="Nombre del tenant"
              placeholder="Ej. Mi Empresa SpA"
              value={tenantName}
              onChange={setTenantName}
              required
            />
            <Input
              label="Slug (opcional)"
              placeholder="mi-empresa"
              value={tenantSlug}
              onChange={setTenantSlug}
            />
            <Input
              label="Nombre completo (opcional)"
              placeholder="Nombre y apellido"
              value={fullName}
              onChange={setFullName}
            />
            <Input
              label="Correo"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={setEmail}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="Minimo 8 caracteres"
              value={password}
              onChange={setPassword}
              required
            />

            {error && (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-semibold text-[hsl(var(--accent-foreground))] transition hover:bg-[hsla(var(--accent)/0.9)] disabled:cursor-not-allowed disabled:opacity-70"
              disabled={status === "loading"}
            >
              {status === "loading" ? "Registrando..." : "Crear cuenta"}
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-[hsl(var(--muted))]">
            Ya tienes cuenta?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-[hsl(var(--accent))] hover:underline"
            >
              Iniciar sesion
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
