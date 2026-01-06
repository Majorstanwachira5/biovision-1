"use client";

import { useEffect, useState } from 'react';

export default function TestReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const testReviewsAPI = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/reviews');

        if (response.ok) {
          const result = await response.json();
          console.log('Reviews API Response:', result);
          setReviews(result.data || []);
        } else {
          const errorText = await response.text();
          setError(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (err) {
        console.error('Error testing reviews API:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    testReviewsAPI();
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Testing Reviews API</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Testing Reviews API</h1>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Testing Reviews API</h1>
      <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
        <strong>Success!</strong> Reviews API is working. Found {reviews.length} reviews.
      </div>

      <div className="space-y-4">
        {reviews.map((review: any) => (
          <div key={review.id} className="border p-4 rounded">
            <h3 className="font-bold">{review.title}</h3>
            <p className="text-gray-600">By: {review.user.name}</p>
            <p className="text-gray-600">Product: {review.product.name}</p>
            <p className="text-gray-600">Rating: {review.rating}/5</p>
            <p className="text-gray-600">Status: {review.status}</p>
            <p className="mt-2">{review.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
