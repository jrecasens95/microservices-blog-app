import React, { useEffect, useState } from "react";
import axios from "axios";
import CommentCreate from "./CommentCreate";
import CommentList from "./CommentList";

const PostListComponent = ({ refreshToken }) => {
  const [posts, setPosts] = useState({});

  const fetchPosts = async () => {
    const res = await axios.get("/posts");
    setPosts(res.data && typeof res.data === "object" ? res.data : {});
  };

  useEffect(() => {
    fetchPosts();
  }, [refreshToken]);

  const handleCommentCreated = () => {
    fetchPosts();
    setTimeout(fetchPosts, 500);
  };

  const renderedPosts = Object.values(posts).map((post) => {
    if (!post?.id || !post?.title) {
      return null;
    }

    return (
      <div
        className="flex min-h-72 flex-col rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        key={post.id}
      >
        <div className="flex flex-1 flex-col gap-5 p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-cyan-700">
              Post
            </p>
            <h3 className="mt-2 text-xl font-semibold leading-tight text-slate-950">
              {post.title}
            </h3>
          </div>
          <CommentList comments={post.comments} />
          <CommentCreate
            postId={post.id}
            onCommentCreated={handleCommentCreated}
          />
        </div>
      </div>
    );
  }).filter(Boolean);

  if (renderedPosts.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">No posts yet</h3>
        <p className="mt-1 text-sm text-slate-500">
          Create the first post to start filling the feed.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{renderedPosts}</div>
  );
};

export default PostListComponent;
