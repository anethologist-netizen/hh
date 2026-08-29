import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Instagram, Twitter, Facebook, Globe, Mail, Feather, Compass, BookOpen, ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { api } from "../lib/api";
import { Author, Poem, Story, Book } from "../types";

export const AuthorProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();

  const [authorData, setAuthorData] = useState<{
    author: Author;
    poems: Poem[];
    stories: Story[];
    books: Book[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "poetry" | "stories" | "books">("all");

  useEffect(() => {
    const fetchAuthorData = async () => {
      if (!username) return;
      try {
        setLoading(true);
        const data = await api.getAuthorByUsername(username);
        setAuthorData(data);
      } catch (err) {
        console.error("Author fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuthorData();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex items-center justify-center py-20 text-[#8c7a6b] font-serif">
        Loading author profile...
      </div>
    );
  }

  if (!authorData) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center py-20 px-4 text-center">
        <h2 className="font-serif text-3xl font-bold text-[#211f1c]">Author Profile Not Found</h2>
        <p className="text-[#8c7a6b] mt-2 mb-6">The author profile requested does not exist.</p>
        <Link to="/authors" className="px-5 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded">
          Back to Authors Directory
        </Link>
      </div>
    );
  }

  const { author, poems, stories, books } = authorData;

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#8c7a6b] hover:text-[#4a3b32] mb-8 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {/* AUTHOR PROFILE HERO */}
        <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 md:p-12 shadow-sm space-y-8">
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            
            {/* Avatar */}
            <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-[#e8ded0] shadow-md flex-shrink-0 bg-[#e0d6c5]/40 flex items-center justify-center">
              {author.profileImage ? (
                <img
                  src={author.profileImage}
                  alt={author.fullName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : null}
              <div className="absolute inset-0 -z-10 flex items-center justify-center font-serif text-5xl font-bold text-[#4a3b32]">
                {author.fullName ? author.fullName.charAt(0).toUpperCase() : "A"}
              </div>
            </div>

            {/* Title & Bios */}
            <div className="space-y-4 text-center md:text-left flex-1">
              <div>
                <span className="text-xs uppercase tracking-widest font-sans font-bold text-[#a38044]">
                  Author Profile
                </span>
                <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#211f1c]">
                  {author.fullName}
                </h1>
                <p className="font-mono text-sm text-[#a38044] font-medium mt-1">
                  Pen Name: <span className="font-serif text-lg font-bold text-[#4a3b32]">{author.penName}</span> (@{author.username})
                </p>
                <p className="font-serif italic text-lg text-[#5e5246] mt-1">
                  "{author.tagline}"
                </p>
                {author.location && (
                  <p className="text-xs text-[#8c7a6b] flex items-center justify-center md:justify-start gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#a38044]" /> {author.location}
                  </p>
                )}
              </div>

              {/* Short Bio Box */}
              <div className="p-4 bg-[#f2ebdf] rounded-xl border-l-4 border-[#a38044] text-sm text-[#423a33] italic font-sans leading-relaxed">
                "{author.shortBio}"
              </div>

              {/* Social Links Bar */}
              <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
                {author.instagram && (
                  <a
                    href={`https://instagram.com/${author.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold rounded-md border border-[#e0d6c5] flex items-center gap-1.5 transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5 text-[#a38044]" />
                    @{author.instagram}
                  </a>
                )}

                {author.twitter && (
                  <a
                    href={`https://twitter.com/${author.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold rounded-md border border-[#e0d6c5] flex items-center gap-1.5 transition-colors"
                  >
                    <Twitter className="w-3.5 h-3.5 text-[#a38044]" />
                    @{author.twitter}
                  </a>
                )}

                {author.facebook && (
                  <a
                    href={`https://facebook.com/${author.facebook}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold rounded-md border border-[#e0d6c5] flex items-center gap-1.5 transition-colors"
                  >
                    <Facebook className="w-3.5 h-3.5 text-[#a38044]" />
                    Facebook
                  </a>
                )}

                {author.website && (
                  <a
                    href={author.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold rounded-md border border-[#e0d6c5] flex items-center gap-1.5 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#a38044]" />
                    Website
                  </a>
                )}
              </div>

            </div>

          </div>

          {/* Full Biography */}
          <div className="pt-8 border-t border-[#eae1d2] space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#211f1c]">
              Full Biography
            </h2>
            <div className="text-base text-[#423a33] font-sans leading-relaxed whitespace-pre-line space-y-4">
              {author.fullBio}
            </div>
          </div>

        </div>

        {/* AUTHOR'S WORKS TABS */}
        <section className="mt-12 space-y-8">
          
          <div className="flex items-center justify-between border-b border-[#e0d6c5] pb-4 overflow-x-auto">
            <h3 className="font-serif text-2xl font-bold text-[#211f1c] whitespace-nowrap">
              Published Works
            </h3>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors ${
                  activeTab === "all" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f2ebdf] text-[#5e5246] hover:bg-[#eae1d2]"
                }`}
              >
                All Works ({poems.length + stories.length + books.length})
              </button>
              <button
                onClick={() => setActiveTab("poetry")}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors ${
                  activeTab === "poetry" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f2ebdf] text-[#5e5246] hover:bg-[#eae1d2]"
                }`}
              >
                Poetry ({poems.length})
              </button>
              <button
                onClick={() => setActiveTab("stories")}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors ${
                  activeTab === "stories" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f2ebdf] text-[#5e5246] hover:bg-[#eae1d2]"
                }`}
              >
                Stories ({stories.length})
              </button>
              <button
                onClick={() => setActiveTab("books")}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors ${
                  activeTab === "books" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f2ebdf] text-[#5e5246] hover:bg-[#eae1d2]"
                }`}
              >
                Books ({books.length})
              </button>
            </div>
          </div>

          {/* BOOKS SECTION */}
          {(activeTab === "all" || activeTab === "books") && books.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-serif text-xl font-semibold text-[#4a3b32] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#a38044]" /> Published Books
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {books.map((b) => (
                  <div key={b.id} className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <img src={b.coverImage} alt={b.title} className="w-24 h-32 object-cover rounded shadow mx-auto mb-3" />
                      <h5 className="font-serif text-lg font-bold text-[#211f1c] text-center">{b.title}</h5>
                      <p className="text-center font-serif text-sm font-bold text-[#4a3b32]">{b.price}</p>
                      <p className="text-xs text-[#5e5246] line-clamp-2 mt-2 text-center">{b.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#eae1d2] flex justify-center gap-2">
                      <Link to={`/books/${b.slug}`} className="px-3 py-1 bg-[#4a3b32] text-[#fbf9f5] text-[11px] font-semibold uppercase rounded">
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* POETRY SECTION */}
          {(activeTab === "all" || activeTab === "poetry") && poems.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-serif text-xl font-semibold text-[#4a3b32] flex items-center gap-2">
                <Feather className="w-5 h-5 text-[#a38044]" /> Poetry
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {poems.map((p) => (
                  <div key={p.id} className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-6 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-sans uppercase font-bold text-[#a38044]">{p.category}</span>
                      <h5 className="font-serif text-xl font-bold text-[#211f1c] mt-0.5">
                        <Link to={`/poetry/${p.slug}`} className="hover:text-[#a38044]">{p.title}</Link>
                      </h5>
                      <p className="text-xs text-[#5e5246] line-clamp-2 mt-1">{p.excerpt}</p>
                    </div>
                    <Link to={`/poetry/${p.slug}`} className="px-3 py-2 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold rounded uppercase ml-4 flex-shrink-0">
                      Read
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STORIES SECTION */}
          {(activeTab === "all" || activeTab === "stories") && stories.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-serif text-xl font-semibold text-[#4a3b32] flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#a38044]" /> Short Stories
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {stories.map((s) => (
                  <div key={s.id} className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-6 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-sans uppercase font-bold text-[#a38044]">{s.category}</span>
                      <h5 className="font-serif text-xl font-bold text-[#211f1c] mt-0.5">
                        <Link to={`/stories/${s.slug}`} className="hover:text-[#a38044]">{s.title}</Link>
                      </h5>
                      <p className="text-xs text-[#5e5246] line-clamp-2 mt-1">{s.excerpt}</p>
                    </div>
                    <Link to={`/stories/${s.slug}`} className="px-3 py-2 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold rounded uppercase ml-4 flex-shrink-0">
                      Read
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

        </section>

      </div>
    </div>
  );
};
