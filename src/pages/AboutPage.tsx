import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Feather, Users, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { Author } from "../types";

export const AboutPage: React.FC = () => {
  const { siteSettings } = useAuth();
  const [author, setAuthor] = useState<Author | null>(null);

  useEffect(() => {
    const fetchAuthor = async () => {
      try {
        const res = await api.getAuthorByUsername("rajneesh_unwritten");
        if (res && res.author) {
          setAuthor(res.author);
        }
      } catch (err) {
        console.error("Failed to load author for About page:", err);
      }
    };
    fetchAuthor();
  }, []);

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Title */}
        <div className="text-center space-y-4 border-b border-[#eae1d2] pb-10">
          <span className="inline-block px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs font-sans uppercase tracking-widest text-[#a38044]">
            Our Platform & Vision
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-[#211f1c]">
            {siteSettings?.aboutTitle || "About Ink & Pages"}
          </h1>
          <p className="font-serif italic text-xl text-[#a38044]">
            "{siteSettings?.tagline || "Where words find a page."}"
          </p>
        </div>

        {/* Lead Narrative */}
        <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 md:p-12 shadow-sm space-y-6">
          <p className="font-serif text-xl md:text-2xl leading-relaxed text-[#211f1c] italic">
            "{siteSettings?.aboutContent || "Ink & Pages is a literary space created for poetry, stories, writers and books—a place where words can be shared, discovered and remembered."}"
          </p>
        </div>

        {/* Pillars / Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#f4efe6] border border-[#e0d6c5] p-6 rounded-xl space-y-3">
            <Feather className="w-8 h-8 text-[#a38044]" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">Poetry & Stanzas</h3>
            <p className="text-xs text-[#5e5246] leading-relaxed">
              Giving quiet thoughts and unsaid feelings a warm, permanent place on paper.
            </p>
          </div>

          <div className="bg-[#f4efe6] border border-[#e0d6c5] p-6 rounded-xl space-y-3">
            <Users className="w-8 h-8 text-[#a38044]" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">Multi-Author Space</h3>
            <p className="text-xs text-[#5e5246] leading-relaxed">
              Designed as an open literary publication for emerging and established writers.
            </p>
          </div>

          <div className="bg-[#f4efe6] border border-[#e0d6c5] p-6 rounded-xl space-y-3">
            <BookOpen className="w-8 h-8 text-[#a38044]" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">Published Books</h3>
            <p className="text-xs text-[#5e5246] leading-relaxed">
              Connecting readers with physical paperbacks, Kindle editions, and store links.
            </p>
          </div>
        </div>

        {/* Featured Identity */}
        <div className="p-8 bg-[#f2ebdf] border border-[#e0d6c5] rounded-2xl flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#d8cebe] flex-shrink-0 bg-[#e0d6c5]/40 flex items-center justify-center">
            {author?.profileImage ? (
              <img
                src={author.profileImage}
                alt={author.fullName || "Rajneesh Chaturvedi"}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span className="font-serif text-2xl font-bold text-[#4a3b32]">
                {author?.fullName ? author.fullName.charAt(0).toUpperCase() : "R"}
              </span>
            )}
          </div>
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[10px] uppercase font-bold text-[#a38044] tracking-widest">
              Inaugural Featured Author
            </span>
            <h3 className="font-serif text-2xl font-bold text-[#211f1c]">
              {author?.penName || author?.fullName || "Rajneesh_Unwritten"}
            </h3>
            <p className="text-xs text-[#5e5246] font-sans">
              {author?.shortBio || "Writing as Rajneesh_Unwritten, Rajneesh Chaturvedi turns quiet thoughts and everyday emotions into poetry and short stories."}
            </p>
            <Link
              to={`/authors/${author?.username || "rajneesh_unwritten"}`}
              className="inline-block text-xs font-semibold text-[#4a3b32] hover:underline pt-1"
            >
              Explore {author?.penName || "Rajneesh"}'s Profile →
            </Link>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center pt-6">
          <Link
            to="/contact"
            className="px-6 py-3 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-md inline-flex items-center gap-2"
          >
            <Mail className="w-4 h-4 text-[#d1b072]" /> Contact & Submissions
          </Link>
        </div>

      </div>
    </div>
  );
};
