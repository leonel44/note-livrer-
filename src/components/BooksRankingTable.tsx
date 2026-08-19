import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Star,
  ThumbsUp,
  BookOpen,
  ArrowUpDown,
  Filter,
  Eye,
  Award,
} from 'lucide-react';
import { BookAggregate } from '../types';

interface BooksRankingTableProps {
  books: BookAggregate[];
  onSelectBook: (book: BookAggregate) => void;
  selectedMonthName: string;
}

export const BooksRankingTable: React.FC<BooksRankingTableProps> = ({
  books,
  onSelectBook,
  selectedMonthName,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'score' | 'rating' | 'reviews' | 'title'>('score');

  // Extract unique genres
  const genres = Array.from(new Set(books.map((b) => b.genre))).filter(Boolean);

  // Filter & Sort
  const filteredBooks = books
    .filter((book) => {
      const matchSearch =
        book.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase());
      const matchGenre = selectedGenre === 'all' || book.genre === selectedGenre;
      return matchSearch && matchGenre;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.scoreCalculated - a.scoreCalculated;
      if (sortBy === 'rating') return b.averageRating - a.averageRating;
      if (sortBy === 'reviews') return b.reviewCount - a.reviewCount;
      if (sortBy === 'title') return a.bookTitle.localeCompare(b.bookTitle);
      return 0;
    });

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Tableau du Classement Général
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Scores calculés automatiquement par formule pour {selectedMonthName}
            </p>
          </div>

          {/* Search & Genre filters */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-search-books"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher titre, auteur..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            {/* Genre Select */}
            <div className="relative">
              <select
                id="select-filter-genre"
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="text-xs sm:text-sm py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer"
              >
                <option value="all">Tous les genres ({genres.length})</option>
                {genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Select */}
            <div className="relative">
              <select
                id="select-sort-books"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-xs sm:text-sm py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer"
              >
                <option value="score">Trier par : Score Calculé</option>
                <option value="rating">Trier par : Note Moyenne</option>
                <option value="reviews">Trier par : Nombre d'Avis</option>
                <option value="title">Trier par : Titre A-Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
              <th className="py-3.5 px-4 text-center w-16">Rang</th>
              <th className="py-3.5 px-4">Livre & Auteur</th>
              <th className="py-3.5 px-4 hidden md:table-cell">Genre</th>
              <th className="py-3.5 px-4 text-center">Avis</th>
              <th className="py-3.5 px-4 text-center">Critères (/10)</th>
              <th className="py-3.5 px-4 text-center hidden sm:table-cell">Recommandation</th>
              <th className="py-3.5 px-4 text-center font-black text-slate-900">Score Calculé</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredBooks.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-500 text-sm">
                  Aucun livre ne correspond à votre recherche.
                </td>
              </tr>
            ) : (
              filteredBooks.map((book, idx) => {
                const rank = book.rank ?? idx + 1;
                const isFirst = rank === 1;
                const isSecond = rank === 2;
                const isThird = rank === 3;

                return (
                  <tr
                    key={`${book.bookTitle}-${book.author}-${rank}`}
                    onClick={() => onSelectBook(book)}
                    className="hover:bg-amber-50/40 transition-colors cursor-pointer group"
                  >
                    {/* Rank Badge */}
                    <td className="py-4 px-4 text-center">
                      {isFirst ? (
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500 text-white font-extrabold text-xs shadow-xs">
                          🥇 1
                        </span>
                      ) : isSecond ? (
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-300 text-slate-800 font-extrabold text-xs">
                          🥈 2
                        </span>
                      ) : isThird ? (
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-700 text-white font-extrabold text-xs">
                          🥉 3
                        </span>
                      ) : (
                        <span className="text-slate-400 font-bold text-sm">#{rank}</span>
                      )}
                    </td>

                    {/* Book & Author */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-12 rounded-lg bg-gradient-to-tr from-slate-800 to-slate-700 text-white flex items-center justify-center text-xs font-bold shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                          <BookOpen className="w-4 h-4 text-amber-400" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-amber-700 transition-colors flex items-center gap-1.5">
                            <span>{book.bookTitle}</span>
                            {isFirst && (
                              <span className="text-xs bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                                Vainqueur
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">{book.author}</div>
                          <div className="md:hidden text-xs text-slate-400 mt-0.5">{book.genre}</div>
                        </div>
                      </div>
                    </td>

                    {/* Genre */}
                    <td className="py-4 px-4 hidden md:table-cell">
                      <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                        {book.genre}
                      </span>
                    </td>

                    {/* Review Count */}
                    <td className="py-4 px-4 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                        {book.reviewCount} vote{book.reviewCount > 1 ? 's' : ''}
                      </span>
                    </td>

                    {/* Criteria */}
                    <td className="py-4 px-4 text-center">
                      <div className="text-xs space-y-0.5">
                        <div className="text-slate-700 font-medium">
                          Moyenne : <strong>{book.averageRating}/10</strong>
                        </div>
                        {(book.averagePlotRating || book.averageWritingRating) && (
                          <div className="text-slate-400 text-[11px]">
                            Intrigue {book.averagePlotRating ?? '-'} • Plume {book.averageWritingRating ?? '-'}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Recommendation Rate */}
                    <td className="py-4 px-4 text-center hidden sm:table-cell">
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60">
                        <ThumbsUp className="w-3 h-3" />
                        <span>{book.recommendationRate}%</span>
                      </div>
                    </td>

                    {/* Score Calculated */}
                    <td className="py-4 px-4 text-center">
                      <div className="inline-block px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 font-black text-amber-700 text-base">
                        {book.scoreCalculated}
                        <span className="text-xs font-normal text-slate-400 ml-0.5">/10</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectBook(book);
                        }}
                        className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                        title="Voir les critiques"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="hidden lg:inline">Détails</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
