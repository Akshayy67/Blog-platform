import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePost } from "../hooks/usePosts";
import PostForm from "../components/Forms/PostForm";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import ErrorMessage from "../components/UI/ErrorMessage";

const EditPost = () => {
  const { id } = useParams();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { post, loading, error } = usePost(id);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login", {
        state: {
          from: { pathname: `/edit-post/${id}` },
          message: "Please log in to edit posts.",
        },
      });
    }
  }, [isAuthenticated, authLoading, navigate, id]);

  useEffect(() => {
    if (post && user && !authLoading) {
      // Check if user can edit this post (author or admin)
      const canEdit = user.id === post.author_id || user.role === "admin";
      if (!canEdit) {
        navigate("/", {
          state: {
            message: "You don't have permission to edit this post.",
            type: "error",
          },
        });
      }
    }
  }, [post, user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorMessage message="Post not found" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PostForm post={post} onSuccess={() => navigate(`/post/${post.slug}`)} />
    </div>
  );
};

export default EditPost;
