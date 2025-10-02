import React, { useState } from 'react';
import { useComments, useDeleteComment } from '../../hooks/useComments';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../UI/LoadingSpinner';
import ErrorMessage from '../UI/ErrorMessage';
import Comment from './Comment';
import CommentForm from './CommentForm';
import { MessageCircle, SortAsc, SortDesc } from 'lucide-react';

const CommentsList = ({ postId, className = "" }) => {
  const { user } = useAuth();
  const { 
    comments, 
    loading, 
    error, 
    refetch, 
    addComment, 
    updateComment, 
    removeComment 
  } = useComments(postId);
  
  const { deleteComment, loading: deleteLoading } = useDeleteComment();
  
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' or 'oldest'
  const [editingComment, setEditingComment] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);

  // Sort comments based on selected order
  const sortedComments = [...comments].sort((a, b) => {
    const dateA = new Date(a.created_at);
    const dateB = new Date(b.created_at);
    
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // Organize comments into threads (parent comments with their replies)
  const organizeComments = (comments) => {
    const commentMap = {};
    const rootComments = [];

    // First pass: create a map of all comments
    comments.forEach(comment => {
      commentMap[comment.id] = { ...comment, replies: [] };
    });

    // Second pass: organize into threads
    comments.forEach(comment => {
      if (comment.parent_id && commentMap[comment.parent_id]) {
        commentMap[comment.parent_id].replies.push(commentMap[comment.id]);
      } else {
        rootComments.push(commentMap[comment.id]);
      }
    });

    return rootComments;
  };

  const threadedComments = organizeComments(sortedComments);

  const handleCommentSuccess = (newComment) => {
    addComment(newComment);
    setReplyingTo(null);
  };

  const handleEdit = (comment) => {
    setEditingComment(comment);
    setReplyingTo(null);
  };

  const handleEditSuccess = (updatedComment) => {
    updateComment(updatedComment.id, updatedComment);
    setEditingComment(null);
  };

  const handleEditCancel = () => {
    setEditingComment(null);
  };

  const handleDelete = async (comment) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      const result = await deleteComment(comment.id);
      if (result.success) {
        removeComment(comment.id);
      }
    }
  };

  const handleReply = (comment) => {
    setReplyingTo(comment);
    setEditingComment(null);
  };

  const handleReplyCancel = () => {
    setReplyingTo(null);
  };

  const handleSortChange = (newSortOrder) => {
    setSortOrder(newSortOrder);
  };

  if (loading) {
    return (
      <div className={`${className}`}>
        <LoadingSpinner size="md" className="py-8" />
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center">
          <MessageCircle className="mr-2" size={24} />
          Comments ({comments.length})
        </h3>
        
        {/* Sort Options */}
        {comments.length > 1 && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Sort by:</span>
            <button
              onClick={() => handleSortChange('newest')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-md text-sm transition-colors ${
                sortOrder === 'newest'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <SortDesc size={16} />
              <span>Newest</span>
            </button>
            <button
              onClick={() => handleSortChange('oldest')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-md text-sm transition-colors ${
                sortOrder === 'oldest'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <SortAsc size={16} />
              <span>Oldest</span>
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <ErrorMessage 
          message={error} 
          onClose={() => refetch()} 
          className="mb-6"
        />
      )}

      {/* Main Comment Form */}
      <div className="mb-8">
        <CommentForm
          postId={postId}
          onSuccess={handleCommentSuccess}
          placeholder="Share your thoughts..."
        />
      </div>

      {/* Comments List */}
      {threadedComments.length === 0 ? (
        <div className="text-center py-12">
          <MessageCircle size={48} className="mx-auto text-gray-300 mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No comments yet</h4>
          <p className="text-gray-500">Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {threadedComments.map((comment) => (
            <div key={comment.id}>
              {/* Main Comment */}
              {editingComment && editingComment.id === comment.id ? (
                <CommentEditForm
                  comment={editingComment}
                  onSuccess={handleEditSuccess}
                  onCancel={handleEditCancel}
                />
              ) : (
                <Comment
                  comment={comment}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onReply={handleReply}
                  level={0}
                />
              )}

              {/* Reply Form */}
              {replyingTo && replyingTo.id === comment.id && (
                <div className="ml-12 mt-4">
                  <CommentForm
                    postId={postId}
                    parentId={comment.id}
                    onSuccess={handleCommentSuccess}
                    onCancel={handleReplyCancel}
                    placeholder={`Reply to @${comment.username}...`}
                    autoFocus={true}
                  />
                </div>
              )}

              {/* Nested Replies */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="ml-8 mt-4 space-y-4">
                  {comment.replies.map((reply) => (
                    <div key={reply.id}>
                      {editingComment && editingComment.id === reply.id ? (
                        <CommentEditForm
                          comment={editingComment}
                          onSuccess={handleEditSuccess}
                          onCancel={handleEditCancel}
                        />
                      ) : (
                        <Comment
                          comment={reply}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                          onReply={handleReply}
                          level={1}
                        />
                      )}

                      {/* Reply to Reply Form */}
                      {replyingTo && replyingTo.id === reply.id && (
                        <div className="ml-8 mt-4">
                          <CommentForm
                            postId={postId}
                            parentId={reply.id}
                            onSuccess={handleCommentSuccess}
                            onCancel={handleReplyCancel}
                            placeholder={`Reply to @${reply.username}...`}
                            autoFocus={true}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Loading overlay for delete action */}
      {deleteLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <LoadingSpinner size="sm" />
            <span>Deleting comment...</span>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple Comment Edit Form Component
const CommentEditForm = ({ comment, onSuccess, onCancel }) => {
  const [content, setContent] = useState(comment.content);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    try {
      // TODO: Implement comment update API call
      const updatedComment = { ...comment, content: content.trim() };
      onSuccess(updatedComment);
    } catch (error) {
      console.error('Error updating comment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          rows={3}
          disabled={loading}
        />
        <div className="flex items-center justify-end space-x-2 mt-3">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary btn-sm"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!content.trim() || loading}
            className="btn-primary btn-sm"
          >
            {loading ? 'Updating...' : 'Update'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CommentsList;
