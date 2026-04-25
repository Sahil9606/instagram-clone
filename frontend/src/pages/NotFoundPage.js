import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <h2 style={{ fontSize: 32, fontWeight: 300, marginBottom: 16 }}>Sorry, this page isn't available.</h2>
      <p style={{ color: '#8e8e8e', marginBottom: 24, fontSize: 16 }}>
        The link you followed may be broken, or the page may have been removed.
      </p>
      <Link to="/" style={{ color: '#0095f6', fontWeight: 600, fontSize: 14 }}>Go back to Instagram</Link>
    </div>
  );
}
