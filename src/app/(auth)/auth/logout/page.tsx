"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/logout", { method: "POST" })
      .catch(() => undefined)
      .finally(() => {
        router.replace("/auth/login");
      });
  }, [router]);

  return (
    <main className="min-h-screen bg-[hsl(var(--background))] p-6 text-[hsl(var(--foreground))]">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-md items-center justify-center">
        <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-6 text-center shadow-lg shadow-black/10">
          Cerrando sesion...
        </div>
      </div>
    </main>
  );
}
