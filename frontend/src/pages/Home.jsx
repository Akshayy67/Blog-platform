import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { usePosts } from "../hooks/usePosts";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import ErrorMessage from "../components/UI/ErrorMessage";
import PostCard from "../components/Posts/PostCard";
import { Search, TrendingUp } from "lucide-react";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { posts, loading, error, pagination, refetch } = usePosts({
    page: currentPage,
    limit: 10,
    search: searchTerm,
  });

  // Listen for posts updates and refresh
  useEffect(() => {
    const handleStorageChange = () => {
      refetch({ page: currentPage, search: searchTerm });
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // Page became visible, check for updates
        const lastUpdate = localStorage.getItem("postsUpdated");
        if (lastUpdate) {
          refetch({ page: currentPage, search: searchTerm });
          localStorage.removeItem("postsUpdated");
        }
      }
    };

    const handleFocus = () => {
      const lastUpdate = localStorage.getItem("postsUpdated");
      if (lastUpdate) {
        refetch({ page: currentPage, search: searchTerm });
        localStorage.removeItem("postsUpdated");
      }
    };

    const handlePostsUpdated = () => {
      refetch({ page: currentPage, search: searchTerm });
      localStorage.removeItem("postsUpdated");
    };

    // Listen for various events
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("postsUpdated", handlePostsUpdated);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Check immediately on mount
    handleFocus();

    // Also set up a periodic check (every 2 seconds) for demo purposes
    const interval = setInterval(() => {
      const lastUpdate = localStorage.getItem("postsUpdated");
      if (lastUpdate) {
        refetch({ page: currentPage, search: searchTerm });
        localStorage.removeItem("postsUpdated");
      }
    }, 2000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("postsUpdated", handlePostsUpdated);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(interval);
    };
  }, [currentPage, searchTerm, refetch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    refetch({ page: 1, search: searchTerm });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    refetch({ page, search: searchTerm });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading && posts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <LoadingSpinner size="lg" className="min-h-[400px]" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
          Welcome to <span className="text-primary-600">BlogPlatform</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Discover amazing stories, share your thoughts, and connect with
          writers from around the world.
        </p>

        {!isAuthenticated && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-lg px-8 py-3">
              Start Writing
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-3">
              Sign In
            </Link>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 btn-primary py-2 px-4"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <ErrorMessage
          message={error}
          onClose={() => refetch()}
          className="mb-8"
        />
      )}

      {/* Posts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <TrendingUp className="mr-2" size={24} />
              Latest Posts
            </h2>
            {searchTerm && (
              <p className="text-gray-600">
                {pagination.totalPosts} result
                {pagination.totalPosts !== 1 ? "s" : ""} for "{searchTerm}"
              </p>
            )}
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">
                {searchTerm
                  ? "No posts found matching your search."
                  : "No posts available yet."}
              </p>
              {isAuthenticated && !searchTerm && (
                <Link
                  to="/create-post"
                  className="btn-primary mt-4 inline-block"
                >
                  Write the First Post
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} showActions={false} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <nav className="flex space-x-2">
                {pagination.hasPrevPage && (
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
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
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${
                      page === currentPage
                        ? "text-white bg-primary-600 border border-primary-600"
                        : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {pagination.hasNextPage && (
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Next
                  </button>
                )}
              </nav>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            {/* Welcome Card */}
            {!isAuthenticated && (
              <div className="card card-body text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Join Our Community
                </h3>
                <p className="text-gray-600 mb-4">
                  Share your stories and connect with readers worldwide.
                </p>
                <Link to="/register" className="btn-primary w-full">
                  Get Started
                </Link>
              </div>
            )}

            {/* Stats Card */}
            <div className="card card-body">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Platform Stats
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Posts</span>
                  <span className="font-semibold">{pagination.totalPosts}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Writers</span>
                  <span className="font-semibold">1,234</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Stories Shared</span>
                  <span className="font-semibold">5,678</span>
                </div>
              </div>
            </div>

            {/* Popular Tags */}
            <div className="card card-body">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Popular Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {[
                  "Technology",
                  "Lifestyle",
                  "Travel",
                  "Food",
                  "Health",
                  "Business",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 cursor-pointer transition-colors"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
