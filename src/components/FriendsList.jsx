import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '../contexts/UserContext';
import './FriendsList.css';

const FriendsList = ({ onStartChat }) => {
  const { user } = useUser();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE = 'http://localhost:3001';

  useEffect(() => {
    const fetchFriendsData = async () => {
      try {
        const [friendshipsRes, usersRes] = await Promise.all([
          axios.get(`${API_BASE}/friendships`),
          axios.get(`${API_BASE}/users`)
        ]);

        const userFriendships = friendshipsRes.data.filter(f => 
          f.userId1 === user.id || f.userId2 === user.id
        );

        const friendsList = userFriendships.map(friendship => {
          const friendId = friendship.userId1 === user.id ? friendship.userId2 : friendship.userId1;
          const friend = usersRes.data.find(u => u.id === friendId);
          return {
            ...friend,
            friendshipId: friendship.id,
            friendsSince: friendship.createdAt
          };
        }).filter(friend => friend); // Remove any undefined friends

        setFriends(friendsList);
      } catch (error) {
        console.error('Error fetching friends:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFriendsData();
  }, [user]);

  const fetchFriends = async () => {
    try {
      const [friendshipsRes, usersRes] = await Promise.all([
        axios.get(`${API_BASE}/friendships`),
        axios.get(`${API_BASE}/users`)
      ]);

      const userFriendships = friendshipsRes.data.filter(f => 
        f.userId1 === user.id || f.userId2 === user.id
      );

      const friendsList = userFriendships.map(friendship => {
        const friendId = friendship.userId1 === user.id ? friendship.userId2 : friendship.userId1;
        const friend = usersRes.data.find(u => u.id === friendId);
        return {
          ...friend,
          friendshipId: friendship.id,
          friendsSince: friendship.createdAt
        };
      }).filter(friend => friend); // Remove any undefined friends

      setFriends(friendsList);
    } catch (error) {
      console.error('Error fetching friends:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFriend = async (friendshipId) => {
    if (window.confirm('Are you sure you want to remove this friend?')) {
      try {
        await axios.delete(`${API_BASE}/friendships/${friendshipId}`);
        fetchFriends(); // Refresh friends list
      } catch (error) {
        console.error('Error removing friend:', error);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading friends...</div>;
  }

  return (
    <div className="friends-list">
      <h2>My Friends ({friends.length})</h2>
      
      {friends.length === 0 ? (
        <div className="no-friends">
          <p>You don't have any friends yet.</p>
          <p>Go to Friend Requests to find and add friends!</p>
        </div>
      ) : (
        <div className="friends-grid">
          {friends.map(friend => (
            <div key={friend.id} className="friend-card">
              <div className="friend-info">
                <h3>{friend.username}</h3>
                <p className="friend-email">{friend.email}</p>
                <p className="friends-since">
                  Friends since {new Date(friend.friendsSince).toLocaleDateString()}
                </p>
              </div>
              <div className="friend-actions">
                <button 
                  className="chat-btn"
                  onClick={() => onStartChat(friend)}
                >
                  Start Chat
                </button>
                <button 
                  className="remove-btn"
                  onClick={() => removeFriend(friend.friendshipId)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FriendsList;