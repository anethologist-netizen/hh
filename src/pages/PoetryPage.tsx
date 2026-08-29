import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Feather, Filter, Heart, Bookmark, ArrowRight, Search } from "lucide-react";
import { api } from "../lib/api";
import { Poem, Category, Author } from "../types";

export const PoetryPage: React.FC = () => {
  const [poems, setPoems] = useState<(Poem & { author?: Author })[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [pList, cList] = await Promise.all([
          api.getPoems({ category: selectedCategory || undefined }),
          api.getCategories(),
        ]);
        setPoems(pList);
        setCategories(cList);
      } catch (err) {
        console.error("Failed to load poetry:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedCategory]);

  const filteredPoems = poems.filter((poem) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      poem.title.toLowerCase().includes(q) ||
      poem.excerpt.toLowerCase().includes(q) ||
      poem.content.toLowerCase().includes(q) ||
      poem.author?.penName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs uppercase font-sans tracking-widest text-[#a38044]">
            <Feather className="w-3.5 h-3.5" /> Verse & Stanza
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#211f1c]">
            Poetry Collection
          </h1>
          <p className="font-serif italic text-lg text-[#5e5246]">
            "Quiet thoughts, emotions, and moments given a place on paper."
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-[#f4efe6] border border-[#e0d6c5] rounded-xl p-4 md:p-6 mb-10 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-[#8c7a6b] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search poetry by title or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
            />
          </div>

          {/* Categories Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategory("")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                selectedCategory === ""
                  ? "bg-[#4a3b32] text-[#fbf9f5]"
                  : "bg-[#fbf9f5] text-[#5e5246] hover:bg-[#e8ded0] border border-[#e0d6c5]"
              }`}
            >
              All Poetry
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  selectedCategory === cat.name
                    ? "bg-[#4a3b32] text-[#fbf9f5]"
                    : "bg-[#fbf9f5] text-[#5e5246] hover:bg-[#e8ded0] border border-[#e0d6c5]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Poems Grid */}
        {loading ? (
          <div className="text-center py-20 text-[#8c7a6b] font-serif">
            Loading poems...
          </div>
        ) : filteredPoems.length === 0 ? (
          <div className="text-center py-20 bg-[#f4efe6] rounded-xl border border-[#e0d6c5] space-y-3">
            <Feather className="w-10 h-10 text-[#a38044] mx-auto opacity-60" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">No poetry found</h3>
            <p className="text-sm text-[#8c7a6b]">Try selecting a different category or clearing search filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPoems.map((poem) => (
              <div
                key={poem.id}
                className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="h-48 overflow-hidden relative bg-[#eae1d2]">
                    {poem.coverImage ? (
                      <img
                        src={poem.coverImage}
                        alt={poem.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#8c7a6b] bg-[#ede5d8]">
                        <Feather className="w-8 h-8 opacity-40 mb-1 text-[#a38044]" />
                        <span className="font-serif italic text-xs">Ink & Pages Poetry</span>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-[#1f1b18]/80 text-[#fbf9f5] text-[10px] uppercase font-sans tracking-widest px-2.5 py-1 rounded backdrop-blur-sm">
                      {poem.category}
                    </span>
                  </div>

                  <div className="p-6 space-y-3">
                    <h2 className="font-serif text-2xl font-bold text-[#211f1c] group-hover:text-[#a38044] transition-colors">
                      <Link to={`/poetry/${poem.slug}`}>{poem.title}</Link>
                    </h2>

                    <p className="text-xs text-[#8c7a6b] font-serif italic">
                      By{" "}
                      <Link
                        to={`/authors/${poem.author?.username || "rajneesh_unwritten"}`}
                        className="text-[#4a3b32] hover:underline font-semibold"
                      >
                        {poem.author?.penName || "Rajneesh_Unwritten"}
                      </Link>
                    </p>

                    <p className="text-sm text-[#5e5246] font-sans leading-relaxed line-clamp-4 pt-1">
                      {poem.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-6 pt-0 mt-auto">
                  <div className="pt-4 border-t border-[#eae1d2] flex items-center justify-between text-xs text-[#8c7a6b]">
                    <span className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> {poem.likesCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bookmark className="w-3.5 h-3.5 text-[#a38044]" /> {poem.savesCount}
                      </span>
                    </span>

                    <Link
                      to={`/poetry/${poem.slug}`}
                      className="px-3 py-1.5 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] rounded text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors"
                    >
                      Read Poem <ArrowRight className="w-3 h-3" />
                    </Link>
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
