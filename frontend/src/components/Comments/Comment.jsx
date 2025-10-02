import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { formatDateTime } from "../../utils/helpers";
import { likesAPI } from "../../utils/api";
import {
  User,
  Heart,
  Reply,
  Edit,
  Trash2,
  MoreHorizontal,
  Clock,
} from "lucide-react";

const Comment = ({
  comment,
  onEdit,
  onDelete,
  onReply,
  level = 0,
  showActions = true,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [isLiked, setIsLiked] = useState(comment.isLikedByUser || false);
  const [likesCount, setLikesCount] = useState(comment.likes_count || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);

  const canEdit = user && user.id === comment.author_id;
  const canDelete =
    user && (user.id === comment.author_id || user.role === "admin");
  const maxLevel = 3; // Maximum nesting level for replies

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated || isLiking) return;

    setIsLiking(true);
    try {
      const response = await likesAPI.toggleCommentLike(comment.id);
      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      const { action, likesCount: newLikesCount, liked, likes_count } = data;

      // Use the correct field based on what's available
      const isLikedResult = action === "liked" || liked;
      const newCount =
        newLikesCount !== undefined ? newLikesCount : likes_count;

      setIsLiked(isLikedResult);
      setLikesCount(newCount);
    } catch (error) {
      console.error("Error toggling like:", error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleEdit = () => {
    setShowMenu(false);
    onEdit && onEdit(comment);
  };

  const handleDelete = () => {
    setShowMenu(false);
    onDelete && onDelete(comment);
  };

  const handleReply = () => {
    setShowReplyForm(!showReplyForm);
    onReply && onReply(comment);
  };

  return (
    <div
      className={`${level > 0 ? "ml-8 mt-4" : "mt-6"} ${
        level > 0 ? "border-l-2 border-gray-100 pl-4" : ""
      }`}
    >
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
              {comment.avatar_url ? (
                <img
                  src={comment.avatar_url}
                  alt={comment.username}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <User size={16} className="text-primary-600" />
              )}
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">
                {comment.first_name} {comment.last_name}
              </p>
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <span>@{comment.username}</span>
                <span>•</span>
                <Clock size={12} />
                <span>{formatDateTime(comment.created_at)}</span>
                {comment.updated_at !== comment.created_at && (
                  <>
                    <span>•</span>
                    <span className="italic">edited</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Actions Menu */}
          {showActions && (canEdit || canDelete) && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
              >
                <MoreHorizontal size={16} />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                  <div className="py-1">
                    {canEdit && (
                      <button
                        onClick={handleEdit}
                        className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Edit size={14} />
                        <span>Edit</span>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={handleDelete}
                        className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="mb-3">
          {comment.parent_id && comment.parent_username && (
            <p className="text-sm text-gray-500 mb-2">
              Replying to{" "}
              <span className="font-medium text-primary-600">
                @{comment.parent_username}
              </span>
            </p>
          )}
          <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
            {comment.content}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Like Button */}
            <button
              onClick={handleLike}
              disabled={!isAuthenticated || isLiking}
              className={`flex items-center space-x-1 transition-colors ${
                isLiked
                  ? "text-red-500 hover:text-red-600"
                  : "text-gray-500 hover:text-red-500"
              } ${!isAuthenticated ? "cursor-not-allowed opacity-50" : ""}`}
            >
              <Heart size={14} className={isLiked ? "fill-current" : ""} />
              <span className="text-xs font-medium">{likesCount}</span>
            </button>

            {/* Reply Button */}
            {isAuthenticated && level < maxLevel && (
              <button
                onClick={handleReply}
                className="flex items-center space-x-1 text-gray-500 hover:text-primary-600 transition-colors"
              >
                <Reply size={14} />
                <span className="text-xs font-medium">Reply</span>
              </button>
            )}
          </div>

          {/* Comment ID for debugging */}
          {process.env.NODE_ENV === "development" && (
            <span className="text-xs text-gray-400">#{comment.id}</span>
          )}
        </div>

        {/* Reply Form */}
        {showReplyForm && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <CommentForm
              postId={comment.post_id}
              parentId={comment.id}
              placeholder={`Reply to @${comment.username}...`}
              onSubmit={() => setShowReplyForm(false)}
              onCancel={() => setShowReplyForm(false)}
            />
          </div>
        )}
      </div>

      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-2">
          {comment.replies.map((reply) => (
            <Comment
              key={reply.id}
              comment={reply}
              onEdit={onEdit}
              onDelete={onDelete}
              onReply={onReply}
              level={level + 1}
              showActions={showActions}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Simple Comment Form Component (placeholder)
const CommentForm = ({ postId, parentId, placeholder, onSubmit, onCancel }) => {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      // TODO: Implement comment submission
      console.log("Submitting comment:", { postId, parentId, content });
      onSubmit && onSubmit();
      setContent("");
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder || "Write a comment..."}
        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
        rows={3}
        disabled={isSubmitting}
      />
      <div className="flex items-center space-x-2">
        <button
          type="submit"
          disabled={!content.trim() || isSubmitting}
          className="btn-primary btn-sm"
        >
          {isSubmitting ? "Posting..." : "Post Reply"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary btn-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default Comment;
