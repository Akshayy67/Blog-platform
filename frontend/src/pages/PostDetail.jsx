import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePostBySlug } from "../hooks/usePosts";

import LoadingSpinner from "../components/UI/LoadingSpinner";
import ErrorMessage from "../components/UI/ErrorMessage";
import CommentsList from "../components/Comments/CommentsList";
import { formatDateTime } from "../utils/helpers";
import {
  User,
  Clock,
  Edit,
  Trash2,
  Heart,
  MessageCircle,
  Share2,
  ArrowLeft,
  Eye,
} from "lucide-react";

const PostDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { post, loading: postLoading, error: postError } = usePostBySlug(slug);

  const canEdit =
    user && post && (user.id === post.author_id || user.role === "admin");
  const canDelete =
    user && post && (user.id === post.author_id || user.role === "admin");

  const handleEdit = () => {
    navigate(`/edit-post/${post.id}`);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      // TODO: Implement delete functionality
      console.log("Delete post:", post.id);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: window.location.href,
        });
      } catch (error) {
        console.log("Error sharing:", error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  if (postLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <LoadingSpinner size="lg" className="min-h-[400px]" />
      </div>
    );
  }

  if (postError || !post) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorMessage
          message={postError || "Post not found"}
          className="mb-8"
        />
        <Link
          to="/"
          className="btn-secondary inline-flex items-center space-x-2"
        >
          <ArrowLeft size={18} />
          <span>Back to Home</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="btn-secondary inline-flex items-center space-x-2"
        >
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>
      </div>

      {/* Post Content */}
      <article className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Featured Image */}
        {post.featured_image && (
          <div className="w-full h-64 md:h-96">
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                {post.avatar_url ? (
                  <img
                    src={post.avatar_url}
                    alt={post.username}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <User size={24} className="text-primary-600" />
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {post.first_name} {post.last_name}
                </p>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>@{post.username}</span>
                  <span>•</span>
                  <Clock size={14} />
                  <span>{formatDateTime(post.created_at)}</span>
                  {post.updated_at !== post.created_at && (
                    <>
                      <span>•</span>
                      <span className="italic">edited</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={handleShare}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                title="Share"
              >
                <Share2 size={20} />
              </button>

              {canEdit && (
                <button
                  onClick={handleEdit}
                  className="p-2 text-gray-400 hover:text-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                  title="Edit"
                >
                  <Edit size={20} />
                </button>
              )}

              {canDelete && (
                <button
                  onClick={handleDelete}
                  className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
            {post.title}
          </h1>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-xl text-gray-600 mb-8 leading-relaxed italic">
              {post.excerpt}
            </p>
          )}

          {/* Content */}
          <div className="prose max-w-none mb-8">
            <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
              {post.content}
            </div>
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mb-8">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-1 text-gray-500">
                <Heart size={18} />
                <span className="font-medium">{post.likes_count || 0}</span>
              </div>
              <div className="flex items-center space-x-1 text-gray-500">
                <MessageCircle size={18} />
                <span className="font-medium">{post.comments_count || 0}</span>
              </div>
              {post.views_count && (
                <div className="flex items-center space-x-1 text-gray-500">
                  <Eye size={18} />
                  <span className="font-medium">{post.views_count}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <div className="mt-8" id="comments">
        <CommentsList postId={post.id} />
      </div>
    </div>
  );
};

export default PostDetail;
