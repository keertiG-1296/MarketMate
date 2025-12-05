# Chat System Implementation

## Overview

The chat system allows customers and vendors to communicate in real-time after a vendor responds to a service request. This enables pre-acceptance negotiation, clarification of pricing and services, and relationship building.

## Key Features

### 1. Automatic Chat Room Creation
- Chat rooms are automatically created when a vendor responds to a customer's request
- Only customers can initiate chat rooms (vendors cannot create them manually)
- Chat rooms are tied to specific service requests

### 2. Real-time Messaging
- WebSocket-based real-time communication
- Messages are stored in the database for persistence
- Support for quote highlighting in messages

### 3. User Access Control
- Only the customer and vendor involved in a specific request can chat
- Multiple vendor chats can run in parallel
- Chat rooms are disabled when a quote is accepted

### 4. Quote Acceptance Flow
- When a customer accepts a vendor's quote, other chat rooms are automatically disabled
- Customers can review chats and quotes from multiple vendors before making a decision

## Database Schema

### New Tables

#### `chat_rooms`
- `id`: Primary key
- `request_id`: Foreign key to requests table
- `customer_id`: Foreign key to users table (customer)
- `vendor_id`: Foreign key to users table (vendor)
- `status`: Enum (active, disabled, archived)
- `created_at`: Timestamp
- `updated_at`: Timestamp

#### `messages`
- `id`: Primary key
- `chat_room_id`: Foreign key to chat_rooms table
- `sender_id`: Foreign key to users table
- `content`: Message text
- `is_quote_highlight`: Boolean for price-related messages
- `created_at`: Timestamp

## API Endpoints

### Chat Rooms
- `POST /chat/rooms` - Create a new chat room
- `GET /chat/rooms` - Get all chat rooms for current user
- `PUT /chat/rooms/{chat_room_id}/status` - Update chat room status

### Messages
- `GET /chat/rooms/{chat_room_id}/messages` - Get all messages in a chat room
- `POST /chat/rooms/{chat_room_id}/messages` - Send a message

### WebSocket
- `WS /chat/ws/{chat_room_id}?token={user_id}` - Real-time messaging

## Frontend Components

### ChatPage
- Main chat interface with sidebar and chat area
- Responsive design for mobile and desktop
- Integrates ChatList and ChatRoom components

### ChatList
- Displays all available chat rooms
- Shows unread message counts
- Displays last message preview
- Status indicators for active/disabled chats

### ChatRoom
- Real-time messaging interface
- Quote highlighting feature
- Message timestamps
- Auto-scroll to latest messages

## Usage Flow

### For Customers
1. Create a service request
2. Wait for vendor responses
3. Chat rooms are automatically created when vendors respond
4. Click "Messages" button in dashboard to access chats
5. Select a chat room to start messaging
6. Use quote highlighting for price discussions
7. Accept a vendor's quote (disables other chats)

### For Vendors
1. View matching service requests
2. Respond to requests (creates chat room automatically)
3. Click "Messages" button in dashboard to access chats
4. Chat with customers about their requests
5. Use quote highlighting for price discussions

## Technical Implementation

### Backend
- FastAPI with WebSocket support
- SQLAlchemy for database operations
- JWT authentication for API endpoints
- Connection manager for WebSocket handling

### Frontend
- React with TypeScript
- WebSocket API for real-time communication
- Tailwind CSS for styling
- Responsive design

### Security
- JWT token validation for all endpoints
- User access control for chat rooms
- WebSocket authentication via token parameter

## Setup Instructions

1. **Backend Setup**
   ```bash
   cd backend
   pip install -r requirements.txt
   python recreate_tables.py  # Recreate database with chat tables
   python main.py
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```

3. **Database Migration**
   - Run `python recreate_tables.py` to add new chat tables
   - Existing data will be preserved if you use proper migrations

## Features in Detail

### Quote Highlighting
- Checkbox in chat interface to mark messages as quote-related
- Visual indicator (yellow border) for highlighted messages
- Helps track pricing discussions

### Chat Room Status
- **Active**: Normal chat functionality
- **Disabled**: Chat disabled (when quote accepted)
- **Archived**: Chat archived for future reference

### Unread Message Count
- Tracks messages not sent by current user
- Displayed in chat list
- Helps users identify new messages

### Real-time Updates
- WebSocket connections for instant message delivery
- Automatic reconnection on connection loss
- Message persistence in database

## Future Enhancements

1. **File Sharing**: Allow image/file sharing in chats
2. **Message Search**: Search through chat history
3. **Chat Notifications**: Email/SMS notifications for new messages
4. **Chat Export**: Export chat history for record keeping
5. **Typing Indicators**: Show when someone is typing
6. **Message Reactions**: Like/react to messages
7. **Chat Groups**: Support for multiple vendors in one chat

## Troubleshooting

### Common Issues

1. **WebSocket Connection Failed**
   - Check if backend is running
   - Verify token is valid
   - Check browser console for errors

2. **Chat Rooms Not Appearing**
   - Ensure vendor has responded to request
   - Check user authentication
   - Verify database tables exist

3. **Messages Not Sending**
   - Check network connection
   - Verify chat room is active
   - Check user permissions

### Debug Mode
- Enable browser developer tools to see WebSocket messages
- Check backend logs for API errors
- Verify database connections 