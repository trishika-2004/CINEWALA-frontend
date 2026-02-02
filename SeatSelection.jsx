import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SeatSelection.css';

const API_URL = 'http://localhost:5000/api';

function SeatSelection({ user, token }) {
  const { theaterId } = useParams();
  const navigate = useNavigate();
  const [theater, setTheater] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  const [numberOfSeats, setNumberOfSeats] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTheaterData();
    fetchUserBookings();
  }, []);

  const fetchTheaterData = async () => {
    try {
      const response = await axios.get(`${API_URL}/theaters/${theaterId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTheater(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching theater:', error);
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/bookings/user/${user.id}/theater/${theaterId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUserBookings(response.data);
    } catch (error) {
      console.error('Error fetching user bookings:', error);
    }
  };

  const isUserSeat = (row, seat) => {
    return userBookings.some(booking => 
      booking.seatNumbers.some(s => s.row === row && s.seat === seat)
    );
  };

  const handleBooking = async () => {
    setMessage('');
    
    if (numberOfSeats < 1) {
      setMessage('Please enter a valid number of seats');
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/bookings`,
        {
          theaterId,
          numberOfSeats: parseInt(numberOfSeats)
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage(`Booking successful! Seats booked: ${response.data.seatNumbers.map(s => `Row ${s.row + 1} Seat ${s.seat + 1}`).join(', ')}`);
      fetchTheaterData();
      fetchUserBookings();
      setNumberOfSeats(1);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Booking failed');
    }
  };

  if (loading) {
    return <div className="loading">Loading theater...</div>;
  }

  if (!theater) {
    return <div className="error">Theater not found</div>;
  }

  return (
    <div className="seat-selection-container">
      <button onClick={() => navigate('/theaters')} className="back-btn">
        ← Back to Theaters
      </button>

      <h2>{theater.name}</h2>
      <p>Available Seats: {theater.availableSeats} / {theater.totalSeats}</p>

      <div className="booking-form">
        <label>Number of Seats:</label>
        <input
          type="number"
          min="1"
          max={theater.availableSeats}
          value={numberOfSeats}
          onChange={(e) => setNumberOfSeats(e.target.value)}
        />
        <button onClick={handleBooking} className="book-btn">
          Book Seats
        </button>
      </div>

      {message && (
        <div className={message.includes('successful') ? 'success-message' : 'error-message'}>
          {message}
        </div>
      )}

      <div className="legend">
        <div className="legend-item">
          <div className="seat available"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="seat booked"></div>
          <span>Booked by Others</span>
        </div>
        <div className="legend-item">
          <div className="seat user-booked"></div>
          <span>Your Bookings</span>
        </div>
      </div>

      <div className="seat-grid">
        <div className="screen">SCREEN</div>
        {theater.seats.map((row, rowIndex) => (
          <div key={rowIndex} className="seat-row">
            <span className="row-label">Row {rowIndex + 1}</span>
            {row.map((seat, seatIndex) => {
              const isBooked = seat === 'booked';
              const isUserBooking = isUserSeat(rowIndex, seatIndex);
              
              return (
                <div
                  key={seatIndex}
                  className={`seat ${isBooked ? (isUserBooking ? 'user-booked' : 'booked') : 'available'}`}
                  title={`Row ${rowIndex + 1}, Seat ${seatIndex + 1}`}
                >
                  {seatIndex + 1}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default SeatSelection;