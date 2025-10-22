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

  useEffect(() => {
    setTokenProvider(() => idToken);
  }, [idToken]);

  useEffect(() => {
    if (!isAuthenticated && !isLoading && !hasAuthParams()) {
      signinRedirect().catch(() => {});
    }
  }, [isAuthenticated, isLoading, signinRedirect]);

  return null;
}
