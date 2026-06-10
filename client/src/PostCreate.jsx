import React, { useState } from 'react';
import axios from 'axios';

const PostCreate = ({ onPostCreated }) => {
  const [title, setTitle] = useState('');
  const onSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    await axios.post('/posts/create', { title });
    setTitle('');
    onPostCreated?.();
  };

  return (
    <div className="container px-0">
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <button className="btn btn-primary mt-2">Submit</button>
      </form>
    </div>
  );
};

export default PostCreate;
