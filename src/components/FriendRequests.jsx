import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '../contexts/UserContext';
import './FriendRequests.css';

const FriendRequests = () => {
  const { user } = useUser();
  const [allUsers, setAllUsers] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [friendships, setFriendships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const API_BASE = 'http://localhost:3001';

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [usersRes, requestsRes, friendshipsRes] = await Promise.all([
        axios.get(`${API_BASE}/users`),
        axios.get(`${API_BASE}/friendRequests`),
        axios.get(`${API_BASE}/friendships`)
      ]);

      setAllUsers(usersRes.data);
      setFriendRequests(requestsRes.data);
      setFriendships(friendshipsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = async (receiverId) => {
    try {
      const newRequest = {
        senderId: user.id,
        receiverId,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      await axios.post(`${API_BASE}/friendRequests`, newRequest);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error sending friend request:', error);
    }
  };

  const acceptFriendRequest = async (requestId, senderId) => {
    try {
      // Update request status
      await axios.patch(`${API_BASE}/friendRequests/${requestId}`, {
        status: 'accepted'
      });

      // Create friendship - ensure consistent ordering for string IDs
      const userId1 = senderId;
      const userId2 = user.id;
      
      const newFriendship = {
        userId1: userId1,
        userId2: userId2,
        createdAt: new Date().toISOString()
      };

      await axios.post(`${API_BASE}/friendships`, newFriendship);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error accepting friend request:', error);
    }
  };

  const rejectFriendRequest = async (requestId) => {
    try {
      await axios.patch(`${API_BASE}/friendRequests/${requestId}`, {
        status: 'rejected'
      });
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error rejecting friend request:', error);
    }
  };

  const getFilteredUsers = () => {
    if (!searchTerm) return [];

    return allUsers.filter(u => {
      if (u.id === user.id) return false; // Don't show current user
      
      // Check if already friends
      const areFriends = friendships.some(f => 
        (f.userId1 === user.id && f.userId2 === u.id) || 
        (f.userId1 === u.id && f.userId2 === user.id)
      );
      if (areFriends) return false;

      // Check if request already sent
      const requestExists = friendRequests.some(r => 
        (r.senderId === user.id && r.receiverId === u.id && r.status === 'pending') ||
        (r.senderId === u.id && r.receiverId === user.id && r.status === 'pending')
      );
      if (requestExists) return false;

      // Filter by search term
      return u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
             u.email.toLowerCase().includes(searchTerm.toLowerCase());
    });
  };

  const getPendingRequests = () => {
    return friendRequests
      .filter(r => r.receiverId === user.id && r.status === 'pending')
      .map(r => ({
        ...r,
        sender: allUsers.find(u => u.id === r.senderId)
      }))
      .filter(r => r.sender); // Only include requests where sender exists
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const filteredUsers = getFilteredUsers();
  const pendingRequests = getPendingRequests();

  return (
    <div className="friend-requests">
      <h2>Friend Requests</h2>

      {/* Pending Requests */}
      <section className="pending-requests">
        <h3>Pending Requests ({pendingRequests.length})</h3>
        {pendingRequests.length === 0 ? (
          <p className="no-requests">No pending friend requests</p>
        ) : (
          <div className="requests-list">
            {pendingRequests.map(request => (
              <div key={request.id} className="request-card">
                <div className="user-info">
                  <h4>{request.sender.username}</h4>
                  <p>{request.sender.email}</p>
                </div>
                <div className="request-actions">
                  <button 
                    className="accept-btn"
                    onClick={() => acceptFriendRequest(request.id, request.senderId)}
                  >
                    Accept
                  </button>
                  <button 
                    className="reject-btn"
                    onClick={() => rejectFriendRequest(request.id)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Search Users */}
      <section className="search-users">
        <h3>Find Friends</h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search users by username or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {searchTerm && (
          <div className="search-results">
            {filteredUsers.length === 0 ? (
              <p className="no-results">No users found</p>
            ) : (
              <div className="users-list">
                {filteredUsers.map(u => (
                  <div key={u.id} className="user-card">
                    <div className="user-info">
                      <h4>{u.username}</h4>
                      <p>{u.email}</p>
                    </div>
                    <button 
                      className="send-request-btn"
                      onClick={() => sendFriendRequest(u.id)}
                    >
                      Send Request
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default FriendRequests;