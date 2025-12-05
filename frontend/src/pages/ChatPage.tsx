import React, { useState, useEffect } from 'react';
import ChatList from '../components/ChatList';
import ChatRoom from '../components/ChatRoom';

interface ChatRoomData {
  id: number;
  request_id: number;
  customer_id: number;
  vendor_id: number;
  status: string;
  created_at: string;
  customer: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  vendor: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  last_message?: {
    id: number;
    content: string;
    created_at: string;
    sender: {
      id: number;
      name: string;
    };
  };
  unread_count: number;
}

const ChatPage: React.FC = () => {
  const [selectedChat, setSelectedChat] = useState<ChatRoomData | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showSidebar, setShowSidebar] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setCurrentUser(user);
  }, []);

  const handleChatSelect = (chatRoom: ChatRoomData) => {
    setSelectedChat(chatRoom);
    // On mobile, hide sidebar when chat is selected
    if (window.innerWidth < 768) {
      setShowSidebar(false);
    }
  };

  const handleCloseChat = () => {
    setSelectedChat(null);
    // On mobile, show sidebar when chat is closed
    if (window.innerWidth < 768) {
      setShowSidebar(true);
    }
  };

  const getOtherUserName = (chatRoom: ChatRoomData) => {
    if (!currentUser) return '';
    
    if (currentUser.role === 'customer') {
      return chatRoom.vendor.name;
    } else {
      return chatRoom.customer.name;
    }
  };

  if (!currentUser) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-xl font-semibold text-gray-900 ml-2 md:ml-0">
                Messages
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Welcome, {currentUser.name}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex h-[calc(100vh-120px)] bg-white rounded-lg shadow-sm overflow-hidden">
          {/* Sidebar */}
          <div className={`${showSidebar ? 'block' : 'hidden'} md:block w-full md:w-80 border-r bg-gray-50`}>
            <div className="p-4">
              <ChatList
                currentUserId={currentUser.id}
                currentUserRole={currentUser.role}
                onChatSelect={handleChatSelect}
              />
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {selectedChat ? (
              <ChatRoom
                chatRoomId={selectedChat.id}
                currentUserId={currentUser.id}
                otherUserName={getOtherUserName(selectedChat)}
                onClose={handleCloseChat}
                customerName={selectedChat.customer.name}
                vendorName={selectedChat.vendor.name}
                currentUserRole={currentUser.role}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <div className="text-6xl mb-4">💬</div>
                  <h3 className="text-xl font-semibold mb-2">Select a chat to start messaging</h3>
                  <p className="text-sm">
                    Choose a conversation from the sidebar to begin chatting
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile overlay for sidebar */}
      {showSidebar && (
        <div 
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setShowSidebar(false)}
        />
      )}
    </div>
  );
};

export default ChatPage; 