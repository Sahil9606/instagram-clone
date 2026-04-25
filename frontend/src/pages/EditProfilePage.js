import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './EditProfilePage.css';

export default function EditProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    website: user?.website || '',
    isPrivate: user?.isPrivate || false,
  });
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar);
  const [avatarFile, setAvatarFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (avatarFile) formData.append('avatar', avatarFile);
      const { data } = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUser(data);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-card">
        <h2>Edit Profile</h2>

        {success && <div className="alert success">{success}</div>}
        {error && <div className="alert error">{error}</div>}

        <div className="avatar-section">
          <img src={avatarPreview} alt="avatar" className="edit-avatar" />
          <div>
            <p className="edit-username">{user?.username}</p>
            <button type="button" className="change-photo-btn" onClick={() => fileRef.current.click()}>
              Change profile photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatar} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
          <div className="form-group">
            <label>Name</label>
            <input type="text" name="fullName" value={form.fullName} onChange={handleChange} placeholder="Name" maxLength={50} />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input type="text" value={user?.username} disabled className="disabled-input" />
          </div>

          <div className="form-group">
            <label>Website</label>
            <input type="url" name="website" value={form.website} onChange={handleChange} placeholder="Website" />
          </div>

          <div className="form-group">
            <label>Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} placeholder="Bio" maxLength={150} rows={3} />
            <span className="char-count">{form.bio.length}/150</span>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input type="checkbox" name="isPrivate" checked={form.isPrivate} onChange={handleChange} />
              Private Account
            </label>
            <p className="hint">When your account is private, only people you approve can see your photos and videos.</p>
          </div>

          <button type="submit" className="save-btn" disabled={loading}>
            {loading ? 'Saving…' : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
