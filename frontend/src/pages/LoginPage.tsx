import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const SERVICES = [
  { code: "ES01", name: "Switch & Socket Installation" },
  { code: "ES02", name: "Light/Fan Installation & Repair" },
  { code: "ES03", name: "MCB & Fuse Replacement" },
  { code: "ES04", name: "Complete House Wiring" },
  { code: "ES05", name: "Inverter Installation & Maintenance" },
  { code: "ES06", name: "UPS Installation & Servicing" },
  { code: "ES07", name: "Geyser Installation & Repair" },
  { code: "ES08", name: "Kitchen Chimney Electrical Connection" },
  { code: "ES09", name: "Home Electrical Inspection & Safety Check" },
  { code: "ES10", name: "DB (Distribution Board) Repair & Installation" },
  { code: "ES11", name: "Smart Home Setup (Alexa/Google Integration)" },
  { code: "ES12", name: "Earthing & Grounding" },
  { code: "ES13", name: "Load Capacity Analysis" },
  { code: "ES14", name: "Generator Wiring (for Backup)" },
  { code: "ES15", name: "Appliance Fuse/Wire Repair (AC, Fridge, etc.)" },
  { code: "ES16", name: "Phase Conversion (Single <-> Three Phase)" },
  { code: "ES17", name: "Office/Commercial Wiring" },
  { code: "ES18", name: "Industrial Machinery Electrical Setup" },
  { code: "ES19", name: "Panel Board Maintenance" },
  { code: "ES20", name: "Surge Protection Device Installation" }
];

const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [userType, setUserType] = useState<'customer' | 'vendor' | 'admin'>('customer');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    location: '',
    pincode: '',
    phone: '',
    shop_name: '',
    services: [] as string[]
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        // Handle signup
        let endpoint = '';
        if (userType === 'customer') endpoint = '/auth/customer/signup';
        else if (userType === 'vendor') endpoint = '/auth/vendor/signup';
        else if (userType === 'admin') endpoint = '/auth/admin/signup';
        let payload: any = { ...formData };
        if (userType !== 'vendor') {
          // Remove services for customer/admin
          const { services, ...rest } = payload;
          payload = rest;
        }
        if (userType !== 'vendor') {
          // Remove shop_name for customer/admin
          const { shop_name, ...rest } = payload;
          payload = rest;
        }
        const response = await fetch(`http://localhost:8000${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Registration failed');
        }
        
        const data = await response.json();
        // Auto-login after signup
        await login(formData.email, formData.password);
      }
      // Redirect based on user role - this will be handled by the AuthContext
    } catch (error: any) {
      setError(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions, o => o.value);
    setFormData(f => ({ ...f, services: selected }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8"
      >
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {isLogin ? 'Sign in to your account' : 'Join SESH today'}
          </p>
        </div>

        <div className="card">
          {!isLogin && (
            <div className="mb-6">
              <label className="form-label">Account Type</label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setUserType('customer')}
                  className={`flex-1 py-2 px-4 rounded-lg border ${
                    userType === 'customer'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 bg-white text-gray-700'
                  }`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setUserType('vendor')}
                  className={`flex-1 py-2 px-4 rounded-lg border ${
                    userType === 'vendor'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 bg-white text-gray-700'
                  }`}
                >
                  Vendor
                </button>
                <button
                  type="button"
                  onClick={() => setUserType('admin')}
                  className={`flex-1 py-2 px-4 rounded-lg border ${
                    userType === 'admin'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 bg-white text-gray-700'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="input-field"
              />
            </div>

            <div>
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="input-field"
              />
            </div>

            {!isLogin && (
              <>
                <div>
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                    placeholder="e.g., Vidyanagar Hubli"
                  />
                </div>
                <div>
                  <label className="form-label">Pincode</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                    placeholder="e.g., 580021"
                  />
                </div>
                <div>
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                    placeholder="e.g., 9876543210"
                  />
                </div>
                {userType === 'vendor' && (
                  <>
                    <div>
                      <label className="form-label">Shop Name</label>
                      <input
                        type="text"
                        name="shop_name"
                        value={formData.shop_name}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                        placeholder="e.g., SESH Electronics Hub"
                      />
                    </div>
                    <div>
                      <label className="form-label">Services (select multiple)</label>
                      <select
                        name="services"
                        multiple
                        value={formData.services}
                        onChange={handleServiceChange}
                        required
                        className="input-field"
                        style={{ height: 120 }}
                      >
                        {SERVICES.map(service => (
                          <option key={service.code} value={service.code}>
                            {service.code} - {service.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3"
            >
              {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary-600 hover:text-primary-500 text-sm"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage; 