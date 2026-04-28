
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/UI';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, signup, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [signupForm, setSignupForm] = useState({ 
    username: '', 
    password: '',
    phone_number: '', 
    address_street: '', 
    address_city: '', 
    address_state: '', 
    country_id: '',
    port_id: ''
  });

  const [countries, setCountries] = useState<any[]>([]);
  const [ports, setPorts] = useState<any[]>([]);

  useEffect(() => {
    import('../services/apiClient').then(({ api }) => {
      api.get<any[]>('/countries').then(data => setCountries(data)).catch(() => {});
      api.get<any[]>('/ports').then(data => setPorts(data)).catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (user) {
      if (user.role === 'Admin') navigate('/admin');
      else if (user.role === 'Customs Agent') navigate('/agent-dashboard');
      else if (user.role === 'Customer') navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const success = await login(loginForm.username, loginForm.password);
    if (!success) {
      setError('Invalid username or password.');
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const success = await signup(signupForm);
    if (!success) {
      setError('Signup failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex flex-col items-end justify-center p-8 md:p-20 relative" style={{ backgroundImage: "url('/ship.png')" }}>
      {/* Overlay for better readability without blur */}
      <div className="absolute inset-0 bg-black/20"></div>
      
      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex p-1 bg-white/10 rounded-2xl shadow-2xl mb-4 border border-white/20">
             <img src="/icon.png" alt="GlobalTradeOS Logo" className="w-20 h-20 object-contain drop-shadow-lg" />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight drop-shadow-md">GlobalTradeOS</h1>
          <p className="text-white/80 font-medium mt-2 drop-shadow-sm">Precision Trade & Logistics Management</p>
        </div>

        <div className="bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-8 border border-gray-100">
          <div className="flex bg-gray-100/50 p-1 rounded-2xl mb-8 border border-gray-200">
            <button 
              onClick={() => setIsSignUp(false)}
              className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${!isSignUp ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setIsSignUp(true)}
              className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${isSignUp ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Sign Up
            </button>
          </div>

          {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl flex items-center shadow-sm">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>
            {error}
          </div>}
          
          {!isSignUp ? (
            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Username</label>
                <input 
                  type="text" 
                  value={loginForm.username}
                  onChange={e => setLoginForm({...loginForm, username: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your username"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                <input 
                  type="password" 
                  value={loginForm.password}
                  onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
              <Button 
                type="submit" 
                variant="primary" 
                className="w-full py-4 text-lg shadow-xl shadow-slate-900/20 bg-slate-900 hover:bg-slate-800"
                disabled={loading}
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleSignup}>
              <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">Company Username</label>
                    <input 
                      type="text" 
                      value={signupForm.username}
                      onChange={e => setSignupForm({...signupForm, username: e.target.value})}
                      className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none"
                      placeholder="Company Name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">Password</label>
                    <input 
                      type="password" 
                      value={signupForm.password}
                      onChange={e => setSignupForm({...signupForm, password: e.target.value})}
                      className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none"
                      placeholder="Create a password"
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">Contact Phone</label>
                    <input 
                      type="text" 
                      value={signupForm.phone_number}
                      onChange={e => setSignupForm({...signupForm, phone_number: e.target.value})}
                      className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none"
                      placeholder="+1 234 567 890"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">City</label>
                      <input 
                        type="text" 
                        value={signupForm.address_city}
                        onChange={e => setSignupForm({...signupForm, address_city: e.target.value})}
                        className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none"
                        placeholder="City"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">State/Region</label>
                      <input 
                        type="text" 
                        value={signupForm.address_state}
                        onChange={e => setSignupForm({...signupForm, address_state: e.target.value})}
                        className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none"
                        placeholder="State"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">Country</label>
                    <select 
                      value={signupForm.country_id}
                      onChange={e => setSignupForm({...signupForm, country_id: e.target.value})}
                      className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none bg-white"
                      required
                    >
                      <option value="">Select a country</option>
                      {countries.map(c => (
                        <option key={c.countryId} value={c.countryId}>{c.countryName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">Base Port (Optional)</label>
                      <select 
                        value={signupForm.port_id}
                        onChange={e => setSignupForm({...signupForm, port_id: e.target.value})}
                        className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none bg-white"
                      >
                        <option value="">Select Base Port</option>
                        {ports.map(p => (
                          <option key={p.portId} value={p.portId}>{p.portName}</option>
                        ))}
                      </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-widest">Street Address</label>
                    <input 
                      type="text" 
                      value={signupForm.address_street}
                      onChange={e => setSignupForm({...signupForm, address_street: e.target.value})}
                      className="w-full px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1E3A8A] outline-none"
                      placeholder="Address"
                      required
                    />
                  </div>
                </div>
              </div>
              <Button 
                type="submit" 
                variant="primary" 
                className="w-full py-4 text-lg shadow-xl shadow-slate-900/20 bg-slate-900 hover:bg-slate-800 mt-4"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>
          )}
        </div>
        <p className="text-center mt-8 text-sm text-white/70 drop-shadow-sm font-medium">
          {isSignUp ? 'By signing up, you agree to our Trade Compliance Terms.' : 'Secure Cross-Border Trade Network v2.5.0'}
        </p>
      </div>
    </div>
  );
};

export default Login;
