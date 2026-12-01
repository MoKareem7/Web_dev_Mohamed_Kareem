const API_URL = "/api";

const request = async (path, options) => {
  try {
    const response = await fetch(`${API_URL}${path}`, options);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }
    return response;
  } catch (error) {
    console.error(`API request failed for ${path}:`, error);
    throw error;
  }
};

export const getAllPosts = async () => {
  const response = await request('/posts');
  return response.json();
};

export const getPostDetails = async (postId) => {
  const path = `/posts/${encodeURIComponent(postId)}`;
  const [postResponse, commentsResponse] = await Promise.all([
    request(path),
    request(`${path}/comments`),
  ]);
  const [post, comments] = await Promise.all([
    postResponse.json(),
    commentsResponse.json(),
  ]);
  return { post, comments };
};

export const createNewPost = async (newPostData) => {
  await request('/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newPostData),
  });
};

export const createNewComment = async (postId, newCommentData) => {
  await request(`/posts/${encodeURIComponent(postId)}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newCommentData),
  });
};
