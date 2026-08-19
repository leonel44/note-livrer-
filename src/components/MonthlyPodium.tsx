import React from 'react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Award,
  Star,
  ThumbsUp,
  Sparkles,
  Quote,
  Flame,
  BookMarked,
  ChevronRight,
} from 'lucide-react';
import { BookAggregate, MonthlyRanking } from '../types';

interface MonthlyPodiumProps {
  currentMonthlyRanking: MonthlyRanking | null;
  selectedMonth: string;
  availableMonths: { key: string; label: string }[];
  onSelectMonth: (monthKey: string) => void;
  onSelectBook: (book: BookAggregate) => void;
}

export const MonthlyPodium: React.FC<MonthlyPodiumProps> = ({
  currentMonthlyRanking,
  selectedMonth,
  availableMonths,
  onSelectMonth,
  onSelectBook,
}) => {
  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'],
    });
  };

  if (!currentMonthlyRanking || currentMonthlyRanking.rankedBooks.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center shadow-xs">
        <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <BookMarked className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Aucune note enregistrée pour ce mois</h3>
        <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
          Ajoutez des avis via le Google Formulaire ou le bouton rapide pour générer automatiquement le classement mensuel.
        </p>
      </div>
    );
  }

  const bestBook = currentMonthlyRanking.bestBook;
  const topThree = currentMonthlyRanking.rankedBooks.slice(0, 3);
  const runnerUps = currentMonthlyRanking.rankedBooks.slice(1, 3);

  return (
    <section className="relative overflow-hidden mb-8">
      {/* Month Selector bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Calcul automatique par Google Sheets
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
            Palmarès de {currentMonthlyRanking.displayMonth}
          </h2>
          <p className="text-sm text-slate-500">
            {currentMonthlyRanking.totalBooks} livre{currentMonthlyRanking.totalBooks > 1 ? 's' : ''} noté{currentMonthlyRanking.totalBooks > 1 ? 's' : ''} • {currentMonthlyRanking.totalReviews} avis au total
          </p>
        </div>

        {/* Month Dropdown / Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          {availableMonths.map((m) => (
            <button
              key={m.key}
              onClick={() => onSelectMonth(m.key)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                selectedMonth === m.key
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Best Book Hero Card (Gold Champion) */}
      {bestBook && (
        <div className="relative rounded-3xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-600/10 border-2 border-amber-300/80 p-6 sm:p-8 shadow-lg shadow-amber-500/5 mb-6">
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
            <button
              id="btn-trigger-podium-confetti"
              onClick={triggerConfetti}
              className="p-2.5 rounded-full bg-white/90 text-amber-600 hover:bg-white shadow-sm border border-amber-200 transition-all hover:scale-105 cursor-pointer"
              title="Célébrer le meilleur livre !"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 lg:items-center">
            {/* Trophy Icon & Medal Box */}
            <div className="flex sm:flex-col items-center gap-3 shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-amber-400 via-amber-500 to-yellow-300 flex items-center justify-center text-slate-950 shadow-xl shadow-amber-500/30 ring-4 ring-amber-200/60">
                <Trophy className="w-10 h-10 sm:w-12 sm:h-12" />
              </div>
              <div className="text-center">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500 text-white shadow-xs tracking-wider">
                  #1 LIVRE DU MOIS
                </span>
              </div>
            </div>

            {/* Book Details & Score */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-100/90 text-amber-900 border border-amber-300/60">
                  {bestBook.genre}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  {bestBook.reviewCount} lecteur{bestBook.reviewCount > 1 ? 's' : ''} ont voté
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black text-slate-950 leading-tight">
                {bestBook.bookTitle}
              </h3>
              <p className="text-base sm:text-lg font-medium text-slate-700 mb-4">
                par <span className="font-bold text-slate-900">{bestBook.author}</span>
              </p>

              {/* Score metrics grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <div className="bg-white/80 backdrop-blur-xs p-3 rounded-2xl border border-amber-200/80">
                  <div className="text-xs text-slate-500 font-medium">Score Pondéré</div>
                  <div className="text-2xl font-black text-amber-600 flex items-baseline gap-1">
                    {bestBook.scoreCalculated}
                    <span className="text-xs text-slate-400 font-normal">/10</span>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xs p-3 rounded-2xl border border-amber-200/80">
                  <div className="text-xs text-slate-500 font-medium">Note Moyenne</div>
                  <div className="text-2xl font-black text-slate-900 flex items-baseline gap-1">
                    {bestBook.averageRating}
                    <span className="text-xs text-slate-400 font-normal">/10</span>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xs p-3 rounded-2xl border border-amber-200/80">
                  <div className="text-xs text-slate-500 font-medium">Intrigue / Écriture</div>
                  <div className="text-lg font-bold text-slate-800">
                    {bestBook.averagePlotRating ?? '-'}/10 • {bestBook.averageWritingRating ?? '-'}/10
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xs p-3 rounded-2xl border border-amber-200/80">
                  <div className="text-xs text-slate-500 font-medium">Recommandé à</div>
                  <div className="text-2xl font-black text-emerald-600 flex items-center gap-1">
                    <ThumbsUp className="w-4 h-4" />
                    {bestBook.recommendationRate}%
                  </div>
                </div>
              </div>

              {/* Sample Quote / Highlight */}
              {bestBook.reviews[0]?.favoriteQuote && (
                <div className="bg-white/60 backdrop-blur-xs rounded-xl p-3 border border-amber-200/50 flex items-start gap-2.5 mb-4">
                  <Quote className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-slate-700 italic">
                    « {bestBook.reviews[0].favoriteQuote} »
                    <span className="text-slate-500 not-italic font-semibold ml-2">
                      — {bestBook.reviews[0].reviewerName}
                    </span>
                  </p>
                </div>
              )}

              {/* CTA View Details */}
              <button
                onClick={() => onSelectBook(bestBook)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-800 hover:text-amber-950 bg-amber-200/60 hover:bg-amber-200 px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                <span>Lire tous les avis et notes détaillées ({bestBook.reviews.length})</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Podium Runner-Ups (#2 and #3) */}
      {runnerUps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {runnerUps.map((book, idx) => {
            const isSecond = idx === 0;
            const rankNumber = idx + 2;
            return (
              <div
                key={`${book.bookTitle}-${book.author}`}
                onClick={() => onSelectBook(book)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer hover:shadow-md ${
                  isSecond
                    ? 'bg-slate-50/90 border-slate-300 hover:border-slate-400'
                    : 'bg-orange-50/40 border-amber-200/70 hover:border-amber-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-xs shrink-0 ${
                        isSecond
                          ? 'bg-gradient-to-tr from-slate-200 via-slate-300 to-slate-100 text-slate-800 border border-slate-300'
                          : 'bg-gradient-to-tr from-amber-600 via-amber-700 to-orange-600 text-white'
                      }`}
                    >
                      {isSecond ? '🥈 #2' : '🥉 #3'}
                    </div>
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                        {book.genre}
                      </span>
                      <h4 className="font-bold text-slate-900 text-base sm:text-lg mt-1 line-clamp-1">
                        {book.bookTitle}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">par {book.author}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-lg font-black text-slate-900 flex items-center justify-end gap-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {book.scoreCalculated}
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{book.reviewCount} avis</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-600">
                  <span>Note moyenne : <strong>{book.averageRating}/10</strong></span>
                  <span className="text-emerald-700 font-semibold">{book.recommendationRate}% recommandent</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
