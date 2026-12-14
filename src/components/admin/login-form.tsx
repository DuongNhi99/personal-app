"use client";

import { Loader2, LogIn } from "lucide-react";
import { useTranslations } from "next-intl";
import { use, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "@/i18n/navigation";
import { createBrowserSupabase } from "@/lib/supabase/client";

type Params = Promise<Record<string, string | string[] | undefined>>;

/** Only same-site admin paths are accepted as a post-login destination. */
function safeNext(value: unknown): string {
  if (typeof value !== "string") return "/admin/dashboard";
  const path = value.replace(/^\/(vi|en)(?=\/)/, "");
  return /^\/admin(\/[\w\-/]*)?$/.test(path) && !path.startsWith("/admin/login") ? path : "/admin/dashboard";
}

export function LoginForm({ searchParams }: { searchParams: Params }) {
  const t = useTranslations("admin.login");
  const params = use(searchParams);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(params.reason === "forbidden" ? t("forbidden") : null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    const supabase = createBrowserSupabase();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) {
      setPending(false);
      setError(signInError.status === 400 ? t("invalidCredentials") : t("failed"));
      return;
    }
    router.replace(safeNext(params.next));
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="login-email">{t("email")}</Label>
        <Input
          id="login-email"
          type="email"
          inputMode="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">{t("password")}</Label>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <LogIn aria-hidden />}
        {pending ? t("signingIn") : t("submit")}
      </Button>
    </form>
  );
}
