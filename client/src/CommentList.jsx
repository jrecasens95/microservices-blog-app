import React from "react";

const statusClasses = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
  approved: "border-slate-200 bg-slate-50 text-slate-700",
};

const CommentList = ({ comments = [] }) => {
  const renderedComments = comments.map((comment) => {
    if (comment.status === "rejected") {
      return (
        <li
          className={`rounded-md border px-3 py-2 text-sm ${statusClasses.rejected}`}
          key={comment.id}
        >
          This comment is rejected
        </li>
      );
    }

    if (comment.status === "pending") {
      return (
        <li
          className={`rounded-md border px-3 py-2 text-sm ${statusClasses.pending}`}
          key={comment.id}
        >
          This comment is awaiting moderation
        </li>
      );
    }

    return (
      <li
        className={`rounded-md border px-3 py-2 text-sm ${statusClasses.approved}`}
        key={comment.id}
      >
        {comment.content}
      </li>
    );
  });

  return (
    <div className="flex-1">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-800">Comments</h4>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
          {comments.length}
        </span>
      </div>
      {comments.length > 0 ? (
        <ul className="space-y-2">{renderedComments}</ul>
      ) : (
        <p className="rounded-md border border-dashed border-slate-300 px-3 py-4 text-center text-sm text-slate-500">
          No comments yet
        </p>
      )}
    </div>
  );
};

export default CommentList;
