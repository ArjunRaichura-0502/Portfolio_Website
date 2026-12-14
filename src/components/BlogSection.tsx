import { Bookmark, BookOpen, Search, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BLOG_POSTS } from '../data/portfolioData';
import {
  filterBlogPosts,
  toggleBookmarkId,
  validateBlogComment,
  type BlogComment,
  type BlogPost,
} from '../utils/portfolioLogic';
import { ParallaxHorizon } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

const BLOG_TOPICS = ['All', 'Data & Python', 'AI & Prompting', 'Leadership & Ops'];
const BOOKMARKS_KEY = 'arjun_portfolio_bookmarks';
const COMMENTS_KEY = 'arjun_portfolio_blog_comments';

const INITIAL_COMMENTS: BlogComment[] = [
  {
    id: 'seed-c1',
    postId: 'blog-pandas-numpy-habits',
    author: 'Siddharth Kulkarni',
    text: 'The schema assertion tip saved our lab group from silent NaN issues.',
    createdAt: 'Nov 2026',
  },
];

export function BlogSection() {
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [comments, setComments] = useState<BlogComment[]>(() => {
    try {
      const raw = localStorage.getItem(COMMENTS_KEY);
      return raw ? (JSON.parse(raw) as BlogComment[]) : INITIAL_COMMENTS;
    } catch {
      return INITIAL_COMMENTS;
    }
  });

  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
    } catch {
      // Ignore storage quota issues
    }
  }, [comments]);

  useEffect(() => {
    if (!activePost) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePost(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePost]);

  const matchingPosts = filterBlogPosts(BLOG_POSTS, selectedTopic, searchQuery).filter((post) =>
    savedOnly ? savedIds.includes(post.id) : true
  );

  const handleToggleBookmark = (postId: string) => {
    setSavedIds((prev) => toggleBookmarkId(prev, postId));
  };

  const handleCommentSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!activePost) return;

    const validation = validateBlogComment(commentAuthor, commentText);
    if (!validation.isValid) {
      setCommentError(validation.error ?? 'Please complete all fields.');
      return;
    }

    const newComment: BlogComment = {
      id: `comment-${Date.now()}`,
      postId: activePost.id,
      author: commentAuthor.trim(),
      text: commentText.trim(),
      createdAt: 'Just now',
    };

    setComments((prev) => [newComment, ...prev]);
    setCommentAuthor('');
    setCommentText('');
    setCommentError(null);
  };

  const activePostComments = activePost
    ? comments.filter((c) => c.postId === activePost.id)
    : [];

  return (
    <section
      id="blog"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/92 dark:bg-[#050812]/82"
    >
      <ParallaxHorizon speed={-0.6} className="opacity-15 dark:opacity-35">
        <GlowHorizonFM variant="top" />
      </ParallaxHorizon>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" reverseVariant="drop" className="max-w-2xl space-y-1.5 mb-6">
          <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
            Interactive Blog
          </p>
          <h2 className="font-editorial text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-100">
            Field Notes
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Short reads on Python, prompt design, and operations. Save or leave a note.
          </p>
        </Reveal>

        {/* Interactive Blog Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 metallic-divider">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter blog posts by topic"
              className="flex flex-wrap items-center gap-2"
            >
              {BLOG_TOPICS.map((topic) => {
                const isActive = selectedTopic === topic;
                return (
                  <MetallicButton
                    key={topic}
                    size="xs"
                    active={isActive}
                    ariaPressed={isActive}
                    onClick={() => setSelectedTopic(topic)}
                    label={topic}
                  />
                );
              })}
            </div>

            <MetallicButton
              size="xs"
              active={savedOnly}
              ariaPressed={savedOnly}
              onClick={() => setSavedOnly((prev) => !prev)}
              label={`Saved (${savedIds.length})`}
              icon={
                <Bookmark
                  className={`w-3.5 h-3.5 ${savedOnly ? 'text-sky-300' : 'text-slate-300'}`}
                  aria-hidden="true"
                />
              }
            />
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="blog-search" className="sr-only">
              Search blog articles
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200/80 dark:border-white/15 bg-white/85 dark:bg-[#0A1122]/75 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] dark:focus:border-sky-400"
            />
          </div>
        </div>

        {/* Articles List / Empty State */}
        {matchingPosts.length === 0 ? (
          <div className="py-14 text-center space-y-4">
            <p className="text-base font-medium text-slate-700 dark:text-slate-300">
              No matching articles found.
            </p>
            <MetallicButton
              size="sm"
              active
              onClick={() => {
                setSelectedTopic('All');
                setSearchQuery('');
                setSavedOnly(false);
              }}
              label="Reset Blog Filters"
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-white/10">
            {matchingPosts.map((post, idx) => {
              const isSaved = savedIds.includes(post.id);
              const postCommentCount = comments.filter((c) => c.postId === post.id).length;

              return (
                <Reveal key={post.id} variant="up" reverseVariant="skew" delayMs={idx * 70}>
                  <article className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
                    <div className="md:col-span-3 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">
                          {post.topic}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{post.publishedAt}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                        {post.readMinutes} min read · {postCommentCount}{' '}
                        {postCommentCount === 1 ? 'note' : 'notes'}
                      </p>
                    </div>

                    <div className="md:col-span-6 space-y-1.5">
                      <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setActivePost(post);
                            setCommentError(null);
                          }}
                          className="text-left hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
                        >
                          {post.title}
                        </button>
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                        {post.summary}
                      </p>
                    </div>

                    <div className="md:col-span-3 flex flex-wrap items-center md:justify-end gap-2">
                      <MetallicButton
                        size="xs"
                        active={isSaved}
                        ariaPressed={isSaved}
                        ariaLabel={isSaved ? `Remove bookmark for ${post.title}` : `Bookmark ${post.title}`}
                        onClick={() => handleToggleBookmark(post.id)}
                        label={isSaved ? 'Saved' : 'Save'}
                        icon={
                          <Bookmark
                            className={`w-3.5 h-3.5 ${isSaved ? 'text-sky-300' : 'text-slate-300'}`}
                            aria-hidden="true"
                          />
                        }
                      />

                      <MetallicButton
                        size="xs"
                        active
                        onClick={() => {
                          setActivePost(post);
                          setCommentError(null);
                        }}
                        label="Read Essay"
                        icon={<BookOpen className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                      />
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Blog Reader Modal */}
      {activePost &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setActivePost(null)}
          >
          <div
            className="w-full max-w-3xl max-h-[90vh] metallic-frame"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full max-h-[calc(90vh-4px)] overflow-y-auto metallic-frame-inner text-slate-900 dark:text-slate-100 px-6 pb-6 sm:px-8 sm:pb-8 space-y-6">
            <div className="sticky top-0 z-10 -mx-6 sm:-mx-8 px-6 sm:px-8 pt-6 sm:pt-7 pb-4 bg-white/95 dark:bg-[#070B16]/95 backdrop-blur-xs flex items-start justify-between gap-4 metallic-divider">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">
                    {activePost.topic}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{activePost.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{activePost.readMinutes} min read</span>
                </div>
                <h3
                  id="blog-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
                >
                  {activePost.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <MetallicButton
                  size="xs"
                  active={savedIds.includes(activePost.id)}
                  onClick={() => handleToggleBookmark(activePost.id)}
                  ariaLabel={
                    savedIds.includes(activePost.id) ? 'Remove bookmark' : 'Bookmark article'
                  }
                  label={savedIds.includes(activePost.id) ? 'Saved' : 'Save'}
                  icon={<Bookmark className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                />
                <MetallicButton
                  size="icon"
                  viewMode="icon"
                  onClick={() => setActivePost(null)}
                  ariaLabel="Close essay reader"
                  icon={<X className="w-4 h-4 text-white" />}
                />
              </div>
            </div>

            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {activePost.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#171D2B] border border-slate-200 dark:border-slate-800 space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Key Takeaways
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
                {activePost.keyTakeaways.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-5">
              <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Reader Notes ({activePostComments.length})
              </h4>

              <form onSubmit={handleCommentSubmit} noValidate className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="comment-author"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="comment-author"
                      type="text"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      placeholder="e.g. Ananya"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090B10] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="comment-text"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Note or Question
                    </label>
                    <input
                      id="comment-text"
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share a thought or ask a question..."
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090B10] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                {commentError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {commentError}
                  </p>
                )}

                <MetallicButton
                  type="submit"
                  size="sm"
                  active
                  label="Post Note"
                />
              </form>

              <div className="space-y-3">
                {activePostComments.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No reader notes yet.
                  </p>
                ) : (
                  activePostComments.map((comment) => (
                    <div
                      key={comment.id}
                      className="py-3 border-t border-slate-100 dark:border-slate-800 space-y-1"
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {comment.author}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{comment.createdAt}</span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{comment.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </section>
  );
}
