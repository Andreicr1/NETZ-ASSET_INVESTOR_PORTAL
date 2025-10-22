import { useCallback, useEffect, useMemo, useState } from "react";
import { makeServerRequest } from "../utils/api/client";
import { signOut } from "../utils/aws/cognito";
import { useAuthUser } from "../utils/use-auth-user";

export type UserStatus = "new" | "draft" | "pending" | "approved" | "rejected";

export type AppPage =
  | "loading"
  | "dashboard"
  | "documents"
  | "profile"
  | "support"
  | "waiting"
  | "subscription"
  | "subscription-status"
  | "investor-type-selection"
  | "confirmation"
  | "signature-example"
  | "404"
  | "500";

interface UseAppFlowState {
  currentPage: AppPage;
  userStatus: UserStatus;
  userEmail: string;
  isAuthenticated: boolean;
  isSidebarOpen: boolean;
  isBusy: boolean;
}

const initialState: UseAppFlowState = {
  currentPage: "loading",
  userStatus: "new",
  userEmail: "",
  isAuthenticated: false,
  isSidebarOpen: false,
  isBusy: true,
};

export function useAppFlow() {
  const { userId, email, loading: authLoading } = useAuthUser();
  const [state, setState] = useState<UseAppFlowState>(initialState);

  const setPartialState = useCallback(
    (patch: Partial<UseAppFlowState>) => {
      setState((prev) => ({ ...prev, ...patch }));
    },
    [],
  );

  const checkUserStatus = useCallback(async () => {
    if (!userId) return;
    setPartialState({ isBusy: true });

    try {
      const data = await makeServerRequest<{ subscriptions?: any[] }>(
        `/users/${userId}/subscriptions`,
        "GET",
      );
      const subscriptions = data.subscriptions ?? [];

      if (subscriptions.length === 0) {
        setPartialState({
          userStatus: "new",
          currentPage: "investor-type-selection",
        });
        return;
      }

      const latest = [...subscriptions].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )[0];

      const normalized = normalizeStatus(latest?.status);
      setPartialState({
        userStatus: normalized,
        currentPage: resolvePageForStatus(normalized),
      });
    } catch (error) {
      console.error("[AppFlow] Failed to load subscriptions:", error);
      setPartialState({
        userStatus: "new",
        currentPage: "investor-type-selection",
      });
    } finally {
      setPartialState({ isBusy: false });
    }
  }, [setPartialState, userId]);

  useEffect(() => {
    if (!authLoading) {
      setPartialState({
        isAuthenticated: Boolean(userId),
        userEmail: email || "",
      });
    }
  }, [authLoading, email, setPartialState, userId]);

  useEffect(() => {
    if (userId) {
      checkUserStatus();
    } else if (!authLoading) {
      setState(initialState);
    }
  }, [authLoading, checkUserStatus, userId]);

  const navigate = useCallback(
    (page: AppPage) => {
      setPartialState({ currentPage: page, isSidebarOpen: false });
    },
    [setPartialState],
  );

  const toggleSidebar = useCallback(() => {
    setState((prev) => ({ ...prev, isSidebarOpen: !prev.isSidebarOpen }));
  }, []);

  const closeSidebar = useCallback(() => {
    setPartialState({ isSidebarOpen: false });
  }, [setPartialState]);

  const continueSubscription = useCallback(() => {
    navigate("subscription");
  }, [navigate]);

  const completeSubscription = useCallback(() => {
    setPartialState({
      userStatus: "pending",
      currentPage: "confirmation",
    });
  }, [setPartialState]);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } finally {
      setState(initialState);
    }
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      navigate,
      toggleSidebar,
      closeSidebar,
      continueSubscription,
      completeSubscription,
      refreshStatus: checkUserStatus,
      logout,
    }),
    [
      checkUserStatus,
      closeSidebar,
      completeSubscription,
      continueSubscription,
      logout,
      navigate,
      state,
      toggleSidebar,
    ],
  );

  return value;
}

function normalizeStatus(status: unknown): UserStatus {
  if (!status) return "new";
  const normalized = String(status).toLowerCase();
  if (normalized === "signature_pending" || normalized === "signature_completed") {
    return "pending";
  }
  switch (normalized) {
    case "draft":
    case "pending":
    case "approved":
    case "rejected":
      return normalized;
    default:
      return "new";
  }
}

function resolvePageForStatus(status: UserStatus): AppPage {
  switch (status) {
    case "approved":
      return "dashboard";
    case "draft":
    case "pending":
      return "subscription";
    case "rejected":
      return "subscription-status";
    case "new":
    default:
      return "subscription";
  }
}
