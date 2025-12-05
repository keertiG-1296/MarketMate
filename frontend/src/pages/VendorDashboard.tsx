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
  customer: {
    id: number;
    name: string;
    email: string;
    location?: string;
    phone?: string;
  };
}

interface VendorResponse {
  id: number;
  request_id: number;
  status: string;
  price?: number;
  customer_decision?: string;
  created_at: string;
  request: {
    id: number;
    service_code: string;
    description: string;
    pincode: string;
    location?: string;
    photo_url?: string;
    status: string;
    customer: {
      id: number;
      name: string;
      email: string;
    };
  };
}

const VendorDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [vendorResponses, setVendorResponses] = useState<VendorResponse[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [responseData, setResponseData] = useState({
    status: 'accepted' as 'accepted' | 'rejected',
    price: ''
  });

  useEffect(() => {
    fetchRequests();
    fetchVendorResponses();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch('http://localhost:8000/requests/vendor', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      console.log('Fetched vendor requests:', data);
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const fetchVendorResponses = async () => {
    try {
      const response = await fetch('http://localhost:8000/requests/vendor/responses', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setVendorResponses(data);
    } catch (error) {
      console.error('Error fetching vendor responses:', error);
    }
  };

  const getServiceName = (serviceCode: string) => {
    const service = SERVICES.find(s => s.code === serviceCode);
    return service ? `${service.code} - ${service.name}` : serviceCode;
  };

  const handleResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    try {
      const response = await fetch('http://localhost:8000/requests/respond', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          request_id: selectedRequest.id,
          status: responseData.status,
          price: responseData.price ? parseFloat(responseData.price) : null
        })
      });
      
      if (response.ok) {
        setShowResponseForm(false);
        setSelectedRequest(null);
        setResponseData({ status: 'accepted', price: '' });
        fetchRequests();
        fetchVendorResponses();
        alert('Response submitted successfully!');
      } else {
        const errorData = await response.json();
        alert(`Error submitting response: ${errorData.detail || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error submitting response:', error);
      alert('Error submitting response. Please try again.');
    }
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
          <div className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h2>
                <p className="text-gray-600 mt-2">
                  <span>Shop Name: {user?.shop_name}</span><br />
                  Services: {user?.services} | Location: {user?.location}
                </p>
              </div>
              <button
                onClick={() => {
                  fetchRequests();
                  fetchVendorResponses();
                }}
                className="btn-secondary"
              >
                Refresh
              </button>
            </div>
          </div>

          {/* Matching Requests */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-900">Matching Service Requests</h3>
            {requests.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">No matching requests found</p>
                <p className="text-gray-400 mt-2">New requests will appear here when they match your services and location</p>
              </div>
            ) : (
              requests.map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card"
                >
                                     <div className="flex justify-between items-start">
                     <div className="flex-1">
                       <h4 className="text-lg font-semibold text-gray-900">
                         {getServiceName(request.service_code)}
                       </h4>
                       <p className="text-gray-600 mt-2">{request.description}</p>
                       <div className="mt-4 space-y-2">
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Pincode:</span> {request.pincode}
                         </p>
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Location:</span> {request.location || 'N/A'}
                         </p>
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Customer:</span> {request.customer.name}
                         </p>
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Customer Phone:</span> {request.customer.phone || 'Not provided'}
                         </p>
                         {request.customer.location && (
                           <p className="text-sm text-gray-500">
                             <span className="font-medium">Customer Location:</span> {request.customer.location}
                           </p>
                         )}
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Posted:</span> {new Date(request.created_at).toLocaleDateString()}
                         </p>
                       </div>
                     </div>
                     <div className="flex flex-col items-end space-y-2">
                       {request.photo_url && (
                         <img
                           src={`http://localhost:8000${request.photo_url}`}
                           alt="Device"
                           className="w-24 h-24 object-cover rounded-lg shadow-md"
                           onError={(e) => {
                             console.error('Failed to load image:', request.photo_url);
                             e.currentTarget.style.display = 'none';
                           }}
                           onLoad={() => {
                             console.log('Image loaded successfully:', request.photo_url);
                           }}
                         />
                       )}
                       <button
                         onClick={() => {
                           setSelectedRequest(request);
                           setShowResponseForm(true);
                         }}
                         className="btn-primary"
                       >
                         Respond
                       </button>
                     </div>
                   </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Your Responses */}
          <div className="space-y-6 mt-12">
            <h3 className="text-2xl font-semibold text-gray-900">Your Responses</h3>
            {vendorResponses.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">No responses yet</p>
                <p className="text-gray-400 mt-2">Your responses to customer requests will appear here</p>
              </div>
            ) : (
              vendorResponses.map((response) => (
                <motion.div
                  key={response.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card"
                >
                                     <div className="flex justify-between items-start">
                     <div className="flex-1">
                       <h4 className="text-lg font-semibold text-gray-900">
                         {getServiceName(response.request.service_code)}
                       </h4>
                       <p className="text-gray-600 mt-2">{response.request.description}</p>
                       <div className="mt-4 space-y-2">
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Pincode:</span> {response.request.pincode}
                         </p>
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Location:</span> {response.request.location || 'N/A'}
                         </p>
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Customer:</span> {response.request.customer.name}
                         </p>
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Your Response:</span> {response.status}
                         </p>
                         {response.price && (
                           <p className="text-sm text-gray-500">
                             <span className="font-medium">Your Price:</span> ₹{response.price}
                           </p>
                         )}
                         <p className="text-sm text-gray-500">
                           <span className="font-medium">Responded:</span> {new Date(response.created_at).toLocaleDateString()}
                         </p>
                       </div>
                     </div>
                     <div className="flex flex-col items-end space-y-2">
                       {response.request.photo_url && (
                         <img
                           src={`http://localhost:8000${response.request.photo_url}`}
                           alt="Device"
                           className="w-24 h-24 object-cover rounded-lg shadow-md"
                           onError={(e) => {
                             console.error('Failed to load image:', response.request.photo_url);
                             e.currentTarget.style.display = 'none';
                           }}
                           onLoad={() => {
                             console.log('Image loaded successfully:', response.request.photo_url);
                           }}
                         />
                       )}
                       <div className="ml-4">
                         {response.customer_decision ? (
                           <div className="text-right">
                             <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                               response.customer_decision === 'accepted' 
                                 ? 'bg-green-100 text-green-800' 
                                 : 'bg-red-100 text-red-800'
                             }`}>
                               Customer {response.customer_decision}
                             </span>
                             <p className="text-xs text-gray-500 mt-1">
                               {response.customer_decision === 'accepted' ? 'Great! The customer accepted your offer.' : 'The customer chose another vendor.'}
                             </p>
                           </div>
                         ) : (
                           <div className="text-right">
                             <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                               Pending
                             </span>
                             <p className="text-xs text-gray-500 mt-1">
                               Waiting for customer decision
                             </p>
                           </div>
                         )}
                       </div>
                     </div>
                   </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Response Form Modal */}
          {showResponseForm && selectedRequest && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card max-w-md w-full"
              >
                <h3 className="text-xl font-semibold mb-4">Respond to Request</h3>
                <form onSubmit={handleResponse} className="space-y-4">
                  <div>
                    <label className="form-label">Response</label>
                    <div className="flex space-x-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="status"
                          value="accepted"
                          checked={responseData.status === 'accepted'}
                          onChange={(e) => setResponseData({...responseData, status: e.target.value as 'accepted' | 'rejected'})}
                          className="mr-2"
                        />
                        Accept
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="status"
                          value="rejected"
                          checked={responseData.status === 'rejected'}
                          onChange={(e) => setResponseData({...responseData, status: e.target.value as 'accepted' | 'rejected'})}
                          className="mr-2"
                        />
                        Reject
                      </label>
                    </div>
                  </div>
                  
                  {responseData.status === 'accepted' && (
                    <div>
                      <label className="form-label">Price (₹)</label>
                      <input
                        type="number"
                        value={responseData.price}
                        onChange={(e) => setResponseData({...responseData, price: e.target.value})}
                        className="input-field"
                        placeholder="Enter your price"
                        required
                      />
                    </div>
                  )}
                  
                  <div className="flex space-x-4">
                    <button type="submit" className="btn-primary flex-1">
                      Submit Response
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowResponseForm(false);
                        setSelectedRequest(null);
                        setResponseData({ status: 'accepted', price: '' });
                      }}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VendorDashboard; 