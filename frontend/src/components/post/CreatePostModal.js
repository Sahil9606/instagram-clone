import React, { useState, useRef } from 'react';
import api from '../../utils/api';
import { AiOutlineClose, AiOutlinePicture } from 'react-icons/ai';
import './CreatePostModal.css';

export default function CreatePostModal({ onClose, onCreated }) {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [tags, setTags] = useState('');
  const [step, setStep] = useState('select'); // select | edit | share
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    if (!selected.length) return;
    setFiles(selected);
    setPreviews(selected.map(f => ({ url: URL.createObjectURL(f), type: f.type.startsWith('video') ? 'video' : 'image' })));
    setStep('edit');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    if (!dropped.length) return;
    setFiles(dropped);
    setPreviews(dropped.map(f => ({ url: URL.createObjectURL(f), type: f.type.startsWith('video') ? 'video' : 'image' })));
    setStep('edit');
  };

  const handleSubmit = async () => {
    if (!files.length) return;
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      files.forEach(f => formData.append('media', f));
      formData.append('caption', caption);
      formData.append('location', location);
      formData.append('tags', tags);
      const { data } = await api.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      onCreated?.(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="create-post-modal">
        <div className="modal-header">
          {step === 'edit' && <button onClick={() => setStep('select')} className="back-btn">Back</button>}
          <h3>Create new post</h3>
          {step === 'edit'
            ? <button className="share-btn" onClick={handleSubmit} disabled={loading}>{loading ? 'Sharing…' : 'Share'}</button>
            : <button className="close-btn" onClick={onClose}><AiOutlineClose /></button>
          }
        </div>

        {error && <p className="modal-error">{error}</p>}

        {step === 'select' ? (
          <div className="upload-area" onDrop={handleDrop} onDragOver={(e) => e.preventDefault()} onClick={() => fileRef.current.click()}>
            <AiOutlinePicture className="upload-icon" />
            <p className="upload-title">Drag photos and videos here</p>
            <p className="upload-sub">Share up to 10 items</p>
            <button className="select-btn" type="button">Select from computer</button>
            <input ref={fileRef} type="file" accept="image/*,video/*" multiple hidden onChange={handleFiles} />
          </div>
        ) : (
          <div className="edit-area">
            <div className="preview-section">
              {previews.length > 0 && (
                previews[0].type === 'video'
                  ? <video src={previews[0].url} controls className="preview-media" />
                  : <img src={previews[0].url} alt="preview" className="preview-media" />
              )}
              {previews.length > 1 && (
                <div className="preview-thumbs">
                  {previews.map((p, i) => (
                    <img key={i} src={p.url} alt={`preview-${i}`} className="thumb" />
                  ))}
                </div>
              )}
            </div>
            <div className="caption-section">
              <textarea
                placeholder="Write a caption…"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={2200}
                rows={4}
              />
              <p className="char-count">{caption.length}/2200</p>
              <input type="text" placeholder="Add location" value={location} onChange={(e) => setLocation(e.target.value)} className="location-input" />
              <input type="text" placeholder="Tags (comma separated)" value={tags} onChange={(e) => setTags(e.target.value)} className="location-input" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
