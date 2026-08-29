import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ExternalLink, ArrowRight, CheckCircle, Clock } from "lucide-react";
import { api } from "../lib/api";
import { Book, Author } from "../types";

export const BooksPage: React.FC = () => {
  const [books, setBooks] = useState<(Book & { author?: Author })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const data = await api.getBooks();
        setBooks(data);
      } catch (err) {
        console.error("Failed to load books:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs uppercase font-sans tracking-widest text-[#a38044]">
            <BookOpen className="w-3.5 h-3.5" /> Published Works & Anthology
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#211f1c]">
            Shop Books & Collections
          </h1>
          <p className="font-serif italic text-lg text-[#5e5246]">
            "Discover published volumes, poetry anthologies, and paperback releases."
          </p>
        </div>

        {/* Books Catalog Grid */}
        {loading ? (
          <div className="text-center py-20 text-[#8c7a6b] font-serif">
            Loading book catalog...
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-20 bg-[#f4efe6] rounded-xl border border-[#e0d6c5] space-y-3">
            <BookOpen className="w-12 h-12 text-[#a38044] mx-auto opacity-60" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">No Books Published Yet</h3>
            <p className="text-sm text-[#8c7a6b]">Check back soon for new poetry collections and releases.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {books.map((book) => (
              <div
                key={book.id}
                className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div className="space-y-6">
                  
                  {/* Book Cover Container with Spine Shadow Effect */}
                  <div className="relative aspect-[3/4] w-full max-w-[220px] mx-auto rounded-lg overflow-hidden shadow-xl border border-[#d8cebe] group-hover:shadow-2xl transition-all">
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Availability Tag */}
                    <span
                      className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded uppercase tracking-wider shadow-sm text-white ${
                        book.availability === "available"
                          ? "bg-emerald-800"
                          : book.availability === "preorder"
                          ? "bg-[#a38044]"
                          : "bg-stone-600"
                      }`}
                    >
                      {book.availability === "available"
                        ? "Available Now"
                        : book.availability === "preorder"
                        ? "Pre-Order"
                        : "Out of Stock"}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="text-center space-y-2">
                    <h2 className="font-serif text-2xl font-bold text-[#211f1c] group-hover:text-[#a38044] transition-colors">
                      <Link to={`/books/${book.slug}`}>{book.title}</Link>
                    </h2>

                    <p className="text-xs text-[#8c7a6b] font-serif italic">
                      By{" "}
                      <Link
                        to={`/authors/${book.author?.username || "rajneesh_unwritten"}`}
                        className="text-[#4a3b32] font-semibold hover:underline"
                      >
                        {book.author?.penName || "Rajneesh_Unwritten"}
                      </Link>
                    </p>

                    <p className="text-xl font-bold font-serif text-[#4a3b32] pt-1">
                      {book.price}
                    </p>

                    <p className="text-xs text-[#5e5246] font-sans leading-relaxed line-clamp-3 pt-2">
                      {book.description}
                    </p>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-6 mt-6 border-t border-[#eae1d2] flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    to={`/books/${book.slug}`}
                    className="w-full sm:w-auto px-4 py-2.5 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold rounded-md uppercase tracking-wider transition-colors border border-[#e0d6c5] text-center"
                  >
                    VIEW BOOK
                  </Link>

                  {book.enablePurchase && book.purchaseUrl && (
                    <a
                      href={book.purchaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto px-4 py-2.5 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold rounded-md uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#d1b072]" />
                      {book.buttonText || "BUY BOOK"}
                      <ExternalLink className="w-3 h-3 text-[#d1b072]" />
                    </a>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
