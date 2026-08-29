import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Heart, Bookmark, Share2, ArrowLeft, Calendar, User, Tag, Feather, MessageSquare, Send } from "lucide-react";
import { api } from "../lib/api";
import { Poem, Author, Comment } from "../types";
import { useAuth } from "../context/AuthContext";
import { ReadingProgressBar } from "../components/ReadingProgressBar";

export const PoemDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [poemData, setPoemData] = useState<{
    poem: Poem & { author?: Author };
    related: (Poem & { author?: Author })[];
    isLiked: boolean;
    isSaved: boolean;
  } | null>(null);

  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [likeCount, setLikeCount] = useState(0);
  const [saveCount, setSaveCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchPoem = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const data = await api.getPoemBySlug(slug);
        setPoemData(data);
        setIsLiked(data.isLiked);
        setIsSaved(data.isSaved);
        setLikeCount(data.poem.likesCount);
        setSaveCount(data.poem.savesCount);

        const cmts = await api.getComments("poem", data.poem.id);
        setComments(cmts);
      } catch (err: any) {
        console.error("Poem fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPoem();
  }, [slug]);

  const handleLike = async () => {
    if (!poemData) return;
    if (!user) {
      alert("Please sign in to like this poem.");
      return;
    }
    try {
      const res = await api.toggleLikePoem(poemData.poem.id);
      setIsLiked(res.isLiked);
      setLikeCount(res.likesCount);
    } catch (err: any) {
      alert(err.message || "Failed to like poem.");
    }
  };

  const handleSave = async () => {
    if (!poemData) return;
    if (!user) {
      alert("Please sign in to save this poem.");
      return;
    }
    try {
      const res = await api.toggleSavePoem(poemData.poem.id);
      setIsSaved(res.isSaved);
      setSaveCount(res.savesCount);
    } catch (err: any) {
      alert(err.message || "Failed to save poem.");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: poemData?.poem.title,
        text: `Read "${poemData?.poem.title}" on Ink & Pages`,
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
    if (!poemData || !newComment.trim()) return;
    if (!user) {
      alert("Please sign in to leave a comment.");
      return;
    }
    try {
      const added = await api.postComment("poem", poemData.poem.id, newComment.trim());
      setComments([added, ...comments]);
      setNewComment("");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to post comment");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex items-center justify-center py-20 text-[#8c7a6b] font-serif">
        Opening poem...
      </div>
    );
  }

  if (!poemData) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center py-20 px-4 text-center">
        <h2 className="font-serif text-3xl font-bold text-[#211f1c]">Poem Not Found</h2>
        <p className="text-[#8c7a6b] mt-2 mb-6">The poem you are looking for does not exist or has been removed.</p>
        <Link to="/poetry" className="px-5 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded">
          Back to Poetry
        </Link>
      </div>
    );
  }

  const { poem, related } = poemData;
  const author = poem.author;

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <ReadingProgressBar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#8c7a6b] hover:text-[#4a3b32] mb-8 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {/* Main Poem Article */}
        <article className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 md:p-14 shadow-sm space-y-8">
          
          {/* Header Metadata */}
          <div className="text-center space-y-4 border-b border-[#eae1d2] pb-8">
            <span className="inline-block px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs font-sans uppercase tracking-widest text-[#a38044]">
              {poem.category}
            </span>

            <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#211f1c] leading-tight">
              {poem.title}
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
                {poem.publicationDate}
              </span>
            </div>
          </div>

          {/* Cover Image */}
          {poem.coverImage && (
            <div className="rounded-xl overflow-hidden max-h-[400px] border border-[#e0d6c5] shadow-sm bg-[#eae1d2]">
              <img src={poem.coverImage} alt={poem.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
          )}

          {/* POEM CONTENT - Elegant Parchment Poetry Display */}
          <div className="py-8 px-4 sm:px-12 bg-[#fbf9f5] border border-[#eae1d2] rounded-xl my-6 shadow-inner font-serif text-lg md:text-xl leading-relaxed text-[#2c2825] whitespace-pre-line tracking-wide text-center italic">
            {poem.content}
          </div>

          {/* Tags */}
          {poem.tags && poem.tags.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Tag className="w-3.5 h-3.5 text-[#8c7a6b]" />
              {poem.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-[#f2ebdf] text-[#5e5246] text-xs font-sans rounded-full border border-[#e0d6c5]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Action Bar: Like, Save, Share */}
          <div className="pt-6 border-t border-[#eae1d2] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all ${
                  isLiked
                    ? "bg-red-50 border-red-200 text-red-600"
                    : "bg-[#fbf9f5] border-[#e0d6c5] text-[#5e5246] hover:bg-[#f2ebdf]"
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? "fill-red-500 text-red-500" : ""}`} />
                <span>{likeCount} Likes</span>
              </button>

              <button
                onClick={handleSave}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all ${
                  isSaved
                    ? "bg-[#e8ded0] border-[#a38044] text-[#4a3b32]"
                    : "bg-[#fbf9f5] border-[#e0d6c5] text-[#5e5246] hover:bg-[#f2ebdf]"
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? "fill-[#a38044] text-[#a38044]" : ""}`} />
                <span>{isSaved ? "Saved" : "Save Poem"}</span>
              </button>
            </div>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 bg-[#fbf9f5] border border-[#e0d6c5] text-[#5e5246] hover:bg-[#f2ebdf] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all"
            >
              <Share2 className="w-4 h-4 text-[#a38044]" />
              {copied ? "Link Copied!" : "Share"}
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
                  View Full Author Profile →
                </Link>
              </div>
            </div>
          )}

        </article>

        {/* COMMENTS SECTION */}
        <section className="mt-12 bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 shadow-sm space-y-6">
          <h3 className="font-serif text-2xl font-bold text-[#211f1c] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#a38044]" />
            Reader Thoughts & Reflections ({comments.length})
          </h3>

          {/* Post Comment Form */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="space-y-3">
              <textarea
                rows={3}
                placeholder="Share your quiet thoughts on this poem..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm focus:outline-none focus:border-[#4a3b32]"
              />
              {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
              <button
                type="submit"
                className="px-5 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded-md flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" /> Post Comment
              </button>
            </form>
          ) : (
            <div className="p-4 bg-[#f2ebdf] rounded-lg text-xs text-[#5e5246] flex items-center justify-between">
              <span>Sign in to join the conversation and post a reflection.</span>
              <Link to="/login" className="px-3 py-1.5 bg-[#4a3b32] text-[#fbf9f5] font-semibold rounded">
                Sign In
              </Link>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4 pt-4 border-t border-[#eae1d2]">
            {comments.length === 0 ? (
              <p className="text-xs text-[#8c7a6b] font-serif italic">Be the first to leave a comment on this poem.</p>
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

        {/* RELATED POEMS */}
        {related && related.length > 0 && (
          <section className="mt-16 space-y-6">
            <h3 className="font-serif text-2xl font-bold text-[#211f1c]">
              More Poems You Might Enjoy
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rp) => (
                <div
                  key={rp.id}
                  className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-5 shadow-sm space-y-3"
                >
                  <span className="text-[10px] font-sans uppercase tracking-wider text-[#a38044] font-bold">
                    {rp.category}
                  </span>
                  <h4 className="font-serif text-lg font-bold text-[#211f1c]">
                    <Link to={`/poetry/${rp.slug}`} className="hover:text-[#a38044]">
                      {rp.title}
                    </Link>
                  </h4>
                  <p className="text-xs text-[#5e5246] line-clamp-2">{rp.excerpt}</p>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};
