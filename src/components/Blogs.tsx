import { Link } from "react-router-dom";
import Header from "./Header";
import { LanguageProps } from "./language";
import { Page } from "./pages";
import { allPosts, englishOnlyNotes, formatDate } from "./posts";

export default function Blogs(l: LanguageProps) {
  const note = englishOnlyNotes[l.language];
  return (
    <div>
      <Header page={Page.BLOG} languageProps={l} />
      {note && (
        <p id="post-list-note" className="note">
          {note}
        </p>
      )}
      <ul id="post-list">
        {allPosts.map((post) => (
          <li key={post.slug}>
            <Link to={post.slug}>{post.title}</Link>
            <time dateTime={post.date}>
              {formatDate(post.date, l.language)}
            </time>
          </li>
        ))}
      </ul>
    </div>
  );
}
