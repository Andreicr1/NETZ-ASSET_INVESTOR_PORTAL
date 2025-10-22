import { useState, useEffect } from "react";
import { Sidebar } from "./components/ui/sidebar";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { QuickNav } from "./components/QuickNav";
import { Dashboard } from "./components/pages/Dashboard";
import { SubscriptionExtended } from "./components/pages/SubscriptionExtended";
import { Documents } from "./components/pages/Documents";
import { Profile } from "./components/pages/Profile";
import { Support } from "./components/pages/Support";
// Local auth pages removed (using Cognito Hosted UI)
import { Confirmation } from "./components/pages/Confirmation";
import { Error404 } from "./components/pages/Error404";
import { Error500 } from "./components/pages/Error500";
import { Waiting } from "./components/pages/Waiting";
// Landing removed (auto-redirect to Hosted UI)
import { InvestorTypeSelection } from "./components/pages/InvestorTypeSelection";
import { SubscriptionStatus } from "./components/pages/SubscriptionStatus";
import { SignatureExample } from "./components/pages/SignatureExample";
import { makeServerRequest } from "./utils/api/client";
import { signOut } from "./utils/aws/cognito";
import { useAuthUser } from "./utils/use-auth-user";
// OIDC callback é tratado pelo AuthProvider; sem componente dedicado

