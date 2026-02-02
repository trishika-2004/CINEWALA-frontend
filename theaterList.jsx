import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './theaterList.css';

const API_URL = 'http://localhost:5000/api';

function TheaterList({ user, token }) {
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTheater, setNewTheater] = useState({ name: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchTheaters();
  }, []);

  const fetchTheaters = async () => {
    try {
      const response = await axios.get(`${API_URL}/theaters`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTheaters(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching theaters:', error);
      setLoading(false);
    }
  };

  const handleCreateTheater = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/theaters`, newTheater, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewTheater({ name: '' });
      fetchTheaters();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating theater');
    }
  };

  const handleTheaterClick = (theaterId) => {
    navigate(`/theaters/${theaterId}/seats`);
  };

  if (loading) {
    return <div className="loading">Loading theaters...</div>;
  }

  return (
    <div className="theater-list-container">
      <h2>Available Theaters</h2>

      {user && user.role === 'admin' && (
        <div className="create-theater">
          <h3>Create New Theater</h3>
          <form onSubmit={handleCreateTheater}>
            <input
              type="text"
              placeholder="Theater Name"
              value={newTheater.name}
              onChange={(e) => setNewTheater({ name: e.target.value })}
              required
            />
            <button type="submit">Create Theater</button>
          </form>
        </div>
      )}

      <div className="theaters-grid">
        {theaters.length === 0 ? (
          <p className="no-theaters">No theaters available</p>
        ) : (
          theaters.map(theater => (
            <div 
              key={theater._id} 
              className="theater-card"
              onClick={() => handleTheaterClick(theater._id)}
            >
              <h3>{theater.name}</h3>
              <p>Total Seats: {theater.totalSeats}</p>
              <p>Configuration: {theater.rows}x{theater.seatsPerRow}</p>
              <button className="book-btn">Book Seats</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default TheaterList;