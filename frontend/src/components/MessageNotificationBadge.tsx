import React, { useState, useEffect } from 'react';

interface MessageNotificationBadgeProps {
  className?: string;
}

interface ChatRoom {
  id: number;
  unread_count: number;
}

const MessageNotificationBadge: React.FC<MessageNotificationBadgeProps> = ({ className = '' }) => {
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchUnreadCount = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/chat/rooms', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const chatRooms: ChatRoom[] = await response.json();
        const totalUnread = chatRooms.reduce((sum, room) => sum + room.unread_count, 0);
        setTotalUnreadCount(totalUnread);
      }
    } catch (error) {
      console.error('Error fetching unread message count:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    
    // Set up polling to check for new messages every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Don't show anything if no unread messages
  if (totalUnreadCount === 0) {
    return null;
  }

  return (
    <div className={`absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-medium ${className}`}>
      {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
    </div>
  );
};

export default MessageNotificationBadge; 