"use client";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} key={state.n ?? 0} className="mt-8 space-y-5">
      {state.error && <p role="alert" className="border-s-4 border-red-500 bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      <div>
        <label htmlFor="email" className="label">البريد الإلكتروني</label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} autoFocus={!state.email} dir="ltr" className="field text-start" />
      </div>
      <div>
        <label htmlFor="password" className="label">كلمة المرور</label>
        <input id="password" name="password" type="password" required minLength={6} autoComplete="current-password" autoFocus={Boolean(state.email)} dir="ltr" className="field text-start" />
      </div>
      <Button type="submit" variant="navy" disabled={pending} className="w-full">{pending ? "جارٍ التحقق…" : "تسجيل الدخول"}</Button>
    </form>
  );
}
