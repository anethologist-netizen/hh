import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Instagram, Globe, ArrowRight, Sparkles } from "lucide-react";
import { api } from "../lib/api";
import { Author } from "../types";

export const AuthorsPage: React.FC = () => {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        setLoading(true);
        const data = await api.getAuthors();
        setAuthors(data);
      } catch (err) {
        console.error("Failed to load authors:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuthors();
  }, []);

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs uppercase font-sans tracking-widest text-[#a38044]">
            <Users className="w-3.5 h-3.5" /> Literary Voices & Poets
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#211f1c]">
            Featured Authors & Poets
          </h1>
          <p className="font-serif italic text-lg text-[#5e5246]">
            "Meet the writers behind the poetry, stories, and books on Ink & Pages."
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#8c7a6b] font-serif">
            Loading authors directory...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {authors.map((author) => (
              <div
                key={author.id}
                className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row gap-6 items-center md:items-start group"
              >
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#e8ded0] shadow-md flex-shrink-0">
                  <img
                    src={author.profileImage}
                    alt={author.fullName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="space-y-3 text-center md:text-left flex-1">
                  <div>
                    {author.isFeatured && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#a38044] bg-[#f2ebdf] px-2.5 py-0.5 rounded border border-[#e0d6c5] mb-1">
                        <Sparkles className="w-3 h-3" /> Featured Author
                      </span>
                    )}
                    <h2 className="font-serif text-2xl font-bold text-[#211f1c] group-hover:text-[#a38044] transition-colors">
                      <Link to={`/authors/${author.username}`}>
                        {author.fullName}
                      </Link>
                    </h2>
                    <p className="font-mono text-xs text-[#a38044] font-medium">
                      @{author.username} • {author.penName}
                    </p>
                    <p className="font-serif italic text-xs text-[#8c7a6b] mt-0.5">
                      "{author.tagline}"
                    </p>
                  </div>

                  <p className="text-xs text-[#5e5246] font-sans leading-relaxed line-clamp-3">
                    {author.shortBio}
                  </p>

                  <div className="pt-2 flex items-center justify-center md:justify-start gap-3">
                    <Link
                      to={`/authors/${author.username}`}
                      className="px-4 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold rounded uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                    >
                      View Profile <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {author.instagram && (
                      <a
                        href={`https://instagram.com/${author.instagram}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-[#4a3b32] hover:bg-[#eae1d2] rounded border border-[#e0d6c5]"
                        title={`Instagram @${author.instagram}`}
                      >
                        <Instagram className="w-4 h-4 text-[#a38044]" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
