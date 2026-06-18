import { useSelector } from "react-redux";

const PostList = () => {
  const posts = useSelector((state) => state.posts);

  const renderPosts = posts.map((post) => (
    <article
      key={post.id}
      className="p-5  mb-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow"
    >
      <h3 className="text-xl font-semibold mb-2 text-slate-800 dark:text-slate-100">
        {post.title}
      </h3>
      <p className="text-slate-600 dark:text-slate-400">
        {post.content.substring(0, 100)}...
      </p>
    </article>
  ));
  return (
    <section className="max-w-2xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">
        Posts
      </h1>
      <div className="flex flex-col gap-4">{renderPosts}</div>
    </section>
  );
};

export default PostList;
