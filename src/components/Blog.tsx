import Markdown from "markdown-to-jsx";
import React from "react";
import { Link, useParams } from "react-router-dom";
import Header from "./Header";
import NotFound from "./NotFound";
import { Language, LanguageProps, languageCodes } from "./language";
import { Page } from "./pages";
import {
  adjacentPosts,
  englishOnlyNotes,
  findPost,
  formatDate,
  postLanguage,
} from "./posts";

interface blogProps {
  languageProps: LanguageProps;
}

const authorName = "Peter Hull";

const postUrl = (slug: string) =>
  new URL(`${process.env.PUBLIC_URL}/blog/${slug}.md`, window.location.href);

// Resolve image paths relative to the post file, and turn links to other posts
// (e.g. "other_post.md") into site links, so the same Markdown works on the
// site and when viewing it on GitHub.
const markdownOptions = (slug: string, language: Language) => ({
  overrides: {
    a: {
      component: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
        const otherPost = props.href?.match(/^([\w-]+)\.md$/);
        return otherPost ? (
          <Link to={`/blog/${otherPost[1]}`}>{props.children}</Link>
        ) : (
          <a {...props}>{props.children}</a>
        );
      },
    },
    // Diagrams are too small to read on a phone, so link each one to the
    // full-size image where it can be zoomed. It opens in a new tab so the
    // reader keeps their place in the post.
    img: {
      component: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
        const src = props.src && new URL(props.src, postUrl(slug)).href;
        return (
          <a
            className="figure-link"
            href={src}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img {...props} alt={props.alt} src={src} loading="lazy" />
            <span className="figure-hint" lang={languageCodes[language]}>
              {translations[language].enlarge}
            </span>
          </a>
        );
      },
    },
    // Wide code blocks scroll sideways, so let keyboard users focus them.
    pre: { props: { tabIndex: 0 } },
  },
});

const translations: Record<
  Language,
  {
    loading: string;
    failed: string;
    retry: string;
    allPosts: string;
    previous: string;
    next: string;
    morePosts: string;
    enlarge: string;
  }
> = {
  [Language.EN]: {
    loading: "Loading…",
    failed: "Sorry, this post didn't load.",
    retry: "Try again",
    allPosts: "All posts",
    previous: "Previous post",
    next: "Next post",
    morePosts: "More posts",
    enlarge: "Tap to enlarge",
  },
  [Language.FR]: {
    loading: "Chargement…",
    failed: "Désolé, cet article n'a pas pu être chargé.",
    retry: "Réessayer",
    allPosts: "Tous les articles",
    previous: "Article précédent",
    next: "Article suivant",
    morePosts: "Autres articles",
    enlarge: "Touchez pour agrandir",
  },
};

const stripFrontmatter = (text: string) =>
  text.replace(/^---\n[\s\S]*?\n---\n/, "");

export default function Blog(p: blogProps) {
  const { slug } = useParams();
  const post = findPost(slug);
  const language = p.languageProps.language;
  const text = translations[language];
  const note = englishOnlyNotes[language];
  // undefined while loading, null if the post failed to load
  const [body, setBody] = React.useState<string | null>();
  // Bumped by "Try again" to fetch the post again
  const [attempt, setAttempt] = React.useState(0);
  // Created once per post and language, so images aren't re-created on every render
  const options = React.useMemo(
    () => markdownOptions(slug ?? "", language),
    [slug, language]
  );

  React.useEffect(() => {
    if (!post) {
      return;
    }
    setBody(undefined);
    fetch(postUrl(post.slug))
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load post: ${res.status}`);
        }
        return res.text();
      })
      .then((text) => setBody(stripFrontmatter(text)))
      .catch((err) => {
        console.log(err);
        setBody(null);
      });
  }, [post, attempt]);

  if (!post) {
    return <NotFound {...p.languageProps} />;
  }

  const { previous, next } = adjacentPosts(post);

  return (
    <div>
      <Header
        page={Page.BLOG}
        languageProps={p.languageProps}
        postTitle={post.title}
      />
      <article id="post">
        <h1 lang={postLanguage}>{post.title}</h1>
        <div className="post-meta">
          <p className="byline">
            <Link to="/">{authorName}</Link> ·{" "}
            <time dateTime={post.date}>{formatDate(post.date, language)}</time>
          </p>
          {note && <p className="note">{note}</p>}
        </div>
        {body === undefined ? (
          <p className="loading" role="status">
            {text.loading}
          </p>
        ) : body === null ? (
          <div role="alert">
            <p className="loading">{text.failed}</p>
            <p>
              <button
                className="link-button"
                onClick={() => setAttempt((a) => a + 1)}
              >
                {text.retry}
              </button>{" "}
              · <Link to="/blog">{text.allPosts}</Link>
            </p>
          </div>
        ) : (
          <>
            <div lang={postLanguage}>
              <Markdown options={options}>{body}</Markdown>
            </div>
            <nav className="post-nav" aria-label={text.morePosts}>
              {previous && (
                <>
                  <Link to={`/blog/${previous.slug}`} rel="prev">
                    ← {text.previous}
                  </Link>
                  {" · "}
                </>
              )}
              <Link to="/blog">{text.allPosts}</Link>
              {next && (
                <>
                  {" · "}
                  <Link to={`/blog/${next.slug}`} rel="next">
                    {text.next} →
                  </Link>
                </>
              )}
            </nav>
          </>
        )}
      </article>
    </div>
  );
}
