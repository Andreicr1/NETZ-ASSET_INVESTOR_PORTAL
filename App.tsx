import { Sidebar } from "./components/ui/sidebar";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { QuickNav } from "./components/QuickNav";
import { Dashboard } from "./components/pages/Dashboard";
import { SubscriptionExtended } from "./components/pages/SubscriptionExtended";
import { Documents } from "./components/pages/Documents";
import { Profile } from "./components/pages/Profile";
import { Support } from "./components/pages/Support";
import { Confirmation } from "./components/pages/Confirmation";
import { Error404 } from "./components/pages/Error404";
import { Error500 } from "./components/pages/Error500";
import { Waiting } from "./components/pages/Waiting";
import { InvestorTypeSelection } from "./components/pages/InvestorTypeSelection";
import { SubscriptionStatus } from "./components/pages/SubscriptionStatus";
import { SignatureExample } from "./components/pages/SignatureExample";
import { useAppFlow } from "./hooks/use-app-flow";
import { SignedOut } from "./components/pages/SignedOut";

export default function App() {
  const {
    currentPage,
    userEmail,
    userStatus,
    isAuthenticated,
    isSidebarOpen,
    isBusy,
    navigate,
    toggleSidebar,
    closeSidebar,
    continueSubscription,
    completeSubscription,
    logout,
  } = useAppFlow();

  if (!isAuthenticated || currentPage === "loading" || isBusy) {
    const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
    if (pathname === "/signed-out") {
      return <SignedOut />;
    }
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mx-auto" />
          <p className="text-[#64748b]">Verificando status da conta...</p>
        </div>
      </div>
    );
  }

  if (currentPage === "subscription-status") {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex flex-col">
        <SubscriptionStatus
          onNavigate={navigate}
          onContinueSubscription={continueSubscription}
        />
        <Footer />
      </div>
    );
  }

  if (currentPage === "investor-type-selection") {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex flex-col">
        <InvestorTypeSelection onSelectType={() => navigate("subscription")} />
        <Footer />
      </div>
    );
  }

  if (currentPage === "subscription") {
    return (
      <div className="min-h-screen bg-white/90 flex flex-col">
        <Header
          userEmail={userEmail}
          onLogout={logout}
          onMenuToggle={toggleSidebar}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <SubscriptionExtended onComplete={completeSubscription} />
        </main>
        <Footer />
      </div>
    );
  }

  if (currentPage === "confirmation") {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex flex-col">
        <Confirmation
          onNavigate={(page) => {
            if (page === "dashboard") {
              navigate("subscription-status");
            } else {
              navigate(page);
            }
          }}
        />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <Sidebar
        activePage={currentPage}
        onNavigate={navigate}
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      <div className="lg:pl-[280px] min-h-screen flex flex-col">
        <Header
          userEmail={userEmail}
          onLogout={logout}
          onMenuToggle={toggleSidebar}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {currentPage === "dashboard" && userStatus === "approved" && (
            <Dashboard onNavigate={navigate} />
          )}
          {currentPage === "documents" && <Documents />}
          {currentPage === "profile" && <Profile />}
          {currentPage === "support" && <Support />}
          {currentPage === "waiting" && <Waiting onNavigate={navigate} />}
          {currentPage === "404" && <Error404 onNavigate={navigate} />}
          {currentPage === "500" && <Error500 onNavigate={navigate} />}
          {currentPage === "signature-example" && <SignatureExample />}
        </main>

        <QuickNav onNavigate={navigate} currentPage={currentPage} />
        <Footer />
      </div>
    </div>
  );
}
