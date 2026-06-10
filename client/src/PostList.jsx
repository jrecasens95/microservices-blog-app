import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CommentCreate from './CommentCreate';
import CommentList from './CommentList';

const PostListComponent = ({ refreshToken }) => {
  const [posts, setPosts] = useState({});
  const fetchPosts = async () => {
    const res = await axios.get('/posts');
    setPosts(res.data);
  };

  useEffect(() => {
    fetchPosts();
  }, [refreshToken]);

  const handleCommentCreated = () => {
    fetchPosts();
    setTimeout(fetchPosts, 500);
  };

  const renderedPosts = Object.values(posts).map((post) => {
    return (
      <div
        className="card"
        style={{ width: '30%', marginBottom: '20px' }}
        key={post.id}
      >
        <div className="card-body">
          <h3>{post.title}</h3>
          <CommentList comments={post.comments} />
          <CommentCreate postId={post.id} onCommentCreated={handleCommentCreated} />
        </div>
      </div>
    );
  });

  return (
    <div className="d-flex flex-row flex-wrap justify-content-between">
      {renderedPosts}
    </div>
  );
};
export default PostListComponent;
