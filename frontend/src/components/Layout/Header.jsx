import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  PenTool, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Home, 
  Settings,
  Shield
} from 'lucide-react';

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-surface-100/60 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link 
              to="/" 
              className="text-2xl font-extrabold tracking-tight text-white hover:text-primary-300 transition-colors"
              onClick={closeMobileMenu}
            >
              GlowBlog
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-1"
            >
              <Home size={18} />
              <span>Home</span>
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link 
                  to="/create-post" 
                  className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-1"
                >
                  <PenTool size={18} />
                  <span>Write</span>
                </Link>
                
                <div className="relative group">
                  <button className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-1">
                    <User size={18} />
                    <span>{user?.username}</span>
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-56 bg-surface-200/90 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="py-1">
                      <Link 
                        to="/profile" 
                        className="block px-4 py-2 text-sm text-gray-100 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center space-x-2">
                          <User size={16} />
                          <span>Profile</span>
                        </div>
                      </Link>
                      
                      <Link 
                        to="/my-posts" 
                        className="block px-4 py-2 text-sm text-gray-100 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center space-x-2">
                          <PenTool size={16} />
                          <span>My Posts</span>
                        </div>
                      </Link>
                      
                      <Link 
                        to="/settings" 
                        className="block px-4 py-2 text-sm text-gray-100 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center space-x-2">
                          <Settings size={16} />
                          <span>Settings</span>
                        </div>
                      </Link>
                      
                      {user?.role === 'admin' && (
                        <Link 
                          to="/admin" 
                          className="block px-4 py-2 text-sm text-gray-100 hover:bg-white/10 transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <Shield size={16} />
                            <span>Admin Panel</span>
                          </div>
                        </Link>
                      )}
                      
                      <hr className="my-1 border-white/10" />
                      
                      <button 
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-100 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center space-x-2">
                          <LogOut size={16} />
                          <span>Logout</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-gray-200 hover:text-primary-300 transition-colors"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="btn-primary"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-gray-200 hover:text-primary-300 transition-colors"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 py-4 bg-surface-100/60 backdrop-blur-xl">
            <nav className="flex flex-col space-y-4">
              <Link 
                to="/" 
                className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-2"
                onClick={closeMobileMenu}
              >
                <Home size={18} />
                <span>Home</span>
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/create-post" 
                    className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-2"
                    onClick={closeMobileMenu}
                  >
                    <PenTool size={18} />
                    <span>Write</span>
                  </Link>
                  
                  <Link 
                    to="/profile" 
                    className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-2"
                    onClick={closeMobileMenu}
                  >
                    <User size={18} />
                    <span>Profile</span>
                  </Link>
                  
                  <Link 
                    to="/my-posts" 
                    className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-2"
                    onClick={closeMobileMenu}
                  >
                    <PenTool size={18} />
                    <span>My Posts</span>
                  </Link>
                  
                  <Link 
                    to="/settings" 
                    className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-2"
                    onClick={closeMobileMenu}
                  >
                    <Settings size={18} />
                    <span>Settings</span>
                  </Link>
                  
                  {user?.role === 'admin' && (
                    <Link 
                      to="/admin" 
                      className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-2"
                      onClick={closeMobileMenu}
                    >
                      <Shield size={18} />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                  
                  <button 
                    onClick={handleLogout}
                    className="text-gray-200 hover:text-primary-300 transition-colors flex items-center space-x-2 text-left"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="text-gray-200 hover:text-primary-300 transition-colors"
                    onClick={closeMobileMenu}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="btn-primary inline-block text-center"
                    onClick={closeMobileMenu}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
