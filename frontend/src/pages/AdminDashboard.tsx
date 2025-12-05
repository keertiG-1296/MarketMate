import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from '../components/NotificationBell';

interface Analytics {
  total_requests: number;
  pending_requests: number;
  accepted_requests: number;
  rejected_requests: number;
  total_vendors: number;
  total_customers: number;
  recent_activity: ActivityLog[];
}

interface ActivityLog {
  id: number;
  action: string;
  user_id?: number;
  timestamp: string;
  details?: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  location?: string;
  services?: string;
  shop_name?: string;
  pincode?: string;
  phone?: string;
  request_count?: number;
  response_count?: number;
  accepted_count?: number;
}

interface ChatRoom {
  id: number;
  request_id: number;
  customer_id: number;
  vendor_id: number;
  status: string;
  created_at: string;
  customer: User;
  vendor: User;
  last_message?: Message;
}

interface Message {
  id: number;
  chat_room_id: number;
  sender_id: number;
  content: string;
  is_quote_highlight: boolean;
  created_at: string;
  sender: User;
}

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [selectedChatRoom, setSelectedChatRoom] = useState<ChatRoom | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSearch, setChatSearch] = useState('');

  useEffect(() => {
    fetchAnalytics();
    fetchUsers();
    fetchChatRooms();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:8000/admin/dashboard', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:8000/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchChatRooms = async () => {
    try {
      const response = await fetch('http://localhost:8000/admin/chat-rooms', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setChatRooms(data);
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
    }
  };

  const fetchChatMessages = async (chatRoomId: number) => {
    setChatLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/admin/chat-rooms/${chatRoomId}/messages`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setChatMessages(data);
    } catch (error) {
      console.error('Error fetching chat messages:', error);
    } finally {
      setChatLoading(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredChatRooms = chatRooms.filter(room =>
    room.customer?.name.toLowerCase().includes(chatSearch.toLowerCase()) ||
    room.vendor?.name.toLowerCase().includes(chatSearch.toLowerCase()) ||
    room.id.toString().includes(chatSearch)
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">SESH Admin</h1>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationBell />
              <span className="text-gray-700">Admin: {user?.name}</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h2>

          {/* Analytics Cards */}
          {analytics && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="card text-center"
              >
                <div className="text-3xl font-bold text-primary-600 mb-2">
                  {analytics.total_requests}
                </div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="card text-center"
              >
                <div className="text-3xl font-bold text-yellow-600 mb-2">
                  {analytics.pending_requests}
                </div>
                <div className="text-sm text-gray-600">Pending Requests</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="card text-center"
              >
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {analytics.accepted_requests}
                </div>
                <div className="text-sm text-gray-600">Accepted Requests</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="card text-center"
              >
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {analytics.rejected_requests}
                </div>
                <div className="text-sm text-gray-600">Rejected Requests</div>
              </motion.div>
            </div>
          )}

          {/* User Management Section */}
          <div className="card mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">User Management</h3>
            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              className="input-field mb-4"
            />
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2">Name</th>
                    <th className="px-4 py-2">Email</th>
                    <th className="px-4 py-2">Role</th>
                    <th className="px-4 py-2">Location</th>
                    <th className="px-4 py-2">Stats</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 font-medium">{u.name}</td>
                      <td className="px-4 py-2">{u.email}</td>
                      <td className="px-4 py-2 capitalize">{u.role}</td>
                      <td className="px-4 py-2">{u.location || '-'}</td>
                      <td className="px-4 py-2">
                        {u.role === 'customer' && <span>Requests: {u.request_count}</span>}
                        {u.role === 'vendor' && <span>Responses: {u.response_count} | Accepted: {u.accepted_count}</span>}
                        {u.role === 'admin' && <span>-</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chat Monitoring Section */}
          <div className="card mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Chat Monitoring</h3>
            <div className="flex items-center mb-4">
              <input
                type="text"
                placeholder="Search chat rooms..."
                value={chatSearch}
                onChange={e => setChatSearch(e.target.value)}
                className="input-field mr-2"
              />
              <button className="btn-primary">Search</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">All Chat Rooms</h4>
                <div className="max-h-80 overflow-y-auto border rounded-lg">
                  {filteredChatRooms.map(room => (
                    <div
                      key={room.id}
                      className={`p-3 border-b cursor-pointer ${selectedChatRoom?.id === room.id ? 'bg-primary-50' : ''}`}
                      onClick={() => {
                        setSelectedChatRoom(room);
                        fetchChatMessages(room.id);
                      }}
                    >
                      <div className="flex justify-between">
                        <span>Room #{room.id}</span>
                        <span className="text-xs text-gray-500">{new Date(room.created_at).toLocaleString()}</span>
                      </div>
                      <div className="text-xs text-gray-600">
                        Customer: {room.customer?.name} | Vendor: {room.vendor?.name}
                      </div>
                      {room.last_message && (
                        <div className="text-xs text-gray-500 mt-1">Last: {room.last_message.content}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
                             <div>
                 <h4 className="font-semibold mb-2">Messages</h4>
                 {selectedChatRoom && (
                   <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                     <div className="flex justify-between items-center">
                       <div>
                         <span className="font-medium text-blue-600">Customer: {selectedChatRoom.customer?.name}</span>
                       </div>
                       <div>
                         <span className="font-medium text-green-600">Vendor: {selectedChatRoom.vendor?.name}</span>
                       </div>
                     </div>
                   </div>
                 )}
                 <div className="max-h-80 overflow-y-auto border rounded-lg bg-white p-4">
                   {chatLoading ? (
                     <div className="p-4 text-center text-gray-500">Loading...</div>
                   ) : (
                     <>
                       {selectedChatRoom ? (
                         chatMessages.length > 0 ? (
                           <div className="space-y-3">
                             {chatMessages.map(msg => {
                               const isCustomer = msg.sender_id === selectedChatRoom.customer_id;
                               return (
                                 <div key={msg.id} className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
                                   <div className={`max-w-xs lg:max-w-md p-3 rounded-lg ${
                                     isCustomer 
                                       ? 'bg-blue-500 text-white' 
                                       : 'bg-gray-200 text-gray-800'
                                   }`}>
                                     <div className="text-xs opacity-75 mb-1">
                                       {msg.sender?.name} • {new Date(msg.created_at).toLocaleString()}
                                     </div>
                                     <div className="text-sm">{msg.content}</div>
                                   </div>
                                 </div>
                               );
                             })}
                           </div>
                         ) : (
                           <div className="p-4 text-center text-gray-500">No messages in this chat room.</div>
                         )
                       ) : (
                         <div className="p-4 text-center text-gray-500">Select a chat room to view messages.</div>
                       )}
                     </>
                   )}
                 </div>
               </div>
            </div>
          </div>

          {/* User Statistics */}
          {analytics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
            >
              <div className="card">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">User Statistics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Customers</span>
                    <span className="font-semibold text-primary-600">{analytics.total_customers}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Vendors</span>
                    <span className="font-semibold text-primary-600">{analytics.total_vendors}</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Request Status</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Pending</span>
                    <span className="font-semibold text-yellow-600">{analytics.pending_requests}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Accepted</span>
                    <span className="font-semibold text-green-600">{analytics.accepted_requests}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Rejected</span>
                    <span className="font-semibold text-red-600">{analytics.rejected_requests}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Recent Activity */}
          {analytics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="card"
            >
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {analytics.recent_activity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.action.replace('_', ' ').toUpperCase()}
                      </p>
                      {activity.details && (
                        <p className="text-sm text-gray-600 mt-1">{activity.details}</p>
                      )}
                      {activity.user && (
                        <p className="text-xs text-gray-500 mt-1">
                          User: {activity.user.name} ({activity.user.email})
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard; 