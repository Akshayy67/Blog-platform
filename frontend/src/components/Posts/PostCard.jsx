import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { formatDate, truncateText } from "../../utils/helpers";
import { likesAPI } from "../../utils/api";
import {
  User,
  Clock,
  MessageCircle,
  Heart,
  Edit,
  Trash2,
  MoreHorizontal,
  Eye,
} from "lucide-react";

const PostCard = ({ post, onEdit, onDelete, showActions = false }) => {
  const { user, isAuthenticated } = useAuth();
  const [isLiked, setIsLiked] = useState(post.isLikedByUser || false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const canEdit = user && (user.id === post.author_id || user.role === "admin");
  const canDelete =
    user && (user.id === post.author_id || user.role === "admin");

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated || isLiking) return;

    setIsLiking(true);
    try {
      const response = await likesAPI.togglePostLike(post.id);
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

  const handleEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    onEdit && onEdit(post);
  };

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowMenu(false);
    onDelete && onDelete(post);
  };

  return (
    <article className="card hover:shadow-lg transition-all duration-200 group">
      <div className="card-body">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
              {post.avatar_url ? (
                <img
                  src={post.avatar_url}
                  alt={post.username}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
                />
              ) : (
                <User size={16} className="sm:size-5 text-primary-600" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-gray-900 text-sm sm:text-base truncate">
                {post.first_name} {post.last_name}
              </p>
              <div className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-500">
                <span className="truncate">@{post.username}</span>
                <span className="hidden sm:inline">•</span>
                <Clock size={12} className="sm:size-3.5 flex-shrink-0" />
                <span className="truncate">{formatDate(post.created_at)}</span>
              </div>
            </div>
          </div>

          {/* Actions Menu */}
          {showActions && (canEdit || canDelete) && (
            <div className="relative">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
              >
                <MoreHorizontal size={20} />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                  <div className="py-1">
                    {canEdit && (
                      <button
                        onClick={handleEdit}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Edit size={16} />
                        <span>Edit Post</span>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={handleDelete}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={16} />
                        <span>Delete Post</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="mb-4">
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        )}

        {/* Content */}
        <Link to={`/post/${post.slug}`} className="block">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors line-clamp-2">
            {post.title}
          </h3>

          <p className="text-gray-600 mb-4 leading-relaxed text-sm sm:text-base line-clamp-3">
            {truncateText(post.excerpt || post.content, 200)}
          </p>
        </Link>

        {/* Status Badge */}
        {post.status && post.status !== "published" && (
          <div className="mb-4">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                post.status === "draft"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
            </span>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-4 sm:space-x-6">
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
              <Heart
                size={16}
                className={`sm:size-4.5 ${isLiked ? "fill-current" : ""}`}
              />
              <span className="text-xs sm:text-sm font-medium">
                {likesCount}
              </span>
            </button>

            {/* Comments */}
            <Link
              to={`/post/${post.slug}#comments`}
              className="flex items-center space-x-1 text-gray-500 hover:text-primary-600 transition-colors"
            >
              <MessageCircle size={16} className="sm:size-4.5" />
              <span className="text-xs sm:text-sm font-medium">
                {post.comments_count || 0}
              </span>
            </Link>

            {/* Views (if available) */}
            {post.views_count && (
              <div className="flex items-center space-x-1 text-gray-500">
                <Eye size={16} className="sm:size-4.5" />
                <span className="text-xs sm:text-sm font-medium">
                  {post.views_count}
                </span>
              </div>
            )}
          </div>

          {/* Read More */}
          <Link
            to={`/post/${post.slug}`}
            className="text-primary-600 hover:text-primary-700 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap"
          >
            Read more →
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
