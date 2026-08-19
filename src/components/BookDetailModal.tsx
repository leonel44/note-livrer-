import React from 'react';
import {
  X,
  Star,
  Quote,
  ThumbsUp,
  Award,
  BookOpen,
  Calendar,
  User,
  Heart,
  MessageSquare,
} from 'lucide-react';
import { BookAggregate } from '../types';

interface BookDetailModalProps {
  book: BookAggregate | null;
  onClose: () => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({ book, onClose }) => {
  if (!book) return null;

  return (
    <div
      id="book-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-12 h-16 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-700 text-white flex items-center justify-center text-xs font-bold shadow-md shrink-0">
              <BookOpen className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  {book.genre}
                </span>
                {book.isMonthlyWinner && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-amber-500 text-white flex items-center gap-1">
                    <Award className="w-3 h-3" /> #1 Vainqueur du Mois
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                {book.bookTitle}
              </h3>
              <p className="text-sm font-medium text-slate-600">par {book.author}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200">
              <div className="text-xs text-slate-500 font-medium">Score Pondéré</div>
              <div className="text-2xl font-black text-amber-600 mt-0.5">
                {book.scoreCalculated}
                <span className="text-xs font-normal text-slate-400">/10</span>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Note Moyenne</div>
              <div className="text-2xl font-black text-slate-900 mt-0.5">
                {book.averageRating}
                <span className="text-xs font-normal text-slate-400">/10</span>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Intrigue / Plume</div>
              <div className="text-base font-black text-slate-800 mt-1">
                {book.averagePlotRating ?? '-'}/10 • {book.averageWritingRating ?? '-'}/10
              </div>
            </div>

            <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200">
              <div className="text-xs text-slate-500 font-medium">Recommandation</div>
              <div className="text-2xl font-black text-emerald-600 mt-0.5 flex items-center gap-1">
                <ThumbsUp className="w-4 h-4" />
                {book.recommendationRate}%
              </div>
            </div>
          </div>

          {/* Reader Reviews & Critiques */}
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              Avis et Critiques des Lecteurs ({book.reviews.length})
            </h4>

            <div className="space-y-4">
              {book.reviews.map((rev, idx) => (
                <div
                  key={rev.id || idx}
                  className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold shadow-2xs">
                        {rev.reviewerName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-xs">{rev.reviewerName}</div>
                        <div className="text-[10px] text-slate-400">
                          {rev.timestamp
                            ? new Date(rev.timestamp).toLocaleDateString('fr-FR')
                            : rev.monthYear}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        ⭐ {rev.rating}/10
                      </span>
                      {rev.recommend && (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md hidden sm:inline">
                          Recommandé
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Review Text */}
                  {rev.reviewComment && (
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {rev.reviewComment}
                    </p>
                  )}

                  {/* Quote */}
                  {rev.favoriteQuote && (
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-start gap-2 text-xs italic text-slate-600">
                      <Quote className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>« {rev.favoriteQuote} »</span>
                    </div>
                  )}

                  {/* Detailed sub criteria */}
                  {(rev.plotRating || rev.writingRating || rev.emotionRating) && (
                    <div className="pt-2 border-t border-slate-200/60 flex items-center gap-4 text-[11px] text-slate-500">
                      {rev.plotRating && <span>Intrigue : <strong>{rev.plotRating}/10</strong></span>}
                      {rev.writingRating && <span>Style : <strong>{rev.writingRating}/10</strong></span>}
                      {rev.emotionRating && <span>Émotion : <strong>{rev.emotionRating}/10</strong></span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
