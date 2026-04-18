import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import './Profile.css';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, age: user.age, bio: user.bio || '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const photoUrl = user.photo ? `http://localhost:5000${user.photo}` : null;

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    if (parseInt(form.age) < 18) { toast.error('Age must be 18+'); return; }
    setSaving(true);
    try {
      const res = await api.put('/profiles/me', form);
      updateUser(res.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Photo must be under 5MB'); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await api.post('/profiles/me/photo', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser({ photo: res.data.photo });
      toast.success('Photo updated!');
    } catch (err) {
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <h1>My Profile</h1>
        <div className="profile-photo-section">
          <div
            className="profile-photo"
            style={{ background: photoUrl ? `url(${photoUrl}) center/cover` : 'linear-gradient(135deg, #fce4ec, #f8bbd0)' }}
            onClick={() => fileRef.current.click()}
          >
            {!photoUrl && <span className="photo-placeholder">👤</span>}
            <div className="photo-overlay">{uploading ? 'Uploading...' : '📷 Change Photo'}</div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
          <p className="photo-hint">Click photo to change</p>
        </div>
        <form onSubmit={handleSave} className="profile-form">
          <div className="form-group">
            <label>Name</label>
            <input name="name" value={form.