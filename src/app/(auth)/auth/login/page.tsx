"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Input from "@/components/form/Input";

type Status = "idle" | "loading" | "error";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(() => {
    const rawNext = searchParams.get("next") ?? "/";
    if (rawNext.startsWith("/") && !rawNext.startsWith("//")) {
      return rawNext;
    }
    return "/";
  }, [searchParams]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/me", { signal: controller.signal })
      .then((response) => {
        if (response.ok) {
          router.replace(nextPath);
        }
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, [router, nextPath]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setError(null);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: email.trim(), password }),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(
        typeof payload?.message === "string"
          ? payload.message
          : "No pudimos iniciar sesion."
      );
      setStatus("error");
      return;
    }

    router.replace(nextPath);
  };

  return (
    <main className="min-h-screen bg-[hsl(var(--background))] p-6 text-[hsl(var(--foreground))]">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-lg items-center">
        <div className="w-full rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-6 shadow-lg shadow-black/10">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-[hsl(var(--muted))]">
              Acceso seguro
            </p>
            <h1 className="text-3xl font-semibold text-[hsl(var(--foreground))]">
              Iniciar sesion
            </h1>
            <p className="text-sm text-[hsl(var(--muted))]">
              Ingresa con tu correo y password para continuar.
            </p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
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
              placeholder="********"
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
              {status === "loading" ? "Ingresando..." : "Ingresar"}
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-[hsl(var(--muted))]">
            No tienes cuenta?{" "}
            <Link
              href="/auth/register"
              className="font-semibold text-[hsl(var(--accent))] hover:underline"
            >
              Crear tenant y usuario
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
