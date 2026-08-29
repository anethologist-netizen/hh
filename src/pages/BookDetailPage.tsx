import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, ExternalLink, Calendar, CheckCircle, ShieldCheck, Share2 } from "lucide-react";
import { api } from "../lib/api";
import { Book, Author } from "../types";
import { ReadingProgressBar } from "../components/ReadingProgressBar";

export const BookDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [book, setBook] = useState<(Book & { author?: Author }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const data = await api.getBookBySlug(slug);
        setBook(data.book);
      } catch (err) {
        console.error("Book detail fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [slug]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: book?.title,
        text: `Check out "${book?.title}" on Ink & Pages`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex items-center justify-center py-20 text-[#8c7a6b] font-serif">
        Loading book details...
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center py-20 px-4 text-center">
        <h2 className="font-serif text-3xl font-bold text-[#211f1c]">Book Not Found</h2>
        <p className="text-[#8c7a6b] mt-2 mb-6">The book you requested is unavailable.</p>
        <Link to="/books" className="px-5 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded">
          Back to Books
        </Link>
      </div>
    );
  }

  const author = book.author;

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <ReadingProgressBar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#8c7a6b] hover:text-[#4a3b32] mb-8 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Books Catalog
        </button>

        <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 md:p-12 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          
          {/* Cover Column */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[280px] aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border-2 border-[#d8cebe] relative">
              <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
              <span className="absolute top-3 right-3 bg-[#a38044] text-white text-xs font-bold px-3 py-1 rounded uppercase shadow">
                {book.availability}
              </span>
            </div>

            <div className="mt-6 w-full max-w-[280px] space-y-3">
              {book.enablePurchase && book.purchaseUrl && (
                <a
                  href={book.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 shadow-md"
                >
                  <BookOpen className="w-4 h-4 text-[#d1b072]" />
                  {book.buttonText || "BUY BOOK"}
                  <ExternalLink className="w-3.5 h-3.5 text-[#d1b072]" />
                </a>
              )}

              <button
                onClick={handleShare}
                className="w-full py-2.5 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold uppercase tracking-wider rounded-lg border border-[#e0d6c5] flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4 text-[#a38044]" />
                {copied ? "Link Copied!" : "Share Book"}
              </button>
            </div>
          </div>

          {/* Details Column */}
          <div className="md:col-span-7 space-y-6">
            <div>
              <span className="text-xs uppercase font-sans tracking-widest text-[#a38044] font-bold">
                Official Publication
              </span>
              <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#211f1c] mt-1">
                {book.title}
              </h1>
              <p className="font-serif italic text-lg text-[#8c7a6b] mt-2">
                Written by{" "}
                <Link
                  to={`/authors/${author?.username || "rajneesh_unwritten"}`}
                  className="text-[#4a3b32] font-semibold hover:underline"
                >
                  {author?.fullName || "Rajneesh Chaturvedi"} ({author?.penName || "Rajneesh_Unwritten"})
                </Link>
              </p>
            </div>

            <div className="p-4 bg-[#f2ebdf] rounded-xl border border-[#e0d6c5] inline-block">
              <span className="text-xs uppercase tracking-wider font-sans text-[#8c7a6b] block">Price</span>
              <span className="text-2xl font-bold font-serif text-[#4a3b32]">{book.price}</span>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="font-serif text-xl font-bold text-[#211f1c]">About this Book</h3>
              <p className="text-base text-[#423a33] font-sans leading-relaxed whitespace-pre-line">
                {book.description}
              </p>
            </div>

            <div className="pt-4 border-t border-[#eae1d2] grid grid-cols-2 gap-4 text-xs text-[#5e5246]">
              <div>
                <span className="font-semibold block text-[#211f1c]">Publication Date:</span>
                <span>{book.publicationDate}</span>
              </div>
              {book.isbn && (
                <div>
                  <span className="font-semibold block text-[#211f1c]">ISBN:</span>
                  <span className="font-mono">{book.isbn}</span>
                </div>
              )}
            </div>

            {/* Author Profile Card */}
            {author && (
              <div className="p-5 bg-[#f4efe6] rounded-xl border border-[#e0d6c5] flex items-center gap-4 mt-6">
                <img
                  src={author.profileImage}
                  alt={author.fullName}
                  className="w-14 h-14 rounded-full object-cover border border-[#d8cebe]"
                />
                <div>
                  <h4 className="font-serif font-bold text-[#211f1c]">{author.penName}</h4>
                  <p className="text-xs text-[#8c7a6b] line-clamp-1">{author.tagline}</p>
                  <Link
                    to={`/authors/${author.username}`}
                    className="text-xs font-semibold text-[#4a3b32] hover:underline mt-1 inline-block"
                  >
                    View Author Profile →
                  </Link>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
