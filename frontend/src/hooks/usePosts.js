import { useState, useEffect } from "react";
import { postsAPI } from "../utils/api";
import { getErrorMessage } from "../utils/helpers";

export const usePosts = (initialParams = {}) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalPosts: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const fetchPosts = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const response = await postsAPI.getAllPosts({
        ...initialParams,
        ...params,
      });
      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      const { posts: fetchedPosts, pagination: paginationData } = data;

      setPosts(fetchedPosts);
      setPagination(paginationData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const refetch = (params = {}) => {
    fetchPosts(params);
  };

  const loadMore = async () => {
    if (!pagination.hasNextPage || loading) return;

    try {
      setLoading(true);
      const nextPage = pagination.currentPage + 1;

      const response = await postsAPI.getAllPosts({
        ...initialParams,
        page: nextPage,
      });

      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      const { posts: newPosts, pagination: paginationData } = data;

      setPosts((prevPosts) => [...prevPosts, ...newPosts]);
      setPagination(paginationData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return {
    posts,
    loading,
    error,
    pagination,
    refetch,
    loadMore,
  };
};

export const usePost = (id) => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await postsAPI.getPostById(id);
        // Handle both API response formats (real API vs mock API)
        const data = response.data?.data || response.data || response;
        setPost(data.post);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id]);

  const refetch = async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);

      const response = await postsAPI.getPostById(id);
      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      setPost(data.post);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return {
    post,
    loading,
    error,
    refetch,
  };
};

export const usePostBySlug = (slug) => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await postsAPI.getPostBySlug(slug);
        // Handle both API response formats (real API vs mock API)
        const data = response.data?.data || response.data || response;
        setPost(data.post);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPost();
    }
  }, [slug]);

  const refetch = async () => {
    if (!slug) return;

    try {
      setLoading(true);
      setError(null);

      const response = await postsAPI.getPostBySlug(slug);
      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      setPost(data.post);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return {
    post,
    loading,
    error,
    refetch,
  };
};

export const useCreatePost = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createPost = async (postData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await postsAPI.createPost(postData);
      // Handle both API response formats (real API vs mock API)
      const post =
        response.data?.data?.post || response.data?.post || response.post;
      return { success: true, post };
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    createPost,
    loading,
    error,
  };
};

export const useUpdatePost = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updatePost = async (id, postData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await postsAPI.updatePost(id, postData);
      // Handle both API response formats (real API vs mock API)
      const post =
        response.data?.data?.post || response.data?.post || response.post;
      return { success: true, post };
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updatePost,
    loading,
    error,
  };
};

export const useDeletePost = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deletePost = async (id) => {
    try {
      setLoading(true);
      setError(null);

      await postsAPI.deletePost(id);
      return { success: true };
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    deletePost,
    loading,
    error,
  };
};
