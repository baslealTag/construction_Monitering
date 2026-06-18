import { useSelector } from "react-redux";
const { selectAllposts } = "./PostSlice";

const PostList = () => {
  const posts = useSelector(selectAllposts);

  const renderPosts = posts.map((post) => (
    <article key={post.id}>
      <h3 className="h-9 border border-slate-500 p-3 rounded-md">
        {post.title}{" "}
      </h3>
      <p className="bg-red-500 h-9 border border-slate-500 p-3 rounded-md">
        {" "}
        {post.content.substring(0, 100)}{" "}
      </p>
    </article>
  ));
  return (
    <div>
      <h1>Posts</h1>
      {renderPosts}
    </div>
  );
};

export default PostList;
