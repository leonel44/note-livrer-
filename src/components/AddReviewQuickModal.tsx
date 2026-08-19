import React, { useState } from 'react';
import {
  X,
  Star,
  PlusCircle,
  BookOpen,
  Send,
  Sparkles,
} from 'lucide-react';
import { BookReview } from '../types';

interface AddReviewQuickModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddReview: (review: BookReview) => void;
  userDisplayName?: string;
  userEmail?: string;
}

export const AddReviewQuickModal: React.FC<AddReviewQuickModalProps> = ({
  isOpen,
  onClose,
  onAddReview,
  userDisplayName,
  userEmail,
}) => {
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const [reviewerName, setReviewerName] = useState(userDisplayName || 'Léonel N.');
  const [reviewerEmail, setReviewerEmail] = useState(userEmail || 'leonelnguene44@gmail.com');
  const [bookTitle, setBookTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('Roman / Fiction générale');
  const [rating, setRating] = useState<number>(9);
  const [plotRating, setPlotRating] = useState<number>(9);
  const [writingRating, setWritingRating] = useState<number>(9);
  const [emotionRating, setEmotionRating] = useState<number>(9);
  const [monthYear, setMonthYear] = useState(currentMonthKey);
  const [recommend, setRecommend] = useState(true);
  const [reviewComment, setReviewComment] = useState('');
  const [favoriteQuote, setFavoriteQuote] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim() || !author.trim()) return;

    const newReview: BookReview = {
      id: `rev-${Date.now()}`,
      timestamp: new Date().toISOString(),
      monthYear,
      reviewerName: reviewerName.trim() || 'Lecteur',
      reviewerEmail: reviewerEmail.trim() || undefined,
      bookTitle: bookTitle.trim(),
      author: author.trim(),
      genre,
      rating,
      plotRating,
      writingRating,
      emotionRating,
      recommend,
      reviewComment: reviewComment.trim(),
      favoriteQuote: favoriteQuote.trim() || undefined,
    };

    onAddReview(newReview);
    onClose();

    // Reset fields
    setBookTitle('');
    setAuthor('');
    setReviewComment('');
    setFavoriteQuote('');
  };

  return (
    <div
      id="add-review-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Noter un Livre</h3>
              <p className="text-xs text-slate-500">Ajouter un avis pour le classement mensuel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-5 space-y-4">
          {/* Reader name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Votre Nom :</label>
              <input
                type="text"
                required
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Ex: Sophie"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Mois de lecture :</label>
              <input
                type="text"
                required
                value={monthYear}
                onChange={(e) => setMonthYear(e.target.value)}
                placeholder="Ex: 2026-08"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 font-mono"
              />
            </div>
          </div>

          {/* Book title & author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Titre du Livre :</label>
              <input
                type="text"
                required
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Ex: L'Étranger"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Auteur :</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ex: Albert Camus"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          {/* Genre */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Genre :</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Roman / Fiction générale">Roman / Fiction générale</option>
              <option value="Science-Fiction / Fantasy">Science-Fiction / Fantasy</option>
              <option value="Thriller / Policier">Thriller / Policier</option>
              <option value="Historique">Historique</option>
              <option value="Essai / Non-Fiction">Essai / Non-Fiction</option>
              <option value="Développement Personnel">Développement Personnel</option>
              <option value="Biographie / Témoignage">Biographie / Témoignage</option>
              <option value="BD / Manga / Graphic Novel">BD / Manga / Graphic Novel</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          {/* Global Rating Slider (1 to 10) */}
          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                Note Globale :
              </label>
              <span className="text-lg font-black text-amber-700">{rating} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="0.5"
              value={rating}
              onChange={(e) => setRating(parseFloat(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>

          {/* Criteria notes */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <label className="font-semibold text-slate-600 block mb-1">Intrigue : {plotRating}/10</label>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={plotRating}
                onChange={(e) => setPlotRating(parseFloat(e.target.value))}
                className="w-full accent-slate-700"
              />
            </div>
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <label className="font-semibold text-slate-600 block mb-1">Style : {writingRating}/10</label>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={writingRating}
                onChange={(e) => setWritingRating(parseFloat(e.target.value))}
                className="w-full accent-slate-700"
              />
            </div>
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <label className="font-semibold text-slate-600 block mb-1">Émotion : {emotionRating}/10</label>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={emotionRating}
                onChange={(e) => setEmotionRating(parseFloat(e.target.value))}
                className="w-full accent-slate-700"
              />
            </div>
          </div>

          {/* Recommendation Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="input-recommend"
              checked={recommend}
              onChange={(e) => setRecommend(e.target.checked)}
              className="w-4 h-4 accent-amber-600 rounded"
            />
            <label htmlFor="input-recommend" className="text-xs font-semibold text-slate-700">
              Recommander ce livre à un ami (+ bonus dans le score calculé)
            </label>
          </div>

          {/* Review text & quote */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Votre critique & avis :</label>
            <textarea
              rows={2}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Ce qui vous a marqué dans cette lecture..."
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Citation préférée (optionnel) :</label>
            <input
              type="text"
              value={favoriteQuote}
              onChange={(e) => setFavoriteQuote(e.target.value)}
              placeholder="Une phrase inspirante du livre..."
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 italic"
            />
          </div>

          {/* Action button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4 text-amber-400" />
              <span>Enregistrer et recalculer le classement</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
