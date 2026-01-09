// src/components/ReviewCard.jsx
import React from 'react';

const ReviewCard = ({ review }) => {
  const { userName, rating, comment, createdAt } = review;

  // Convert rating (number) to stars
  const stars = Array.from({ length: 5 }, (_, i) => (
    <span key={i}>{i < rating ? '★' : '☆'}</span>
  ));

  return (
    <div className="review-card">
      <div className="review-header">
        <strong>{userName}</strong> - <span>{new Date(createdAt).toLocaleDateString()}</span>
      </div>
      <div className="review-rating">{stars}</div>
      <p>{comment}</p>
    </div>
  );
};

export default ReviewCard;
