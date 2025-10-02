import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../hooks/usePosts";
import { useDeletePost } from "../hooks/usePosts";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import ErrorMessage from "../components/UI/ErrorMessage";
import PostCard from "../components/Posts/PostCard";
import { PenTool, Plus, Filter } from "lucide-react";

const MyPosts = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("all");

  const { posts, loading, error, pagination, refetch } = usePosts({
    author: user?.id,
    status: statusFilter === "all" ? undefined : statusFilter,
  });

  const { deletePost, loading: deleteLoading } = useDeletePost();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/login", {
        state: {
          from: { pathname: "/my-posts" },
          message: "Please log in to view your posts.",
        },
      });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleEdit = (post) => {
    navigate(`/edit-post/${post.id}`);
  };

  const handleDelete = async (post) => {
    if (window.confirm(`Are you sure you want to delete "${post.title}"?`)) {
      const result = await deletePost(post.id);
      if (result.success) {
        refetch(); // Refresh the posts list
      }
    }
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    refetch({ status: status === "all" ? undefined : status });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <PenTool className="mr-3" size={32} />
            My Posts
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your blog posts and drafts
          </p>
        </div>

        <Link
          to="/create-post"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>New Post</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter size={20} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">
              Filter by status:
            </span>
          </div>

          <div className="flex space-x-2">
            {["all", "published", "draft"].map((status) => (
              <button
                key={status}
                onClick={() => handleStatusFilter(status)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  statusFilter === status
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <ErrorMessage
          message={error}
          onClose={() => refetch()}
          className="mb-8"
        />
      )}

      {/* Posts List */}
      {loading ? (
        <LoadingSpinner size="lg" className="min-h-[400px]" />
      ) : posts.length === 0 ? (
        <div className="text-center py-12">
          <PenTool size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {statusFilter === "all"
              ? "No posts yet"
              : `No ${statusFilter} posts`}
          </h3>
          <p className="text-gray-600 mb-6">
            {statusFilter === "all"
              ? "Start writing your first blog post to share your thoughts with the world."
              : `You don't have any ${statusFilter} posts yet.`}
          </p>
          <Link to="/create-post" className="btn-primary">
            Create Your First Post
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                showActions={true}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <nav className="flex space-x-2">
                {pagination.hasPrevPage && (
                  <button
                    onClick={() =>
                      refetch({ page: pagination.currentPage - 1 })
                    }
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Previous
                  </button>
                )}

                {Array.from(
                  { length: pagination.totalPages },
                  (_, i) => i + 1
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => refetch({ page })}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${
                      page === pagination.currentPage
                        ? "text-white bg-primary-600 border border-primary-600"
                        : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {pagination.hasNextPage && (
                  <button
                    onClick={() =>
                      refetch({ page: pagination.currentPage + 1 })
                    }
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Next
                  </button>
                )}
              </nav>
            </div>
          )}
        </>
      )}

      {/* Loading overlay for delete action */}
      {deleteLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <LoadingSpinner size="sm" />
            <span>Deleting post...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPosts;
