import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PostForm from "../components/Forms/PostForm";
import LoadingSpinner from "../components/UI/LoadingSpinner";

const CreatePost = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  // Allow unauthenticated users to create posts (will use mock data)
  // useEffect(() => {
  //   if (!isLoading && !isAuthenticated) {
  //     navigate("/login", {
  //       state: {
  //         from: { pathname: "/create-post" },
  //         message: "Please log in to create a post.",
  //       },
  //     });
  //   }
  // }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Allow unauthenticated users to create posts (will use mock data)
  // if (!isAuthenticated) {
  //   return null; // Will redirect in useEffect
  // }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PostForm />
    </div>
  );
};

export default CreatePost;