type UserStatus =
  | "new"
  | "draft"
  | "pending"
  | "approved"
  | "rejected";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [userStatus, setUserStatus] =
    useState<UserStatus>("new");
  const [currentPage, setCurrentPage] = useState("loading");
  const [userEmail, setUserEmail] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [triggeredLogin, setTriggeredLogin] = useState(false);

  const { userId, email, loading } = useAuthUser();

  // Debug: log auth state changes
  useEffect(() => {
    console.log('[App] Auth state:', { userId, email, loading, isAuthenticated, currentPage });
  }, [userId, email, loading, isAuthenticated, currentPage]);

  // Nenhuma tela intermediária em /callback — onSigninCallback já redireciona para a raiz

  // Check user status when authenticated
  useEffect(() => {
    if (userId) {
      console.log('[App] User authenticated:', userId);
      setIsAuthenticated(true);
      setUserEmail(email || '');
    } else if (!loading) {
      console.log('[App] Not authenticated, loading complete');
      setIsAuthenticated(false);
    }
  }, [userId, email, loading]);

  useEffect(() => {
    if (isAuthenticated && !isNewUser && userId) {
      checkUserStatus();
    }
  }, [isAuthenticated, isNewUser, userId]);

  // OIDC Bridge em main.tsx cuida do signinRedirect; aqui apenas exibimos loading

  const checkUserStatus = async () => {
    console.log('[App] Checking user status for:', userId);
    try {
      const data = await makeServerRequest(
        `/users/${userId}/subscriptions`,
        "GET",
      );
      console.log('[App] User subscriptions:', data);
      const subscriptions = data.subscriptions || [];

      if (subscriptions.length === 0) {
        console.log('[App] No subscriptions found, new user');
        setUserStatus("new");
        setCurrentPage("investor-type-selection");
      } else {
        // Get the most recent subscription
        const latest = subscriptions.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        )[0];

        // Normalize backend statuses to app routing statuses
        const rawStatus = (latest.status || 'new') as string;
        const normalized = rawStatus === 'signature_pending'
          ? 'pending'
          : rawStatus === 'signature_completed'
          ? 'pending'
          : (rawStatus as UserStatus);
        setUserStatus(normalized as UserStatus);
        console.log('[App] User status:', normalized);

        // Route based on status
        if (normalized === "approved") {
          console.log('[App] Routing to dashboard');
          setCurrentPage("dashboard");
        } else if (normalized === "draft" || normalized === "pending") {
          // Continue a subscription in progress in the form flow
          console.log('[App] Routing to subscription (continue flow)');
          setCurrentPage("subscription");
        } else if (normalized === "rejected") {
          console.log('[App] Routing to subscription-status (rejected)');
          setCurrentPage("subscription-status");
        } else {
          // Fallback: continue in the subscription flow instead of showing unknown status
          console.log('[App] Routing fallback to subscription');
          setCurrentPage("subscription");
        }
      }
    } catch (error) {
      console.error("[App] Error checking user status:", error);
      // If no subscription found, treat as new user
      setUserStatus("new");
      setCurrentPage("investor-type-selection");
    }
  };

  const handleLogin = (email: string) => {
    setUserEmail(email);
    setIsAuthenticated(true);
    setIsNewUser(false);
    // Status check will happen via useEffect
  };

  const handleSignup = () => {
    // In production, this would trigger Cognito signup flow
    // For now, we'll simulate going to subscription
    setIsNewUser(true);
    setIsAuthenticated(true);
    setUserStatus("new");
    setCurrentPage("subscription");
  };

  const handleLogout = async () => {
    try { await signOut(); } catch {}
    setIsAuthenticated(false);
    setIsNewUser(false);
    setUserEmail("");
    setUserStatus("new");
    setCurrentPage("loading");
  };

  const handleNavigate = (page: string) => {
    // Access control based on user status
    if (page === "dashboard" && userStatus !== "approved") {
      alert(
        "Você precisa ter sua subscrição aprovada para acessar o dashboard.",
      );
      return;
    }

    setCurrentPage(page);
    setIsSidebarOpen(false);
  };

  const handleMenuToggle = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleSubscriptionComplete = () => {
    setCurrentPage("confirmation");
    // After confirmation, check status again
    setTimeout(() => {
      setCurrentPage("subscription-status");
      checkUserStatus();
    }, 3000);
  };

  const handleContinueSubscription = () => {
    setCurrentPage("subscription");
  };

  // When not authenticated, show redirect screen
  if (!isAuthenticated) {
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mx-auto"></div>
            <p className="text-[#64748b]">Carregando autenticação...</p>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#64748b]">Redirecionando para login seguro...</p>
      </div>
    );
  }

  // Show loading while checking user status
  if (currentPage === "loading" && userId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mx-auto"></div>
          <p className="text-[#64748b]">Verificando status da conta...</p>
        </div>
      </div>
    );
  }

  // Subscription Status Page (no sidebar)
  if (currentPage === "subscription-status") {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex flex-col">
        <SubscriptionStatus
          onNavigate={handleNavigate}
          onContinueSubscription={handleContinueSubscription}
        />
        <Footer />
      </div>
    );
  }

  // Investor Type Selection Page (for new users)
  if (currentPage === "investor-type-selection") {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex flex-col">
        <InvestorTypeSelection
          onSelectType={() => {
            // Store investor type and proceed to subscription
            setCurrentPage("subscription");
          }}
        />
        <Footer />
      </div>
    );
  }

  // Subscription Page (no sidebar for new users or those continuing)
  if (currentPage === "subscription") {
    return (
      <div className="min-h-screen bg-[rgba(255,255,255,0.89)] flex flex-col">
        <Header
          userEmail={userEmail}
          onLogout={handleLogout}
          onMenuToggle={handleMenuToggle}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <SubscriptionExtended onComplete={handleSubscriptionComplete} />
        </main>
        <Footer />
      </div>
    );
  }

  // Confirmation Page (no sidebar)
  if (currentPage === "confirmation") {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex flex-col">
        <Confirmation
          onNavigate={(page) => {
            if (page === "dashboard") {
              // Redirect to status page instead
              setCurrentPage("subscription-status");
            } else {
              handleNavigate(page);
            }
          }}
        />
        <Footer />
      </div>
    );
  }

  // Main app with sidebar (only for approved users)
  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      {/* Sidebar */}
      <Sidebar
        activePage={currentPage}
        onNavigate={handleNavigate}
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
      />

      {/* Main Content */}
      <div className="lg:pl-[280px] min-h-screen flex flex-col">
        {/* Header */}
        <Header
          userEmail={userEmail}
          onLogout={handleLogout}
          onMenuToggle={handleMenuToggle}
        />

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {currentPage === "dashboard" &&
            userStatus === "approved" && (
              <Dashboard onNavigate={handleNavigate} />
            )}
          {currentPage === "documents" && <Documents />}
          {currentPage === "profile" && <Profile />}
          {currentPage === "support" && <Support />}
          {currentPage === "waiting" && (
            <Waiting onNavigate={handleNavigate} />
          )}
          {currentPage === "404" && (
            <Error404 onNavigate={handleNavigate} />
          )}
          {currentPage === "500" && (
            <Error500 onNavigate={handleNavigate} />
          )}
          {currentPage === "signature-example" && (
            <SignatureExample />
          )}
        </main>

        {/* Quick Navigation - Demo Only */}
        <QuickNav
          onNavigate={handleNavigate}
          currentPage={currentPage}
        />

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
