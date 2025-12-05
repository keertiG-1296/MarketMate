import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import NotificationBell from '../components/NotificationBell';
import MessageNotificationBadge from '../components/MessageNotificationBadge';

// Service codes matching the vendor services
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

interface ServiceRequest {
  id: number;
  service_code: string;
  description: string;
  pincode: string;
  location?: string;
  photo_url?: string;
  status: string;
  created_at: string;
  vendor_responses: VendorResponse[];
}

interface VendorResponse {
  id: number;
  status: string;
  price?: number;
  customer_decision?: string;
  created_at: string;
  vendor: {
    id: number;
    name: string;
    email: string;
    shop_name?: string;
    location?: string;
    phone?: string;
  };
}

const CustomerDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    service_code: '',
    description: '',
    pincode: '',
    location: ''
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch('http://localhost:8000/requests/customer', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://localhost:8000/requests/upload-photo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      
      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({ ...prev, photo_url: data.photo_url }));
        setSelectedFile(file);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.service_code || !formData.description || !formData.pincode) {
      alert('Please fill in all required fields');
      return;
    }
    
    try {
      console.log('Submitting request with data:', formData);
      
      const response = await fetch('http://localhost:8000/requests/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });
      
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Request created successfully:', result);
        
        setShowCreateForm(false);
        setFormData({ service_code: '', description: '', pincode: '', location: '' });
        setSelectedFile(null);
        fetchRequests();
        
        alert('Service request created successfully! Vendors matching your service and pincode will be notified.');
      } else {
        const errorData = await response.json();
        console.error('Server error:', errorData);
        alert(`Error creating request: ${errorData.detail || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error creating request:', error);
      alert('Error creating request. Please check your connection and try again.');
    }
  };

  const handleVendorDecision = async (responseId: number, decision: 'accepted' | 'rejected') => {
    try {
      const response = await fetch('http://localhost:8000/requests/customer/decision', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          response_id: responseId,
          decision
        })
      });
      
      if (response.ok) {
        fetchRequests();
        // Show success message
        alert(`Successfully ${decision} the vendor's offer!`);
      }
    } catch (error) {
      console.error('Error making decision:', error);
      alert('Error making decision. Please try again.');
    }
  };

  const getServiceName = (serviceCode: string) => {
    const service = SERVICES.find(s => s.code === serviceCode);
    return service ? `${service.code} - ${service.name}` : serviceCode;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">SESH</h1>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationBell />
              <button 
                onClick={() => navigate('/chat')} 
                className="btn-secondary flex items-center space-x-2 relative"
              >
                <span>💬</span>
                <span>Messages</span>
                <MessageNotificationBadge />
              </button>
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button onClick={logout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Customer Dashboard</h2>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary"
            >
              Create Service Request
            </button>
          </div>

          {/* Create Request Form */}
          {showCreateForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card mb-8"
            >
              <h3 className="text-xl font-semibold mb-4">Create New Service Request</h3>
              <form onSubmit={handleCreateRequest} className="space-y-4">
                <div>
                  <label className="form-label">Service Type *</label>
                  <select
                    value={formData.service_code}
                    onChange={(e) => setFormData({...formData, service_code: e.target.value})}
                    className="input-field"
                    required
                  >
                    <option value="">Select a service</option>
                    {SERVICES.map(service => (
                      <option key={service.code} value={service.code}>
                        {service.code} - {service.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="input-field"
                    rows={3}
                    placeholder="Describe the issue or service needed"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Pincode *</label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                    className="input-field"
                    placeholder="e.g., 580021"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Location (Optional)</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="input-field"
                    placeholder="e.g., Vidyanagar Hubli"
                  />
                </div>
                <div>
                  <label className="form-label">Device Photo (Optional)</label>
                  <div className="space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleFileUpload(file);
                        }
                      }}
                      className="input-field"
                      disabled={uploading}
                    />
                    {uploading && (
                      <p className="text-sm text-blue-600">Uploading...</p>
                    )}
                    {selectedFile && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-green-600">✓ {selectedFile.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFile(null);
                            setFormData(prev => ({ ...prev, photo_url: '' }));
                          }}
                          className="text-sm text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex space-x-4">
                  <button type="submit" className="btn-primary">
                    Create Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Service Requests */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-900">Your Service Requests</h3>
            {requests.map((request) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900">
                      {getServiceName(request.service_code)}
                    </h4>
                    <p className="text-gray-600">{request.description}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Pincode: {request.pincode} | Location: {request.location || 'Not specified'} | Status: {request.status}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    request.status === 'accepted' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {request.status}
                  </span>
                </div>

                {/* Device Photo */}
                {request.photo_url && (
                  <div className="mb-4">
                    <h5 className="font-medium text-gray-900 mb-2">Device Photo</h5>
                    <img
                      src={`http://localhost:8000${request.photo_url}`}
                      alt="Device"
                      className="max-w-xs rounded-lg shadow-md"
                      onError={(e) => {
                        console.error('Failed to load image:', request.photo_url);
                        e.currentTarget.style.display = 'none';
                      }}
                      onLoad={() => {
                        console.log('Image loaded successfully:', request.photo_url);
                      }}
                    />
                  </div>
                )}

                {/* Vendor Responses */}
                {request.vendor_responses.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-gray-900 mb-3">Vendor Responses</h5>
                    <div className="space-y-3">
                      {request.vendor_responses.map((response) => (
                        <div key={response.id} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{response.vendor.name}</p>
                              {response.vendor.shop_name && (
                                <p className="text-sm text-gray-700 font-semibold">Shop: {response.vendor.shop_name}</p>
                              )}
                              {response.vendor.location && (
                                <p className="text-sm text-gray-600">Location: {response.vendor.location}</p>
                              )}
                              {response.vendor.phone && (
                                <p className="text-sm text-gray-600">Phone: {response.vendor.phone}</p>
                              )}
                              <p className="text-sm text-gray-600">{response.vendor.email}</p>
                              <p className={`text-sm font-medium ${
                                response.status === 'accepted' ? 'text-green-600' : 'text-red-600'
                              }`}>
                                Vendor Response: {response.status}
                              </p>
                              {response.price && (
                                <p className="text-lg font-semibold text-green-600">
                                  ₹{response.price}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col space-y-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                response.status === 'accepted' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                Vendor: {response.status}
                              </span>
                              {response.customer_decision ? (
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  response.customer_decision === 'accepted' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  You: {response.customer_decision}
                                </span>
                              ) : response.status === 'accepted' ? (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleVendorDecision(response.id, 'accepted')}
                                    className="btn-success text-sm"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={() => handleVendorDecision(response.id, 'rejected')}
                                    className="btn-danger text-sm"
                                  >
                                    Reject
                                  </button>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CustomerDashboard; 