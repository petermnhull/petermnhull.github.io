import posts from "../posts.json";
import { Language, locales } from "./language";

export interface Post {
  slug: string;
  title: string;
  date: string;
}

export const allPosts: Post[] = posts;

// Posts are only written in English for now, so mark their text as such
// (screen readers pronounce it correctly) and say so to French readers.
export const postLanguage = "en";

export const englishOnlyNotes: Record<Language, string | null> = {
  [Language.EN]: null,
  [Language.FR]: "Les articles sont en anglais.",
};

export const findPost = (slug?: string) =>
  allPosts.find((post) => post.slug === slug);

// allPosts is newest first, so the previous (older) post comes after this one.
export const adjacentPosts = (post: Post) => {
  const i = allPosts.indexOf(post);
  return { previous: allPosts[i + 1], next: allPosts[i - 1] };
};

export const formatDate = (date: string, language: Language) =>
  new Date(date).toLocaleDateString(locales[language], {
    day: "numeric",
    month: "long",
    year: "numeric",
    // Dates have no time, so show them as written rather than shifted into
    // the visitor's time zone (which would make them a day early in the US).
    timeZone: "UTC",
  });
