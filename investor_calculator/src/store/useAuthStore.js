import { create } from 'zustand';

const useAuthStore = create((set,get) => ({
  // Check if token already exists in local storage
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,

  user: JSON.parse(localStorage.getItem('user')) || null, 
  // Login Action
 login: async (phoneNumber, password) => {
  set({ loading: true, error: null });

  try {
    const response = await fetch(`https://monki.gauravsinghbisht.shop/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone_number: phoneNumber, password: password }),
    });

    const data = await response.json();

    // Guard Clause 1: Server errors pakdo aur wahi se return ho jao
    if (!response.ok) {
      const msg = response.status === 400 
        ? "Wrong phone number or password." 
        : (data.message || "Server error occurred");
        
      set({ error: msg, loading: false });
      return { success: false, message: msg };
    }

    // Happy Path (Successful Logic): Niche ka code bina kisi 'else' ke chalega
    localStorage.setItem('token', data.token);
    set({ token: data.token, loading: false, error: null });
    
    // Optional: Profile fetch trigger
    await get().fetchUserProfile?.(); 

    return { success: true };

  } catch (err) {
    // Guard Clause 2: Network/Internet errors handle karo
    const networkMsg = "Check your internet connection.";
    set({ error: networkMsg, loading: false });
    return { success: false, message: networkMsg };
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

fetchUserProfile: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const response = await fetch(`https://monki.gauravsinghbisht.shop/api/user/profile`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      console.log(response);
      if (response.ok) {
        // Save to state and localStorage
        set({ user: data.user });
        localStorage.setItem('user', JSON.stringify(data.user));
        return { success: true, data: data.user };
      }
    } catch (err) {
      return { success: false };
    }
  },


fetchRequestHistory: async (page = 1) => {
    set({ loading: true });
    const { token } = get();
    try {
        const response = await fetch(`https://monki.gauravsinghbisht.shop/api/user/requests?page=${page}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
            set({ 
                userRequests: data.pending_requests, 
                userHistory: data.history,
                pagination: data.pagination,
                loading: false 
            });
            return { success: true };
        }
        set({ loading: false });
        return { success: false };
    } catch (err) {
        set({ loading: false });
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





// Add these inside your useAuthStore create block
adminToken: localStorage.getItem('adminToken') || null,

adminLogin: async (username, password) => {
    set({ loading: true });
    try {
        const response = await fetch(`https://monki.gauravsinghbisht.shop/api/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('adminToken', data.token);
            set({ adminToken: data.token, loading: false });
            return { success: true };
        }
        set({ error: data.message, loading: false });
        return { success: false };
    } catch (err) {
        set({ error: "Server Error", loading: false });
        return { success: false };
    }
},

fetchAdminRequests: async () => {
    const { adminToken } = get();
    try {
        const response = await fetch(`https://monki.gauravsinghbisht.shop/api/admin/requests`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const data = await response.json();
        return { success: true, data: data.pending_requests };
    } catch (err) { return { success: false }; }
},

resolveRequest: async (requestId) => {
    const { adminToken } = get();
      console.log("Resolving Request ID:", requestId);
      console.log(adminToken)
    try {
        const response = await fetch(`https://monki.gauravsinghbisht.shop/api/admin/requests/${requestId}/resolve`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json' },
            body: JSON.stringify({ action: "approve" }) 
        });
        return response.ok;
    } catch (err) { return false; }
},

fetchPotentialUsers: async () => {
    const { adminToken } = get();
    try {
        const response = await fetch(`https://monki.gauravsinghbisht.shop/api/admin/potential-users`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const data = await response.json();
        return { success: true, data: data.potential_users };
    } catch (err) { return { success: false }; }
},

createActualUser: async (potentialId, password) => {
    const { adminToken } = get();
    try {
        const response = await fetch(`https://monki.gauravsinghbisht.shop/api/admin/create-user`, {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${adminToken}`,
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ potential_user_id: potentialId, default_password: password })
        });
        return response.ok;
    } catch (err) { return false; }
},


  // Helper to clear errors when switching pages
  clearAuthError: () => set({ error: null })
}));

export default useAuthStore;