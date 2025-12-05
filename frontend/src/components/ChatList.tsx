import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface ChatRoom {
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

interface ChatListProps {
  currentUserId: number;
  currentUserRole: string;
  onChatSelect: (chatRoom: ChatRoom) => void;
}

const ChatList: React.FC<ChatListProps> = ({ 
  currentUserId, 
  currentUserRole, 
  onChatSelect 
}) => {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadChatRooms();
  }, []);

  const loadChatRooms = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/chat/rooms`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setChatRooms(response.data);
    } catch (error) {
      console.error('Error loading chat rooms:', error);
      setError('Failed to load chat rooms');
    } finally {
      setLoading(false);
    }
  };

  const getOtherUserName = (chatRoom: ChatRoom) => {
    if (currentUserRole === 'customer') {
      return chatRoom.vendor.name;
    } else {
      return chatRoom.customer.name;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'disabled':
        return 'bg-red-500';
      case 'archived':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const truncateMessage = (message: string, maxLength: number = 50) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 p-4">
        {error}
        <button 
          onClick={loadChatRooms}
          className="ml-2 text-blue-600 hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (chatRooms.length === 0) {
    return (
      <div className="text-center text-gray-500 p-8">
        <div className="text-4xl mb-4">💬</div>
        <h3 className="text-lg font-semibold mb-2">No chat rooms yet</h3>
        <p className="text-sm">
          {currentUserRole === 'customer' 
            ? 'Start a conversation with vendors who respond to your requests'
            : 'Chats will appear here when customers start conversations'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Chat Rooms</h2>
        <button
          onClick={loadChatRooms}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          Refresh
        </button>
      </div>
      
      {chatRooms.map((chatRoom) => (
        <div
          key={chatRoom.id}
          onClick={() => onChatSelect(chatRoom)}
          className={`bg-white rounded-lg border p-4 cursor-pointer hover:shadow-md transition-shadow ${
            chatRoom.status !== 'active' ? 'opacity-60' : ''
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-semibold text-gray-900 truncate">
                  {getOtherUserName(chatRoom)}
                </h3>
                <div className={`w-2 h-2 rounded-full ${getStatusColor(chatRoom.status)}`}></div>
                {chatRoom.unread_count > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {chatRoom.unread_count}
                  </span>
                )}
              </div>
              
              <p className="text-sm text-gray-600 mb-1">
                Request #{chatRoom.request_id}
              </p>
              
              {chatRoom.last_message ? (
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-500">
                    {chatRoom.last_message.sender.name}:
                  </span>
                  <span className="text-sm text-gray-700 truncate">
                    {truncateMessage(chatRoom.last_message.content)}
                  </span>
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">
                  No messages yet
                </p>
              )}
            </div>
            
            <div className="text-xs text-gray-500 ml-2">
              {chatRoom.last_message 
                ? formatTime(chatRoom.last_message.created_at)
                : formatTime(chatRoom.created_at)
              }
            </div>
          </div>
          
          {chatRoom.status !== 'active' && (
            <div className="mt-2 text-xs text-red-600 font-medium">
              {chatRoom.status === 'disabled' ? 'Chat disabled' : 'Chat archived'}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ChatList; 