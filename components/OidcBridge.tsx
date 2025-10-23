import { useEffect } from "react";
import { useAuth } from "react-oidc-context";
import { setTokenProvider } from "../utils/aws/api-client";

function hasAuthParams() {
  if (typeof window === "undefined") return false;
  const qs = new URLSearchParams(window.location.search || "");
  const hashQs = new URLSearchParams((window.location.hash || "").replace(/^#/, "?"));
  return qs.has("code") || hashQs.has("id_token") || hashQs.has("access_token");
}

export function OidcBridge() {
  const { isAuthenticated, isLoading, signinRedirect, user } = useAuth();
  const idToken = user?.id_token ?? null;

  function isPublicPath(): boolean {
    if (typeof window === "undefined") return false;
    const pathname = window.location.pathname || "/";
    const envList = ((import.meta as any).env?.VITE_PUBLIC_PATHS as string | undefined)
      ?.split(/[\s,]+/)
      ?.filter(Boolean) || [];
    const defaults = ["/signed-out", "/callback"]; // callback não deve forçar login
    const patterns = [...defaults, ...envList];
    return patterns.some((p) => {
      if (!p) return false;
      if (p.endsWith("*")) return pathname.startsWith(p.slice(0, -1));
      return pathname === p;
    });
  }

  useEffect(() => {
    setTokenProvider(() => idToken);
  }, [idToken]);

  useEffect(() => {
    if (!isAuthenticated && !isLoading && !hasAuthParams() && !isPublicPath()) {
      signinRedirect().catch(() => {});
    }
  }, [isAuthenticated, isLoading, signinRedirect]);

  return null;
}
