import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import {
  AiOutlineHome, AiFillHome,
  AiOutlineCompass, AiFillCompass,
  AiOutlineHeart, AiFillHeart,
  AiOutlineSend,
  AiOutlinePlusSquare,
  AiOutlineSearch
} from 'react-icons/ai';
import CreatePostModal from '../post/CreatePostModal';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showCreate, setShowCreate] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef();
  const menuRef = useRef();

  const path = location.pathname;

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.length >= 1) {
      const { data } = await api.get(`/users/search?q=${q}`);
      setSearchResults(data);
      setShowSearch(true);
    } else {
      setShowSearch(false);
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-inner">
          <Link to="/" className="nav-logo">Instagram</Link>

          <div className="nav-search" ref={searchRef}>
            <AiOutlineSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => searchQuery && setShowSearch(true)}
            />
            {showSearch && searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map(u => (
                  <Link key={u._id} to={`/${u.username}`} className="search-result" onClick={() => setShowSearch(false)}>
                    <img src={u.avatar} alt={u.username} />
                    <div>
                      <p className="username">{u.username}</p>
                      <p className="fullname">{u.fullName}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="nav-actions">
            <Link to="/" className="nav-icon">
              {path === '/' ? <AiFillHome /> : <AiOutlineHome />}
            </Link>

            <Link to="/messages" className="nav-icon">
              <AiOutlineSend />
            </Link>

            <button className="nav-icon" onClick={() => setShowCreate(true)}>
              <AiOutlinePlusSquare />
            </button>

            <Link to="/explore" className="nav-icon">
              {path === '/explore' ? <AiFillCompass /> : <AiOutlineCompass />}
            </Link>

            <Link to="/notifications" className="nav-icon">
              {path === '/notifications' ? <AiFillHeart /> : <AiOutlineHeart />}
            </Link>

            <div className="nav-avatar" ref={menuRef} onClick={() => setShowMenu(!showMenu)}>
              <img src={user?.avatar} alt={user?.username} />
              {showMenu && (
                <div className="nav-menu">
                  <Link to={`/${user?.username}`} onClick={() => setShowMenu(false)}>Profile</Link>
                  <Link to="/accounts/edit" onClick={() => setShowMenu(false)}>Settings</Link>
                  <hr />
                  <button onClick={() => { logout(); navigate('/login'); }}>Log out</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showCreate && <CreatePostModal onClose={() => setShowCreate(false)} />}
    </>
  );
}