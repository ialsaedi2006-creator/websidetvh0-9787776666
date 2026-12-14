import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // --- Admin: refresh the session and require sign-in ---
  if (pathname.startsWith("/admin")) {
    const res = NextResponse.next({ request: req });
    if (!isSupabaseConfigured) return res; // login page explains the setup step
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => list.forEach(({ name, value, options }) => res.cookies.set(name, value, options)),
      },
    });
    const { data: { user } } = await supabase.auth.getUser();
    const isLogin = pathname === "/admin/login";
    if (!user && !isLogin) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    if (user && isLogin) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin";
      return NextResponse.redirect(url);
    }
    return res;
  }

  // --- Public site: every path lives under /ar or /en (Arabic is the default) ---
  if (!/^\/(ar|en)(\/|$)/.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/ar${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|icon.svg|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)"],
};
