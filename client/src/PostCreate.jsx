import React, { useState } from "react";
import axios from "axios";

const PostCreate = ({ onPostCreated }) => {
  const [title, setTitle] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    await axios.post("/posts/create", { title });
    setTitle("");
    onPostCreated?.();
  };

  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-950">Create Post</h2>
        <p className="mt-1 text-sm text-slate-500">Start a new conversation.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="post-title"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Title
          </label>
          <input
            id="post-title"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-600 focus:ring-4 focus:ring-cyan-100"
            placeholder="What are you thinking about?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <button className="inline-flex w-full items-center justify-center rounded-md bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800 focus:outline-none focus:ring-4 focus:ring-cyan-100">
          Publish Post
        </button>
      </form>
    </aside>
  );
};

export default PostCreate;
