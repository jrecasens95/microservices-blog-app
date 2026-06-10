import React, { useState } from "react";
import PostCreate from "./PostCreate";
import PostList from "./PostList";

const AppComponent = () => {
  const [refreshToken, setRefreshToken] = useState(0);
  const refreshPosts = () => setRefreshToken((current) => current + 1);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="rounded-lg border border-slate-200 bg-white px-6 py-7 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-cyan-700">
                Microservices Blog
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">
                Share posts and moderate comments
              </h1>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-600">
              A compact feed for creating posts and watching comment status move
              through the services.
            </p>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
          <PostCreate onPostCreated={refreshPosts} />
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Posts</h2>
                <p className="text-sm text-slate-500">Latest entries in the feed.</p>
              </div>
            </div>
            <PostList refreshToken={refreshToken} />
          </div>
        </section>
      </div>
    </main>
  );
};

export default AppComponent;
