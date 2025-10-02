import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCreateComment } from '../../hooks/useComments';
import LoadingSpinner from '../UI/LoadingSpinner';
import ErrorMessage from '../UI/ErrorMessage';
import SuccessMessage from '../UI/SuccessMessage';
import { Send, X, User } from 'lucide-react';

const CommentForm = ({ 
  postId, 
  parentId = null, 
  placeholder = "Write a comment...",
  onSuccess,
  onCancel,
  autoFocus = false,
  className = ""
}) => {
  const { user, isAuthenticated } = useAuth();
  const { createComment, loading, error } = useCreateComment();
  
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const [isExpanded, setIsExpanded] = useState(autoFocus);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim() || !isAuthenticated) {
      return;
    }

    const commentData = {
      post_id: postId,
      content: content.trim(),
      parent_id: parentId,
    };

    const result = await createComment(commentData);

    if (result.success) {
      setContent('');
      setMessage('Comment posted successfully!');
      setIsExpanded(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
      
      // Call success callback if provided
      if (onSuccess) {
        onSuccess(result.comment);
      }
    }
  };

  const handleCancel = () => {
    setContent('');
    setIsExpanded(false);
    setMessage('');
    
    if (onCancel) {
      onCancel();
    }
  };

  const handleFocus = () => {
    if (isAuthenticated) {
      setIsExpanded(true);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={`bg-gray-50 rounded-lg p-4 text-center ${className}`}>
        <p className="text-gray-600 mb-3">
          Please log in to leave a comment.
        </p>
        <a
          href="/login"
          className="btn-primary inline-block"
        >
          Sign In
        </a>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Messages */}
      {message && (
        <div className="p-4 pb-0">
          <SuccessMessage 
            message={message} 
            onClose={() => setMessage('')}
          />
        </div>
      )}
      
      {error && (
        <div className="p-4 pb-0">
          <ErrorMessage 
            message={error} 
            onClose={() => setMessage('')}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-4">
        {/* User Info */}
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.username}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <User size={16} className="text-primary-600" />
            )}
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">
              {user.first_name} {user.last_name}
            </p>
            <p className="text-xs text-gray-500">@{user.username}</p>
          </div>
        </div>

        {/* Comment Input */}
        <div className="relative">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={handleFocus}
            placeholder={placeholder}
            className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all ${
              isExpanded ? 'min-h-[100px]' : 'min-h-[60px]'
            }`}
            disabled={loading}
            autoFocus={autoFocus}
          />
          
          {/* Character count */}
          {isExpanded && (
            <div className="absolute bottom-2 right-2 text-xs text-gray-400">
              {content.length}/1000
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {isExpanded && (
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">
              {parentId ? (
                <span>Replying to comment</span>
              ) : (
                <span>Be respectful and constructive in your comments.</span>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary btn-sm flex items-center space-x-1"
                disabled={loading}
              >
                <X size={16} />
                <span>Cancel</span>
              </button>
              
              <button
                type="submit"
                disabled={!content.trim() || loading || content.length > 1000}
                className="btn-primary btn-sm flex items-center space-x-1"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Send size={16} />
                    <span>{parentId ? 'Reply' : 'Comment'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Quick actions when not expanded */}
        {!isExpanded && content.trim() && (
          <div className="flex justify-end mt-2">
            <button
              type="submit"
              disabled={loading || content.length > 1000}
              className="btn-primary btn-sm flex items-center space-x-1"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Send size={16} />
                  <span>Post</span>
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default CommentForm;
