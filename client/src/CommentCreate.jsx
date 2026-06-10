import React, { useState } from "react";
import axios from "axios";

const CommentCreate = ({ postId, onCommentCreated }) => {
  const [content, setContent] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) {
      return;
    }

    await axios.post(`/posts/${postId}/comments`, { content });
    setContent("");
    onCommentCreated?.();
  };

  return (
    <div className="mt-auto border-t border-slate-100 pt-4">
      <form onSubmit={onSubmit} className="space-y-3">
        <label
          htmlFor={`comment-${postId}`}
          className="block text-sm font-medium text-slate-700"
        >
          New Comment
        </label>
        <div className="flex gap-2">
          <input
            id={`comment-${postId}`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            type="text"
            className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-600 focus:ring-4 focus:ring-cyan-100"
            placeholder="Add a thought..."
          />
          <button className="rounded-md bg-slate-950 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200">
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default CommentCreate;
