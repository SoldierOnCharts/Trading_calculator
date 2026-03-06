import React, { useState } from 'react';
import useAppStore from '../../store/useAppStore';

const OnboardingForm = ({ onTermsClick }) => {
  // 1. Get data from Zustand store
  const { investAmount, selectedPlan, setStep } = useAppStore();
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // 2. Add the missing errors state
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '', 
    phone: '',
    email: '', 
    address: '',
    pan: '', 
    aadhaar: ''
  });

  const [checks, setChecks] = useState({ 
    risk: false, profit: false, loss: false, voluntary: false, declaration: false 
  });

  // 3. Updated Validation Logic to include error state check
  const isFormValid = 
    Object.values(formData).every(val => val.trim() !== '') && 
    Object.values(checks).every(val => val === true) &&
    Object.values(errors).every(err => !err); // Ensure no red error messages exist

  const validate = (name, value) => {
    let error = "";
    if (!value) {
      error = "This field is required";
    } else {
      if (name === 'email' && !/\S+@\S+\.\S+/.test(value)) error = "Invalid email address";
      if (name === 'phone' && !/^\d{10}$/.test(value)) error = "Enter a valid 10-digit number";
      if (name === 'pan' && !/[A-Z]{5}[0-9]{4}[A-Z]{1}/.test(value.toUpperCase())) error = "Invalid PAN format (e.g. ABCDE1234F)";
      if (name === 'aadhaar' && !/^\d{12}$/.test(value)) error = "Enter a valid 12-digit Aadhaar";
    }
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const val = name === 'pan' ? value.toUpperCase() : value;
    setFormData(prev => ({ ...prev, [name]: val }));
    validate(name, val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    const apiData = {
      full_name: formData.fullName,
      dob: formData.dob,
      phone_number: formData.phone,
      email: formData.email,
      address: formData.address,
      pan_number: formData.pan,
      aadhaar_number: formData.aadhaar,
      plan_selected: selectedPlan,
      amount_willing_to_invest: Number(investAmount)
    };

    try {
      const response = await fetch(`https://monki.gauravsinghbisht.shop/api/potential-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiData),
      });

      if (response.ok) {
        setShowSuccess(true);
      } else {
        alert("Submission failed. Please check details.");
      }
    } catch (error) {
      console.error("API Error:", error);
      alert("Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (name) => `w-full p-3 rounded-xl border transition-all outline-none text-slate-600 ${
    errors[name] ? "border-red-500 focus:ring-2 focus:ring-red-200" : "border-gray-200 focus:ring-2 focus:ring-emerald-500"
  }`;
  
  const labelClass = "text-sm font-bold text-slate-700 block mb-1 mt-4";
  const errorClass = "text-xs text-red-500 mt-1 font-medium";

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="space-y-2 animate-in fade-in duration-500">
        <h2 className="text-2xl font-black text-slate-900 mb-6 text-center">Investor Onboarding Form</h2>
        
        <div className="space-y-4">
          <h3 className="font-bold text-lg border-b pb-2 text-emerald-800">Personal Details</h3>
          
          <div>
            <label className={labelClass}>Full Name</label>
            <input name="fullName" className={inputClass('fullName')} placeholder="As per govt ID" onChange={handleChange} />
            {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Date of Birth</label>
                <input name="dob" type="date" className={inputClass('dob')} onChange={handleChange} />
                {errors.dob && <p className={errorClass}>{errors.dob}</p>}
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input name="phone" type="tel" maxLength="10" className={inputClass('phone')} placeholder="10-digit mobile" onChange={handleChange} />
                {errors.phone && <p className={errorClass}>{errors.phone}</p>}
              </div>
            </div>

            <label className={labelClass}>Email Address</label>
            <input name="email" type="email" className={inputClass('email')} placeholder="your@email.com" onChange={handleChange} />
            {errors.email && <p className={errorClass}>{errors.email}</p>}

            <label className={labelClass}>Residential Address</label>
            <textarea name="address" rows="2" className={inputClass('address')} placeholder="Full Address" onChange={handleChange}></textarea>
            {errors.address && <p className={errorClass}>{errors.address}</p>}
          </div>

          <h3 className="font-bold text-lg border-b pb-2 pt-4 text-emerald-800">Identity Verification</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>PAN Number</label>
              <input name="pan" maxLength="10" className={inputClass('pan')} placeholder="ABCDE1234F" onChange={handleChange} value={formData.pan} />
              {errors.pan && <p className={errorClass}>{errors.pan}</p>}
            </div>
            <div>
              <label className={labelClass}>Aadhaar Number</label>
              <input name="aadhaar" maxLength="12" className={inputClass('aadhaar')} placeholder="12-digit number" onChange={handleChange} />
              {errors.aadhaar && <p className={errorClass}>{errors.aadhaar}</p>}
            </div>
          </div>
          
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 my-6 flex justify-between items-center">
             <div>
                <p className="text-xs text-emerald-700 font-bold uppercase tracking-wider">Allocated Capital</p>
                {/* Fixed Variable name from amount to investAmount */}
                <p className="text-xl font-black text-emerald-900">₹{Number(investAmount).toLocaleString('en-IN')}</p>
             </div>
             <div className="text-right">
                <p className="text-[10px] text-emerald-600 font-bold uppercase">Allocation Date</p>
                <p className="text-sm font-bold text-emerald-900">{new Date().toLocaleDateString('en-IN')}</p>
             </div>
          </div>

          <h3 className="font-bold text-lg border-b pb-2 pt-4 text-emerald-800">Financial Understanding</h3>
          <div className="space-y-3">
              {[
                  {id: 'risk', text: 'I understand that trading involves financial risk.'},
                  {id: 'profit', text: 'I understand that profits are not guaranteed.'},
                  {id: 'loss', text: 'I understand that loss of capital is possible.'},
                  {id: 'voluntary', text: 'I voluntarily allocate funds for participation.'}
              ].map((item) => (
              <label key={item.id} className="flex gap-3 items-center cursor-pointer p-3 rounded-xl border border-transparent hover:bg-slate-50 transition-colors">
                  <input type="checkbox" className="w-5 h-5 rounded accent-emerald-600" onChange={e => setChecks({...checks, [item.id]: e.target.checked})} />
                  <span className="text-sm text-gray-600 leading-tight">{item.text}</span>
              </label>
              ))}
          </div>

          <div className="pt-6 border-t mt-6">
            <label className="flex gap-3 items-start cursor-pointer group">
              <input type="checkbox" className="mt-1 w-5 h-5 rounded accent-emerald-600" onChange={e => setChecks({...checks, declaration: e.target.checked})} />
              <span className="text-sm text-gray-700 font-medium leading-relaxed">
                I confirm that all information provided is true. By submitting, you agree to our 
                <button type="button" onClick={onTermsClick} className="text-emerald-600 underline ml-1 font-bold hover:text-emerald-700">Terms and Conditions</button>
              </span>
            </label>
          </div>
        </div>

        <div className="pt-4">
          {!isFormValid && (
              <p className="text-center text-[10px] text-gray-400 mb-2 uppercase font-bold tracking-widest">
                  Please complete all fields & checkboxes to enable
              </p>
          )}
          <button 
              type="submit"
              disabled={!isFormValid || loading}
              className={`w-full py-4 rounded-2xl font-black text-lg shadow-lg transition-all duration-300 transform ${
              isFormValid && !loading
                  ? 'bg-[#0a261a] text-white hover:scale-[1.02] active:scale-95 hover:shadow-emerald-900/20' 
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed grayscale'
              }`}
          >
              {loading ? "Submitting..." : "Digitally Sign & Submit"}
          </button>
        </div>
      </form>

      {/* Success Popup */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] p-10 max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
            <h3 className="text-2xl font-black mb-4">Request Received</h3>
            <p className="text-gray-600 leading-relaxed mb-8">
              We received your request. We will contact you within a few hours.
            </p>
            <button 
              onClick={() => setStep('login')}
              className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-bold"
            >
              Return to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingForm;