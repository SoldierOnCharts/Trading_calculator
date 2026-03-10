import { useEffect } from "react";
import useAppStore from "./store/useAppStore";
import useAuthStore from "./store/useAuthStore";
import Navbar from "./component/layout/NavBar";
import SplashScreen from "./component/pages/SplashScreen";
import Login from "./component/pages/Login";
import Dashboard from "./component/pages/Dashboard";
import Withdraw from "./component/pages/Withdraw";
import Deposit from "./component/pages/Deposit";
import ManagePassword from "./component/pages/ManagePassword";
import PlanSelection from "./component/pages/PlanSelection";
import OnboardingForm from "./component/pages/OnBoardingForm";
import AdminPanel from "./admin/AdminPanel";

const App = () => {
  const { token } = useAuthStore();
  const { step, setStep, user, setUser } = useAppStore();

 useEffect(() => {
  const path = window.location.pathname;

  if (path === "/admin" && step !== "admin") {
    setStep("admin");
    return;
  }

  // If token exists but user not loaded
  if (token && !user) {
    setUser({ name: "Investor", balance: "please try later" });
  }

  // Logged in → redirect away from public pages
  if (token && ["login", "splash", "plan"].includes(step)) {
    setStep("dashboard");
    return;
  }

  // Not logged in → block private pages
  if (!token && !["login", "splash", "plan", "form"].includes(step)) {
    setStep("plan");
    return;
  }
}, [token, user]);
  // CHANGE HERE: onComplete leads to 'plan' instead of 'login'
  if (step === "splash") {
    return (
      <SplashScreen onComplete={() => setStep(token ? "dashboard" : "plan")} />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {step !== "admin" && (
        <Navbar
          showBack={[
            "withdraw",
            "manage_pass",
            "form",
            "deposit",
            "plan",
          ].includes(step)}
          onBack={() => {
            if (["withdraw", "manage_pass", "deposit"].includes(step))
              setStep("dashboard");
            if (step === "form") setStep("plan");
            if (step === "plan") setStep("login");
          }}
        />
      )}

      <main className="pt-24 pb-12  flex justify-center items-start">
        <div className={`w-full transition-all duration-500 ${step === 'plan' ? ' ' : 'max-w-lg px-4'}`}>
          {/* Public Flow */}
          {step === "plan" && <PlanSelection />}
          {step === "form" && <OnboardingForm />}

          {step === "admin" && <AdminPanel />}

          {step === "login" && <Login onRegister={() => setStep("plan")} />}

          {/* Private Flow (Requires Token) */}
          {step === "dashboard" && user && (
            <Dashboard
              onWithdraw={() => setStep("withdraw")}
              onDeposit={() => setStep("deposit")}
            />
          )}

          {step === "deposit" && (
            <Deposit
              balance={user?.balance}
              onBack={() => setStep("dashboard")}
            />
          )}

          {step === "withdraw" && (
            <Withdraw
              balance={user?.balance}
              onBack={() => setStep("dashboard")}
            />
          )}

          {step === "manage_pass" && (
            <ManagePassword onBack={() => setStep("dashboard")} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
