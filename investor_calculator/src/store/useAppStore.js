import { create } from 'zustand';

const useAppStore = create((set) => ({
  step: 'splash', 
  selectedPlan: "Starter Plan",
  investAmount: 1000,
  user: null, // Initialized as null

  setStep: (newStep) => set({ step: newStep }),
  setUser: (userData) => set({ user: userData }),
  setInvestment: (plan, amount) => set({ 
    selectedPlan: plan, 
    investAmount: amount 
  }),
  resetStore: () => set({ 
    step: 'login', 
    selectedPlan: 'Starter Plan', 
    investAmount: 1000, 
    user: null 
  }),
}));

export default useAppStore;