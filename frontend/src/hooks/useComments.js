import { useState, useEffect } from "react";
import { commentsAPI } from "../utils/api";
import { getErrorMessage } from "../utils/helpers";

export const useComments = (postId) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchComments = async () => {
    if (!postId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await commentsAPI.getCommentsByPostId(postId);
      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      setComments(data.comments);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const refetch = () => {
    fetchComments();
  };

  const addComment = (newComment) => {
    setComments((prevComments) => [...prevComments, newComment]);
  };

  const updateComment = (commentId, updatedComment) => {
    setComments((prevComments) =>
      prevComments.map((comment) =>
        comment.id === commentId ? { ...comment, ...updatedComment } : comment
      )
    );
  };

  const removeComment = (commentId) => {
    setComments((prevComments) =>
      prevComments.filter((comment) => comment.id !== commentId)
    );
  };

  return {
    comments,
    loading,
    error,
    refetch,
    addComment,
    updateComment,
    removeComment,
  };
};

export const useCreateComment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createComment = async (commentData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await commentsAPI.createComment(commentData);
      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      return { success: true, comment: data.comment };
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    createComment,
    loading,
    error,
  };
};

export const useUpdateComment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateComment = async (id, commentData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await commentsAPI.updateComment(id, commentData);
      // Handle both API response formats (real API vs mock API)
      const data = response.data?.data || response.data || response;
      return { success: true, comment: data.comment };
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updateComment,
    loading,
    error,
  };
};

export const useDeleteComment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deleteComment = async (id) => {
    try {
      setLoading(true);
      setError(null);

      await commentsAPI.deleteComment(id);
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
    deleteComment,
    loading,
    error,
  };
};
