import React, { useState } from 'react';
import {
  Mail,
  Send,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { EmailNotificationPayload, MonthlyRanking } from '../types';
import { generateMonthlyRankingHtml } from '../services/gmailService';

interface EmailNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  monthlyRankings: MonthlyRanking[];
  currentRanking: MonthlyRanking | null;
  userEmail?: string;
  formUrl?: string;
  sheetUrl?: string;
  onSendEmail: (payload: EmailNotificationPayload) => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
  onSignIn: () => void;
}

export const EmailNotificationModal: React.FC<EmailNotificationModalProps> = ({
  isOpen,
  onClose,
  monthlyRankings,
  currentRanking,
  userEmail,
  formUrl,
  sheetUrl,
  onSendEmail,
  isLoading,
  isAuthenticated,
  onSignIn,
}) => {
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(
    currentRanking?.monthYear || monthlyRankings[0]?.monthYear || '2026-08'
  );
  const [recipientInput, setRecipientInput] = useState('');
  const [recipients, setRecipients] = useState<string[]>(
    userEmail ? [userEmail] : ['leonelnguene44@gmail.com']
  );
  const [subject, setSubject] = useState(
    `🏆 Classement des Livres & Vainqueur du Mois de ${currentRanking?.displayMonth || 'ce mois'}`
  );
  const [customNote, setCustomNote] = useState(
    'Félicitations à tous les membres du club pour vos avis ! Voici le récapitulatif officiel et le podium du meilleur livre.'
  );
  const [showPreview, setShowPreview] = useState(false);

  if (!isOpen) return null;

  const ranking =
    monthlyRankings.find((m) => m.monthYear === selectedMonthKey) || currentRanking;

  const handleAddRecipient = () => {
    const trimmed = recipientInput.trim();
    if (trimmed && trimmed.includes('@') && !recipients.includes(trimmed)) {
      setRecipients([...recipients, trimmed]);
      setRecipientInput('');
    }
  };

  const handleRemoveRecipient = (email: string) => {
    setRecipients(recipients.filter((r) => r !== email));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ranking || !ranking.bestBook || recipients.length === 0) return;

    const payload: EmailNotificationPayload = {
      recipients,
      subject,
      monthName: ranking.displayMonth,
      winnerBookTitle: ranking.bestBook.bookTitle,
      winnerAuthor: ranking.bestBook.author,
      winnerScore: ranking.bestBook.scoreCalculated,
      topBooks: ranking.rankedBooks.map((b) => ({
        rank: b.rank || 1,
        title: b.bookTitle,
        author: b.author,
        score: b.scoreCalculated,
        reviewCount: b.reviewCount,
        genre: b.genre,
      })),
      customNote: customNote.trim() || undefined,
    };

    onSendEmail(payload);
  };

  const previewHtml = ranking && ranking.bestBook
    ? generateMonthlyRankingHtml(
        {
          recipients,
          subject,
          monthName: ranking.displayMonth,
          winnerBookTitle: ranking.bestBook.bookTitle,
          winnerAuthor: ranking.bestBook.author,
          winnerScore: ranking.bestBook.scoreCalculated,
          topBooks: ranking.rankedBooks.map((b) => ({
            rank: b.rank || 1,
            title: b.bookTitle,
            author: b.author,
            score: b.scoreCalculated,
            reviewCount: b.reviewCount,
            genre: b.genre,
          })),
          customNote: customNote.trim() || undefined,
        },
        formUrl,
        sheetUrl
      )
    : '';

  return (
    <div
      id="email-notification-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Notification par E-mail (Gmail)</h3>
              <p className="text-xs text-slate-500">
                Envoyez le palmarès officiel et le meilleur livre du mois
              </p>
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
        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {!isAuthenticated ? (
            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-center">
              <AlertCircle className="w-8 h-8 text-amber-600 mx-auto mb-2" />
              <h4 className="font-bold text-amber-900 text-base mb-1">Connexion Google Requise</h4>
              <p className="text-xs text-amber-700 mb-4 max-w-sm mx-auto">
                Connectez-vous avec votre compte Google pour envoyer l'e-mail récapitulatif via votre boîte Gmail.
              </p>
              <button
                onClick={onSignIn}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                Se connecter avec Google
              </button>
            </div>
          ) : !ranking || !ranking.bestBook ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-slate-500 text-xs">
              Aucun classement disponible pour envoyer une notification. Veuillez enregistrer des avis au préalable.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Select Month */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Mois du classement à envoyer :
                </label>
                <select
                  value={selectedMonthKey}
                  onChange={(e) => {
                    setSelectedMonthKey(e.target.value);
                    const selected = monthlyRankings.find((m) => m.monthYear === e.target.value);
                    if (selected) {
                      setSubject(`🏆 Palmarès des Livres & Vainqueur de ${selected.displayMonth}`);
                    }
                  }}
                  className="w-full text-xs font-bold py-2.5 px-3 rounded-xl border border-slate-200 bg-white"
                >
                  {monthlyRankings.map((m) => (
                    <option key={m.monthYear} value={m.monthYear}>
                      {m.displayMonth} (Vainqueur : {m.bestBook?.bookTitle || 'Aucun'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Best book summary badge */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center text-xs font-black shadow-xs">
                    #1
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-900">{ranking.bestBook.bookTitle}</div>
                    <div className="text-[11px] text-amber-700">par {ranking.bestBook.author}</div>
                  </div>
                </div>
                <div className="text-xs font-black text-amber-800 bg-amber-200/70 px-2.5 py-1 rounded-lg">
                  ⭐ {ranking.bestBook.scoreCalculated}/10
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Objet du message :
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  className="w-full text-xs font-medium py-2 px-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              {/* Recipients Tag list */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Destinataires ({recipients.length}) :
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 min-h-[44px] items-center">
                  {recipients.map((email) => (
                    <span
                      key={email}
                      className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-800 border border-slate-200 shadow-2xs"
                    >
                      <span>{email}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveRecipient(email)}
                        className="text-slate-400 hover:text-red-500 p-0.5 rounded"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <div className="flex items-center gap-1 flex-1 min-w-[140px]">
                    <input
                      type="email"
                      value={recipientInput}
                      onChange={(e) => setRecipientInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddRecipient();
                        }
                      }}
                      placeholder="Ajouter email + Entrée..."
                      className="text-xs bg-transparent border-none outline-hidden w-full px-1 text-slate-700 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={handleAddRecipient}
                      className="p-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Custom message */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Message personnalisé d'accompagnement :
                </label>
                <textarea
                  rows={2}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Écrivez un mot pour vos amis..."
                  className="w-full text-xs font-medium py-2 px-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              {/* Preview Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showPreview ? 'Masquer l\'aperçu HTML' : 'Afficher l\'aperçu du mail'}</span>
                </button>

                {showPreview && (
                  <div className="mt-2 p-3 bg-slate-100 rounded-2xl border border-slate-200 max-h-60 overflow-y-auto">
                    <iframe
                      title="Email Preview"
                      srcDoc={previewHtml}
                      className="w-full h-80 bg-white rounded-xl border border-slate-300"
                    />
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <button
                  id="btn-submit-send-email"
                  type="submit"
                  disabled={isLoading || recipients.length === 0}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-101 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isLoading ? 'Envoi en cours via Gmail...' : 'Envoyer la notification par Gmail'}</span>
                </button>
              </div>
            </form>
          )}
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
