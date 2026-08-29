import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, User, Share2, Tag, Compass, MessageSquare, Send } from "lucide-react";
import { api } from "../lib/api";
import { Story, Author, Comment } from "../types";
import { useAuth } from "../context/AuthContext";
import { ReadingProgressBar } from "../components/ReadingProgressBar";

export const StoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [story, setStory] = useState<(Story & { author?: Author }) | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchStory = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const data = await api.getStoryBySlug(slug);
        setStory(data.story);

        const cmts = await api.getComments("story", data.story.id);
        setComments(cmts);
      } catch (err) {
        console.error("Story fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStory();
  }, [slug]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: story?.title,
        text: `Read "${story?.title}" on Ink & Pages`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!story || !newComment.trim()) return;
    if (!user) {
      alert("Please sign in to leave a comment.");
      return;
    }
    try {
      const added = await api.postComment("story", story.id, newComment.trim());
      setComments([added, ...comments]);
      setNewComment("");
    } catch (err: any) {
      alert(err.message || "Failed to post comment");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex items-center justify-center py-20 text-[#8c7a6b] font-serif">
        Loading story...
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center py-20 px-4 text-center">
        <h2 className="font-serif text-3xl font-bold text-[#211f1c]">Story Not Found</h2>
        <p className="text-[#8c7a6b] mt-2 mb-6">The story you requested is unavailable.</p>
        <Link to="/stories" className="px-5 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded">
          Back to Stories
        </Link>
      </div>
    );
  }

  const author = story.author;

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <ReadingProgressBar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#8c7a6b] hover:text-[#4a3b32] mb-8 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <article className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 md:p-14 shadow-sm space-y-8">
          
          <div className="text-center space-y-4 border-b border-[#eae1d2] pb-8">
            <span className="inline-block px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs font-sans uppercase tracking-widest text-[#a38044]">
              {story.category}
            </span>

            <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#211f1c] leading-tight">
              {story.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#8c7a6b] font-serif">
              <Link
                to={`/authors/${author?.username || "rajneesh_unwritten"}`}
                className="flex items-center gap-1.5 text-[#4a3b32] font-semibold hover:underline"
              >
                <User className="w-3.5 h-3.5 text-[#a38044]" />
                {author?.penName || "Rajneesh_Unwritten"}
              </Link>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {story.publicationDate}
              </span>
            </div>
          </div>

          {story.coverImage && (
            <div className="rounded-xl overflow-hidden max-h-[420px] border border-[#e0d6c5] shadow-sm">
              <img src={story.coverImage} alt={story.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* STORY CONTENT - Book Prosed Layout */}
          <div className="py-6 space-y-6 font-serif text-lg md:text-xl leading-relaxed text-[#211f1c] whitespace-pre-line tracking-normal">
            {story.content}
          </div>

          {story.tags && story.tags.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4 border-t border-[#eae1d2]">
              <Tag className="w-3.5 h-3.5 text-[#8c7a6b]" />
              {story.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-[#f2ebdf] text-[#5e5246] text-xs font-sans rounded-full border border-[#e0d6c5]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 bg-[#fbf9f5] border border-[#e0d6c5] text-[#5e5246] hover:bg-[#f2ebdf] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all"
            >
              <Share2 className="w-4 h-4 text-[#a38044]" />
              {copied ? "Link Copied!" : "Share Story"}
            </button>
          </div>

          {/* Author Footnote Box */}
          {author && (
            <div className="mt-10 p-6 bg-[#f4efe6] border border-[#e0d6c5] rounded-xl flex flex-col sm:flex-row items-center gap-6">
              <img
                src={author.profileImage}
                alt={author.fullName}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#e0d6c5] shadow-sm flex-shrink-0"
              />
              <div className="space-y-2 text-center sm:text-left">
                <span className="text-[10px] uppercase tracking-widest font-sans font-bold text-[#a38044]">
                  Written By
                </span>
                <h3 className="font-serif text-xl font-bold text-[#211f1c]">
                  {author.fullName} ({author.penName})
                </h3>
                <p className="text-xs text-[#5e5246] font-sans line-clamp-2">
                  {author.shortBio}
                </p>
                <Link
                  to={`/authors/${author.username}`}
                  className="inline-block text-xs font-semibold text-[#4a3b32] hover:underline"
                >
                  View Author Profile →
                </Link>
              </div>
            </div>
          )}

        </article>

        {/* COMMENTS SECTION */}
        <section className="mt-12 bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 shadow-sm space-y-6">
          <h3 className="font-serif text-2xl font-bold text-[#211f1c] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#a38044]" />
            Reader Responses ({comments.length})
          </h3>

          {user ? (
            <form onSubmit={handleCommentSubmit} className="space-y-3">
              <textarea
                rows={3}
                placeholder="Write your thoughts on this story..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm focus:outline-none focus:border-[#4a3b32]"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded-md flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" /> Submit Comment
              </button>
            </form>
          ) : (
            <div className="p-4 bg-[#f2ebdf] rounded-lg text-xs text-[#5e5246] flex items-center justify-between">
              <span>Sign in to comment on this story.</span>
              <Link to="/login" className="px-3 py-1.5 bg-[#4a3b32] text-[#fbf9f5] font-semibold rounded">
                Sign In
              </Link>
            </div>
          )}

          <div className="space-y-4 pt-4 border-t border-[#eae1d2]">
            {comments.length === 0 ? (
              <p className="text-xs text-[#8c7a6b] font-serif italic">No comments yet. Share your thoughts above!</p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="p-4 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-[#211f1c]">{c.userName}</span>
                    <span className="text-[10px] text-[#8c7a6b]">{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-[#423a33] font-sans leading-relaxed">{c.content}</p>
                </div>
              ))
            )}
          </div>
        </section>

      </div>
    </div>
  );
};
