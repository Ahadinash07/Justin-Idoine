"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@justinidoine-realestate.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(json.error || "Invalid credentials.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error during sign-in.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111827] px-4 py-12">
      <div className="w-full max-w-md rounded-sm border border-[#D6B77A]/25 bg-white p-8 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[#111827]/10 pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#111827] text-[#D6B77A]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Strapi-Style CMS &amp; Lead CRM
            </p>
            <h1 className="font-editorial text-2xl font-semibold text-[#111827]">
              Justin Idoine Admin
            </h1>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="admin-email">Admin Email</Label>
            <Input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              required
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-sm bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}

          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
            <span>{loading ? "Signing In..." : "Sign In to Admin Portal"}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-6 rounded-sm bg-[#F7F7F5] p-3.5 text-xs text-[#242424]/75 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
            <ShieldCheck className="h-4 w-4 text-[#D6B77A]" />
            <span>Protected Session</span>
          </div>
          <p>
            Configure <code className="font-mono text-[11px]">ADMIN_EMAIL</code>,{" "}
            <code className="font-mono text-[11px]">ADMIN_PASSWORD</code>, and{" "}
            <code className="font-mono text-[11px]">AUTH_SECRET</code> in{" "}
            <code className="font-mono text-[11px]">.env.local</code> before production launch.
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link href="/" className="text-xs font-medium text-[#111827]/70 hover:text-[#111827]">
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
