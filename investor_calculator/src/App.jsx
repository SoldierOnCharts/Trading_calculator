import { useEffect } from 'react';
import useAppStore from './store/useAppStore';
import useAuthStore from './store/useAuthStore';
import Navbar from './component/layout/NavBar';
import SplashScreen from './component/pages/SplashScreen';
import Login from './component/pages/Login';
import Dashboard from './component/pages/Dashboard';
import Withdraw from './component/pages/Withdraw';
import Deposit from './component/pages/Deposit';
import ManagePassword from './component/pages/ManagePassword';
import PlanSelection from './component/pages/PlanSelection';
import OnboardingForm from './component/pages/OnBoardingForm';

const App = () => {
  const { token } = useAuthStore();
  const { step, setStep, user, setUser } = useAppStore();

  useEffect(() => {
    // CRITICAL FIX: If token exists, ensure user is not null
    if (token && !user) {
      setUser({ name: "Investor", balance: 500328.77 }); 
    }

    // Auto-redirect to dashboard if logged in
    if (token && (step === 'login' || step === 'splash')) {
      setStep('dashboard');
    }

    // Protection: If no token, don't allow dashboard or private pages
    if (!token && !['login', 'splash', 'plan', 'form'].includes(step)) {
        setStep('login');
    }
  }, [token, user, step, setStep, setUser]);

  if (step === 'splash') {
    return <SplashScreen onComplete={() => setStep(token ? 'dashboard' : 'login')} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar 
        showBack={['withdraw', 'manage_pass', 'form', 'deposit', 'plan'].includes(step)}
        onBack={() => {
            if (['withdraw', 'manage_pass', 'deposit', 'plan'].includes(step)) setStep('dashboard');
            if (step === 'form') setStep('plan');
        }}
      />

      <main className="pt-24 pb-12 px-4 flex justify-center">
        <div className="w-full max-w-lg">
          {step === 'login' && <Login onRegister={() => setStep('plan')} />}
          {step === 'plan' && <PlanSelection />}
          {step === 'form' && <OnboardingForm />}
          
          {/* Dashboard only shows if step is dashboard AND user data exists */}
          {step === 'dashboard' && user && (
            <Dashboard 
              user={user} 
              onWithdraw={() => setStep('withdraw')} 
              onDeposit={() => setStep('deposit')} 
            />
          )}

          {step === 'deposit' && <Deposit balance={user?.balance} onBack={() => setStep('dashboard')} />}
          {step === 'withdraw' && <Withdraw balance={user?.balance} onBack={() => setStep('dashboard')} />}
          {step === 'manage_pass' && <ManagePassword onBack={() => setStep('dashboard')} />}
        </div>
      </main>
    </div>
  );
};

export default App;