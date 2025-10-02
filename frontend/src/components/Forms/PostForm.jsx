import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCreatePost, useUpdatePost } from "../../hooks/usePosts";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../UI/LoadingSpinner";
import ErrorMessage from "../UI/ErrorMessage";
import SuccessMessage from "../UI/SuccessMessage";
import { generateSlug } from "../../utils/helpers";
import { Save, Eye, Upload, X, Info } from "lucide-react";

const PostForm = ({ post = null, onSuccess }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    createPost,
    loading: createLoading,
    error: createError,
  } = useCreatePost();
  const {
    updatePost,
    loading: updateLoading,
    error: updateError,
  } = useUpdatePost();

  const isEditing = !!post;
  const loading = createLoading || updateLoading;
  const error = createError || updateError;

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    featured_image: "",
    status: "draft",
    tags: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  // Initialize form data when editing
  useEffect(() => {
    if (post) {
      setFormData({
        title: post.title || "",
        content: post.content || "",
        excerpt: post.excerpt || "",
        featured_image: post.featured_image || "",
        status: post.status || "draft",
        tags: post.tags ? post.tags.join(", ") : "",
      });
      setImagePreview(post.featured_image || "");
    }
  }, [post]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-generate excerpt from content
    if (name === "content" && !formData.excerpt) {
      const excerpt = value.replace(/<[^>]*>/g, "").substring(0, 200);
      setFormData((prev) => ({
        ...prev,
        excerpt: excerpt,
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleImageChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({
      ...prev,
      featured_image: value,
    }));
    setImagePreview(value);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters long";
    }

    if (!formData.content.trim()) {
      newErrors.content = "Content is required";
    } else if (formData.content.length < 50) {
      newErrors.content = "Content must be at least 50 characters long";
    }

    if (formData.excerpt && formData.excerpt.length > 300) {
      newErrors.excerpt = "Excerpt must be less than 300 characters";
    }

    if (formData.featured_image && !isValidUrl(formData.featured_image)) {
      newErrors.featured_image = "Please enter a valid image URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const postData = {
      ...formData,
      slug: generateSlug(formData.title),
      tags: formData.tags
        ? formData.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
    };

    let result;
    if (isEditing) {
      result = await updatePost(post.id, postData);
    } else {
      result = await createPost(postData);
    }

    if (result.success) {
      setMessage(`Post ${isEditing ? "updated" : "created"} successfully!`);

      if (onSuccess) {
        onSuccess(result.post);
      } else {
        // Trigger a posts refresh by updating localStorage and dispatching event
        localStorage.setItem("postsUpdated", Date.now().toString());

        // Dispatch a custom event to trigger immediate refresh
        window.dispatchEvent(new CustomEvent("postsUpdated"));

        // Navigate to the home page to see the new post
        setTimeout(() => {
          navigate("/", { replace: true });
        }, 1500);
      }
    }
  };

  const handleSaveDraft = async () => {
    const draftData = {
      ...formData,
      status: "draft",
      slug: generateSlug(formData.title || "untitled"),
      tags: formData.tags
        ? formData.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
    };

    let result;
    if (isEditing) {
      result = await updatePost(post.id, draftData);
    } else {
      result = await createPost(draftData);
    }

    if (result.success) {
      setMessage("Draft saved successfully!");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? "Edit Post" : "Create New Post"}
          </h1>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setPreviewMode(!previewMode)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Eye size={18} />
              <span>{previewMode ? "Edit" : "Preview"}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={loading}
              className="btn-secondary flex items-center space-x-2"
            >
              <Save size={18} />
              <span>Save Draft</span>
            </button>
          </div>
        </div>

        {/* Authentication Notice */}
        {!isAuthenticated && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
            <Info className="text-blue-600 mt-0.5" size={20} />
            <div>
              <h3 className="text-blue-800 font-medium">Demo Mode</h3>
              <p className="text-blue-700 text-sm mt-1">
                You're creating a post in demo mode. The post will be visible
                temporarily but won't be saved permanently.
                <a href="/login" className="underline font-medium ml-1">
                  Log in
                </a>{" "}
                to save posts permanently.
              </p>
            </div>
          </div>
        )}

        {/* Messages */}
        {message && (
          <SuccessMessage message={message} onClose={() => setMessage("")} />
        )}

        {error && (
          <ErrorMessage message={error} onClose={() => setMessage("")} />
        )}

        {!previewMode ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title */}
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`input-field ${
                    errors.title ? "border-red-500" : ""
                  }`}
                  placeholder="Enter your post title..."
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              {/* Content */}
              <div>
                <label
                  htmlFor="content"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Content *
                </label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  rows={20}
                  className={`input-field resize-none ${
                    errors.content ? "border-red-500" : ""
                  }`}
                  placeholder="Write your post content here..."
                />
                {errors.content && (
                  <p className="mt-1 text-sm text-red-600">{errors.content}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  {formData.content.length} characters
                </p>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Publish Settings */}
              <div className="card card-body">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Publish Settings
                </h3>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="status"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Status
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="input-field"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary flex-1 flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          <Save size={18} />
                          <span>{isEditing ? "Update" : "Publish"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              <div className="card card-body">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Featured Image
                </h3>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="featured_image"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Image URL
                    </label>
                    <input
                      type="url"
                      id="featured_image"
                      name="featured_image"
                      value={formData.featured_image}
                      onChange={handleImageChange}
                      className={`input-field ${
                        errors.featured_image ? "border-red-500" : ""
                      }`}
                      placeholder="https://example.com/image.jpg"
                    />
                    {errors.featured_image && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.featured_image}
                      </p>
                    )}
                  </div>

                  {imagePreview && (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-32 object-cover rounded-lg"
                        onError={() => setImagePreview("")}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            featured_image: "",
                          }));
                          setImagePreview("");
                        }}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Excerpt */}
              <div className="card card-body">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Excerpt
                </h3>

                <div>
                  <textarea
                    id="excerpt"
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    rows={4}
                    className={`input-field resize-none ${
                      errors.excerpt ? "border-red-500" : ""
                    }`}
                    placeholder="Brief description of your post..."
                  />
                  {errors.excerpt && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.excerpt}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    {formData.excerpt.length}/300 characters
                  </p>
                </div>
              </div>

              {/* Tags */}
              <div className="card card-body">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Tags</h3>

                <div>
                  <input
                    type="text"
                    id="tags"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="technology, web development, react"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Separate tags with commas
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Preview Mode */
          <div className="card card-body">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {formData.title || "Untitled"}
            </h2>

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Featured"
                className="w-full h-64 object-cover rounded-lg mb-6"
              />
            )}

            {formData.excerpt && (
              <p className="text-lg text-gray-600 mb-6 italic">
                {formData.excerpt}
              </p>
            )}

            <div className="prose max-w-none">
              <div className="whitespace-pre-wrap">{formData.content}</div>
            </div>

            {formData.tags && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex flex-wrap gap-2">
                  {formData.tags.split(",").map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
};

export default PostForm;
