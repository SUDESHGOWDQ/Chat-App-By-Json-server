import React, { useState } from 'react';
import { useUser } from '../contexts/UserContext';
import FriendRequests from './FriendRequests';
import FriendsList from './FriendsList';
import Chat from './Chat';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useUser();
  const [activeView, setActiveView] = useState('friends');
  const [selectedFriend, setSelectedFriend] = useState(null);

  const handleStartChat = (friend) => {
    setSelectedFriend(friend);
    setActiveView('chat');
  };

  const handleBackToFriends = () => {
    setSelectedFriend(null);
    setActiveView('friends');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Chat App</h1>
          <span className="welcome-text">Welcome, {user?.username}!</span>
        </div>
        <button onClick={logout} className="logout-btn">
          Logout
        </button>
      </header>

      <div className="dashboard-content">
        <nav className="sidebar">
          <button 
            className={`nav-btn ${activeView === 'friends' ? 'active' : ''}`}
            onClick={() => setActiveView('friends')}
          >
            Friends
          </button>
          <button 
            className={`nav-btn ${activeView === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveView('requests')}
          >
            Friend Requests
          </button>
        </nav>

        <main className="main-content">
          {activeView === 'friends' && (
            <FriendsList onStartChat={handleStartChat} />
          )}
          {activeView === 'requests' && (
            <FriendRequests />
          )}
          {activeView === 'chat' && selectedFriend && (
            <Chat 
              friend={selectedFriend} 
              onBack={handleBackToFriends}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;