import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  isSupabaseConfigured,
  supabaseKey,
  supabaseUrl,
} from "@/lib/supabase/config";

/**
 * Route protection for the dashboards. This is a first gate only: Row Level
 * Security in the database is what actually protects the data.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminArea = pathname.startsWith("/admin");
  const isProtected = isAdminArea || pathname.startsWith("/dashboard");

  const redirect = (path: string, from?: NextResponse) => {
    const target = NextResponse.redirect(new URL(path, request.url));
    from?.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
    return target;
  };

  if (!isSupabaseConfigured) {
    return isProtected ? redirect("/login") : NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookies.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getUser() verifies the token with Supabase; cookies alone are not trusted.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return isProtected ? redirect("/login", response) : response;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,status")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.status !== "active") {
    return isProtected
      ? redirect("/login?reason=inactive", response)
      : response;
  }

  const home = profile.role === "admin" ? "/admin" : "/dashboard";
  if (pathname === "/login") return redirect(home, response);
  if (isAdminArea && profile.role !== "admin") {
    return redirect("/dashboard", response);
  }
  if (pathname.startsWith("/dashboard") && profile.role === "admin") {
    return redirect("/admin", response);
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/login"],
};
