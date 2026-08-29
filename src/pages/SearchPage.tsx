import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Feather, Compass, BookOpen, Users, ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import { Poem, Story, Book, Author } from "../types";

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);

  const [results, setResults] = useState<{
    poems: (Poem & { author?: Author })[];
    stories: (Story & { author?: Author })[];
    books: (Book & { author?: Author })[];
    authors: Author[];
  }>({ poems: [], stories: [], books: [], authors: [] });

  const executeSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setResults({ poems: [], stories: [], books: [], authors: [] });
      return;
    }
    try {
      setLoading(true);
      const data = await api.search(searchTerm);
      setResults(data);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      executeSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query });
    executeSearch(query);
  };

  const totalResults =
    results.poems.length + results.stories.length + results.books.length + results.authors.length;

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="font-serif text-4xl font-bold text-[#211f1c]">
            Global Literary Search
          </h1>
          <p className="text-sm text-[#8c7a6b] font-serif italic">
            Find poetry, short stories, published books, and author profiles.
          </p>
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-[#8c7a6b] absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search by title, verse, author or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl text-base text-[#211f1c] focus:outline-none focus:border-[#4a3b32] shadow-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-xl transition-colors"
          >
            Search
          </button>
        </form>

        {loading ? (
          <div className="text-center py-16 text-[#8c7a6b] font-serif">
            Searching pages...
          </div>
        ) : initialQuery && totalResults === 0 ? (
          <div className="text-center py-16 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl space-y-2">
            <Search className="w-10 h-10 text-[#a38044] mx-auto opacity-50" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">No results found for "{initialQuery}"</h3>
            <p className="text-xs text-[#8c7a6b]">Try searching with different keywords like 'poetry', 'silence', or 'Rajneesh'.</p>
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* AUTHORS RESULTS */}
            {results.authors.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-[#4a3b32] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#a38044]" /> Authors ({results.authors.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.authors.map((author) => (
                    <Link
                      key={author.id}
                      to={`/authors/${author.username}`}
                      className="p-4 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl flex items-center gap-4 hover:shadow-md transition-shadow"
                    >
                      <img src={author.profileImage} alt={author.fullName} className="w-14 h-14 rounded-full object-cover" />
                      <div>
                        <h3 className="font-serif font-bold text-[#211f1c]">{author.fullName}</h3>
                        <p className="text-xs text-[#a38044] font-mono">@{author.username}</p>
                        <p className="text-xs text-[#8c7a6b] line-clamp-1">{author.shortBio}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* POEMS RESULTS */}
            {results.poems.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-[#4a3b32] flex items-center gap-2">
                  <Feather className="w-5 h-5 text-[#a38044]" /> Poems ({results.poems.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.poems.map((p) => (
                    <div key={p.id} className="p-5 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-[#a38044] uppercase">{p.category}</span>
                      <h3 className="font-serif text-xl font-bold text-[#211f1c]">
                        <Link to={`/poetry/${p.slug}`} className="hover:text-[#a38044]">{p.title}</Link>
                      </h3>
                      <p className="text-xs text-[#5e5246] line-clamp-2">{p.excerpt}</p>
                      <Link to={`/poetry/${p.slug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#4a3b32] pt-1">
                        Read Poem <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BOOKS RESULTS */}
            {results.books.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-[#4a3b32] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#a38044]" /> Books ({results.books.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {results.books.map((b) => (
                    <div key={b.id} className="p-4 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl space-y-2 text-center">
                      <img src={b.coverImage} alt={b.title} className="w-20 h-28 object-cover rounded mx-auto shadow" />
                      <h3 className="font-serif font-bold text-[#211f1c]">
                        <Link to={`/books/${b.slug}`}>{b.title}</Link>
                      </h3>
                      <p className="text-xs font-bold text-[#4a3b32]">{b.price}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
