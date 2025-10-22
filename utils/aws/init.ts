import { configureApi } from "./api-client";
import { configureCognito, getIdToken } from "./cognito";

type EnvRecord = Record<string, unknown>;

function readEnv(): EnvRecord {
  const meta = (import.meta as { env?: EnvRecord }) ?? {};
  return meta.env ?? {};
}

function normalizeDomain(raw?: string): string | undefined {
  if (!raw) return undefined;
  let value = raw.trim();
  value = value.replace(/^https\/\//i, "https://").replace(/^http\/\//i, "http://");
  if (/^https?:\/\//i.test(value)) {
    try {
      return new URL(value).host;
    } catch {
      // fall through
    }
  }
  value = value.replace(/^https?\/?\/?/i, "").replace(/^\/+/, "");
  return value.split("/")[0];
}

export function initAwsFromEnv() {
  const env = readEnv();

  const apiBase =
    (env.VITE_API_BASE_URL as string | undefined) ??
    (env.VITE_API_URL as string | undefined);
  if (apiBase) {
    configureApi({ baseUrl: apiBase, tokenProvider: getIdToken });
  }

  const region =
    (env.VITE_COGNITO_REGION as string | undefined) ??
    (env.VITE_AWS_COGNITO_REGION as string | undefined);
  const userPoolId =
    (env.VITE_COGNITO_USER_POOL_ID as string | undefined) ??
    (env.VITE_AWS_COGNITO_USER_POOL_ID as string | undefined);
  const clientId =
    (env.VITE_COGNITO_USER_POOL_CLIENT_ID as string | undefined) ??
    (env.VITE_AWS_COGNITO_CLIENT_ID as string | undefined);

  const domain = normalizeDomain(
    (env.VITE_COGNITO_DOMAIN as string | undefined) ??
      (env.VITE_AWS_COGNITO_DOMAIN as string | undefined),
  );

  const redirectPath =
    (env.VITE_COGNITO_REDIRECT_PATH as string | undefined) ?? "/callback";
  const origin =
    typeof window !== "undefined" ? window.location.origin : undefined;
  const redirectSignIn =
    (env.VITE_COGNITO_REDIRECT_SIGNIN as string | undefined) ??
    (origin
      ? `${origin}${redirectPath.startsWith("/") ? redirectPath : `/${redirectPath}`}`
      : undefined);
  const redirectSignOut =
    (env.VITE_COGNITO_REDIRECT_SIGNOUT as string | undefined) ?? origin;
  const responseType =
    (env.VITE_COGNITO_RESPONSE_TYPE as "code" | "token" | undefined) ?? "code";
  const scopes =
    (env.VITE_COGNITO_SCOPES as string | undefined)
      ?.split(/\s+|,/)
      .filter(Boolean) ?? ["openid", "email", "phone", "profile"];

  if (!region || !userPoolId || !clientId) {
    return;
  }

  try {
    configureCognito({
      region,
      userPoolId,
      userPoolClientId: clientId,
      oauth:
        domain && redirectSignIn && redirectSignOut
          ? {
              domain,
              redirectSignIn,
              redirectSignOut,
              responseType,
              scopes,
            }
          : undefined,
    });

    if (env.VITE_DEBUG_AUTH === "true") {
      console.info("[Auth] Cognito configured", {
        region,
        userPoolId: `${userPoolId.slice(0, 6)}***`,
        clientId: `${clientId.slice(0, 6)}***`,
        domain,
        redirectSignIn,
        redirectSignOut,
        responseType,
        scopes,
      });
    }
  } catch (error) {
    console.warn("[Auth] Failed to configure Cognito", error);
  }
}
