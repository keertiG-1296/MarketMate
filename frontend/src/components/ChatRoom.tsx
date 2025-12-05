import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

interface Message {
  id: number;
  chat_room_id: number;
  sender_id: number;
  content: string;
  is_quote_highlight: boolean;
  created_at: string;
  sender: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
}

interface ChatRoomProps {
  chatRoomId: number;
  currentUserId: number;
  otherUserName: string;
  onClose: () => void;
  customerName: string;
  vendorName: string;
  currentUserRole: string;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ 
  chatRoomId, 
  currentUserId, 
  otherUserName, 
  onClose,
  customerName,
  vendorName,
  currentUserRole
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isQuoteHighlight, setIsQuoteHighlight] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Load existing messages
    const loadMessages = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/chat/rooms/${chatRoomId}/messages`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setMessages(response.data);
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    };

    loadMessages();

    // Connect to WebSocket
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const wsUrl = `ws://localhost:8000/chat/ws/${chatRoomId}?token=${user.id}`;
    const websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
      console.log('WebSocket connected');
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message' && data.message) {
        setMessages(prev => [...prev, data.message]);
      }
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    websocket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    setWs(websocket);

    return () => {
      websocket.close();
    };
  }, [chatRoomId]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/chat/rooms/${chatRoomId}/messages`,
        {
          chat_room_id: chatRoomId,
          content: newMessage,
          is_quote_highlight: isQuoteHighlight
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Message will be added via WebSocket
      setNewMessage('');
      setIsQuoteHighlight(false);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 rounded-t-lg">
          <div className="flex justify-between items-center mb-2">
            <div>
              <h3 className="text-lg font-semibold">Chat Room #{chatRoomId}</h3>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-xl font-bold"
            >
              ×
            </button>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <span className="font-medium text-blue-200">Customer:</span>
                <span className="ml-1">{customerName}</span>
              </div>
              <div className="text-sm">
                <span className="font-medium text-green-200">Vendor:</span>
                <span className="ml-1">{vendorName}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => {
            // Determine if the message is from customer or vendor
            const isCustomerMessage = message.sender.role === 'customer';
            const isCurrentUserMessage = message.sender_id === currentUserId;
            
            return (
              <div
                key={message.id}
                className={`flex ${isCustomerMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    isCustomerMessage
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  } ${message.is_quote_highlight ? 'border-2 border-yellow-400' : ''}`}
                >
                  {message.is_quote_highlight && (
                    <div className="text-xs font-semibold mb-1 text-yellow-300">
                      💰 Quote Discussion
                    </div>
                  )}
                  <div className="text-xs opacity-75 mb-1">
                    {message.sender.name} • {formatTime(message.created_at)}
                  </div>
                  <div className="text-sm">{message.content}</div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t">
          <div className="flex items-center space-x-2 mb-2">
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={isQuoteHighlight}
                onChange={(e) => setIsQuoteHighlight(e.target.checked)}
                className="rounded"
              />
              <span>Quote Highlight</span>
            </label>
          </div>
          <div className="flex space-x-2">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={2}
            />
            <button
              onClick={sendMessage}
              disabled={!newMessage.trim()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom; 