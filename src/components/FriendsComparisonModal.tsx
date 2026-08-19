import React, { useState } from 'react';
import {
  Users,
  Share2,
  Copy,
  Check,
  X,
  HeartHandshake,
  Sparkles,
  ArrowRight,
  BookOpen,
  Award,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { FriendProfile } from '../types';
import { compareTwoFriends } from '../services/rankingEngine';

interface FriendsComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  friends: FriendProfile[];
  shareUrl: string;
}

export const FriendsComparisonModal: React.FC<FriendsComparisonModalProps> = ({
  isOpen,
  onClose,
  friends,
  shareUrl,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [friendAIndex, setFriendAIndex] = useState<number>(0);
  const [friendBIndex, setFriendBIndex] = useState<number>(friends.length > 1 ? 1 : 0);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl || window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const friendA = friends[friendAIndex] || friends[0];
  const friendB = friends[friendBIndex] || friends[1] || friends[0];

  const comparison = friendA && friendB ? compareTwoFriends(friendA, friendB) : null;

  return (
    <div
      id="friends-comparison-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Partage & Comparaison entre Amis</h3>
              <p className="text-xs text-slate-500">Comparez vos listes de lectures et affinités littéraires</p>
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
          {/* Share Invitation Box */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200">
            <div className="flex items-center gap-2 text-purple-900 font-bold text-sm mb-1.5">
              <Share2 className="w-4 h-4 text-purple-600" />
              <span>Inviter mes amis à noter et comparer nos lectures</span>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Partagez ce lien à vos proches pour qu'ils accèdent au classement et déposent leurs notes.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl || window.location.href}
                className="w-full text-xs font-mono bg-white border border-purple-200 rounded-xl px-3 py-2 text-slate-700 select-all"
              />
              <button
                id="btn-copy-friend-share-link"
                onClick={handleCopy}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shrink-0 flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Copié !' : 'Copier le lien'}</span>
              </button>
            </div>
          </div>

          {/* Reader Selection for Comparison */}
          {friends.length >= 2 ? (
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-rose-500" />
                Duel de Goûts : Comparer 2 lecteurs
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Selector A */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Lecteur 1 :</label>
                  <select
                    value={friendAIndex}
                    onChange={(e) => setFriendAIndex(parseInt(e.target.value, 10))}
                    className="w-full text-xs font-bold py-2 px-3 rounded-xl border border-slate-200 bg-white cursor-pointer"
                  >
                    {friends.map((f, i) => (
                      <option key={`a-${f.name}`} value={i}>
                        {f.name} ({f.reviewsCount} avis)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selector B */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Lecteur 2 :</label>
                  <select
                    value={friendBIndex}
                    onChange={(e) => setFriendBIndex(parseInt(e.target.value, 10))}
                    className="w-full text-xs font-bold py-2 px-3 rounded-xl border border-slate-200 bg-white cursor-pointer"
                  >
                    {friends.map((f, i) => (
                      <option key={`b-${f.name}`} value={i}>
                        {f.name} ({f.reviewsCount} avis)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Comparison Result Card */}
              {comparison && friendA && friendB && (
                <div className="p-5 rounded-2xl bg-slate-900 text-white shadow-xl space-y-4">
                  {/* Compatibility Score */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <div className="text-xs text-slate-400 font-medium">Affinité Littéraire</div>
                      <div className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
                        <Sparkles className="w-5 h-5 text-amber-400" />
                        <span>{comparison.compatibilityScore}% de compatibilité</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {comparison.sharedBooks.length} livre{comparison.sharedBooks.length > 1 ? 's' : ''} en commun
                      </span>
                    </div>
                  </div>

                  {/* Readers Summary */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                      <div className="font-bold text-amber-400">{friendA.name}</div>
                      <div className="text-slate-300 mt-1">Moyenne donnée : <strong>{friendA.averageGivenRating}/10</strong></div>
                      <div className="text-slate-400 mt-0.5">Genre favori : {friendA.favoriteGenre}</div>
                    </div>
                    <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                      <div className="font-bold text-indigo-400">{friendB.name}</div>
                      <div className="text-slate-300 mt-1">Moyenne donnée : <strong>{friendB.averageGivenRating}/10</strong></div>
                      <div className="text-slate-400 mt-0.5">Genre favori : {friendB.favoriteGenre}</div>
                    </div>
                  </div>

                  {/* Shared Books Comparison */}
                  <div>
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Notes sur les livres communs :
                    </h5>
                    {comparison.sharedBooks.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        Ces deux lecteurs n'ont pas encore noté le même livre. Les notes sur les genres similaires sont comparées.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {comparison.sharedBooks.map((sb) => (
                          <div
                            key={sb.title}
                            className="bg-slate-800/90 p-2.5 rounded-xl flex items-center justify-between text-xs border border-slate-700"
                          >
                            <div className="font-semibold text-white truncate max-w-[200px]">
                              {sb.title}
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-amber-400 font-bold">{friendA.name}: {sb.ratingA}/10</span>
                              <span className="text-indigo-400 font-bold">{friendB.name}: {sb.ratingB}/10</span>
                              <span className="text-[11px] text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded">
                                Écart: {sb.diff}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-slate-500 text-xs">
              Déposez au moins 2 avis avec des noms différents pour débloquer la comparaison d'affinités entre amis.
            </div>
          )}

          {/* Club Members List */}
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Membres du Club de Lecture ({friends.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {friends.map((f) => (
                <div
                  key={f.name}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs"
                      style={{ backgroundColor: f.avatarColor }}
                    >
                      {f.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-xs truncate">{f.name}</div>
                      <div className="text-[11px] text-slate-500">{f.reviewsCount} livre{f.reviewsCount > 1 ? 's' : ''} noté{f.reviewsCount > 1 ? 's' : ''}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-amber-600">⭐ {f.averageGivenRating}/10</div>
                    <div className="text-[10px] text-slate-400">{f.favoriteGenre}</div>
                  </div>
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
