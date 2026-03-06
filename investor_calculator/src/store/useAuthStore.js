import { create } from 'zustand';

const useAuthStore = create((set,get) => ({
  // Check if token already exists in local storage
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,

  // Login Action
  login: async (phoneNumber, password) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`https://monki.gauravsinghbisht.shop/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Token ko Local Storage aur Store dono mein save karein
        localStorage.setItem('token', data.token);
        set({ token: data.token, loading: false });
        return { success: true };
      } else {
        set({ error: data.message || 'Login failed', loading: false });
        return { success: false, message: data.message };
      }
    } catch (err) {
      set({ error: 'Server error. Please try again.', loading: false });
      return { success: false, message: 'Server error' };
    }
  },

  // Logout Action
  logout: () => {
    localStorage.removeItem('token');
    set({ token: null });
  },
  
changePassword: async (passwordData) => {
  set({ loading: true, error: null });
  const { token } = get();

  try {
    const response = await fetch(`https://monki.gauravsinghbisht.shop/api/user/change-password`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      // Explicitly pick only the 3 fields the backend wants
      body: JSON.stringify({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
        confirm_new_password: passwordData.confirm_new_password
      }),
    });

    const data = await response.json();

    if (response.ok) {
      set({ loading: false });
      return { success: true };
    } else {
      // LOG THE ACTUAL SERVER MESSAGE TO CONSOLE
      console.error("Server Error Response:", data);
      
      // If the backend sends an error list or a specific message, show it
      const errorMessage = data.message || data.error || "Validation failed";
      set({ error: errorMessage, loading: false });
      return { success: false };
    }
  } catch (err) {
    console.error("Fetch Error:", err);
    set({ error: 'Server error. Please try again.', loading: false });
    return { success: false };
  }
},
makeDeposit: async (planName, amount) => {
    set({ loading: true, error: null });
    const { token } = get();

    try {
      const response = await fetch(`https://monki.gauravsinghbisht.shop/api/user/deposit`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          plan_name: planName,
          amount: Number(amount),
        }),
      });
      console.log(response,'try completed');

      const data = await response.json();

      if (response.ok) {
        set({ loading: false });
        return { success: true, message: data.message };
      } else {
        set({ error: data.message || 'Deposit request failed', loading: false });
        return { success: false };
      }
    } catch (err) {
      set({ error: 'Server error. Please try again.', loading: false });
      return { success: false };
    }
},
// useAuthStore.js mein actions ke andar add karein
fetchInvestments: async () => {
    const { token } = get();
    try {
      const response = await fetch(`https://monki.gauravsinghbisht.shop/api/user/investments`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        return { success: true, data: data.investments };
      }
      return { success: false };
    } catch (err) {
      return { success: false };
    }
},
// useAuthStore.js mein add karein
requestWithdrawal: async (investmentId, amount) => {
    set({ loading: true, error: null });
    const { token } = get();
    try {
      const response = await fetch(`https://monki.gauravsinghbisht.shop/api/user/withdraw`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          investment_id: Number(investmentId),
          amount: Number(amount),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        set({ loading: false });
        return { success: true, message: data.message };
      } else {
        set({ error: data.message || 'Withdrawal failed', loading: false });
        return { success: false };
      }
    } catch (err) {
      set({ error: 'Server error', loading: false });
      return { success: false };
    }
},
  // Helper to clear errors when switching pages
  clearAuthError: () => set({ error: null })
}));

export default useAuthStore;