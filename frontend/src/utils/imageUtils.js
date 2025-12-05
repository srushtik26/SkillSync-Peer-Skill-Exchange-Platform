/**
 * Get full URL for profile picture
 * @param {string} profilePicture - Profile picture path from backend
 * @returns {string} Full URL to the image
 */
export const getProfilePictureUrl = (profilePicture) => {
  if (!profilePicture) {
    return null;
  }
  
  // If already a full URL, return as is
  if (profilePicture.startsWith('http')) {
    return profilePicture;
  }
  
  // Otherwise, construct full URL
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const baseUrl = apiUrl.replace("/api", "");
  
  // Ensure path starts with /
  const path = profilePicture.startsWith("/") ? profilePicture : `/${profilePicture}`;
  
  return `${baseUrl}${path}`;
};

/**
 * Get fallback avatar URL
 * @param {string} name - User name
 * @returns {string} Avatar URL
 */
export const getFallbackAvatar = (name) => {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=6366f1&color=fff`;
};

