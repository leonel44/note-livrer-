/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  FileSpreadsheet,
  FileText,
  Mail,
  Users,
  Trophy,
  BarChart3,
  RefreshCw,
  Sparkles,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Filter,
  Calendar,
  Share2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import {
  BookAggregate,
  BookReview,
  EmailNotificationPayload,
  GoogleFormConfig,
  GoogleSheetConfig,
  MonthlyRanking,
} from './types';
import {
  initAuth,
  googleSignIn,
  logout,
  getAccessToken,
} from './services/firebaseAuth';
import { INITIAL_SAMPLE_REVIEWS } from './services/sampleData';
import {
  computeMonthlyRankings,
  extractFriendProfiles,
} from './services/rankingEngine';
import {
  createBookRatingForm,
  fetchFormResponses,
} from './services/googleForms';
import {
  createBookRankingsSpreadsheet,
  syncDataToGoogleSheet,
} from './services/googleSheets';
import { sendMonthlyRankingEmail } from './services/gmailService';

import { Navbar } from './components/Navbar';
import { MonthlyPodium } from './components/MonthlyPodium';
import { BooksRankingTable } from './components/BooksRankingTable';
import { ReadingTrendsCharts } from './components/ReadingTrendsCharts';
import { FormsManagerModal } from './components/FormsManagerModal';
import { SheetsSyncModal } from './components/SheetsSyncModal';
import { FriendsComparisonModal } from './components/FriendsComparisonModal';
import { EmailNotificationModal } from './components/EmailNotificationModal';
import { BookDetailModal } from './components/BookDetailModal';
import { AddReviewQuickModal } from './components/AddReviewQuickModal';
import { ConfirmationDialog } from './components/ConfirmationDialog';

export default function App() {
  // Authentication state
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);

  // Reviews and data state
  const [reviews, setReviews] = useState<BookReview[]>(() => {
    const saved = localStorage.getItem('palmares_book_reviews');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cached reviews:', e);
      }
    }
    return INITIAL_SAMPLE_REVIEWS;
  });

  // Workspace configuration
  const [formConfig, setFormConfig] = useState<GoogleFormConfig | null>(() => {
    const saved = localStorage.getItem('palmares_form_config');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return null;
  });

  const [sheetConfig, setSheetConfig] = useState<GoogleSheetConfig | null>(() => {
    const saved = localStorage.getItem('palmares_sheet_config');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return null;
  });

  // UI States
  const [activeTab, setActiveTab] = useState<'rankings' | 'trends' | 'reviews'>('rankings');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08');
  const [selectedBook, setSelectedBook] = useState<BookAggregate | null>(null);

  // Modals
  const [isFormsModalOpen, setIsFormsModalOpen] = useState(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const [isFriendsModalOpen, setIsFriendsModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isAddReviewModalOpen, setIsAddReviewModalOpen] = useState(false);

  // Loading & Sync status
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Confirmation dialog for workspace actions
  const [confirmationState, setConfirmationState] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    onConfirm: () => void;
    variant?: 'danger' | 'primary' | 'warning';
  }>({
    isOpen: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  // Persist reviews in localStorage
  useEffect(() => {
    localStorage.setItem('palmares_book_reviews', JSON.stringify(reviews));
  }, [reviews]);

  // Persist config in localStorage
  useEffect(() => {
    if (formConfig) {
      localStorage.setItem('palmares_form_config', JSON.stringify(formConfig));
    }
  }, [formConfig]);

  useEffect(() => {
    if (sheetConfig) {
      localStorage.setItem('palmares_sheet_config', JSON.stringify(sheetConfig));
    }
  }, [sheetConfig]);

  // Initialize Auth
  useEffect(() => {
    const unsubscribe = initAuth(
      (authenticatedUser) => {
        setUser(authenticatedUser);
        setIsLoadingAuth(false);
      },
      () => {
        setUser(null);
        setIsLoadingAuth(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSignIn = async () => {
    try {
      setIsLoadingAuth(true);
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        showToast(`Connecté avec succès en tant que ${res.user.displayName || res.user.email}`);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      showToast(err.message || 'Échec de la connexion Google', 'error');
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setUser(null);
      showToast('Vous avez été déconnecté avec succès', 'info');
    } catch (err: any) {
      console.error('Logout error:', err);
    }
  };

  // Compute all rankings and monthly stats
  const monthlyRankings = useMemo(() => {
    return computeMonthlyRankings(reviews);
  }, [reviews]);

  // Available months list for selector
  const availableMonths = useMemo(() => {
    return monthlyRankings.map((m) => ({
      key: m.monthYear,
      label: m.displayMonth,
    }));
  }, [monthlyRankings]);

  // Ensure valid selected month
  useEffect(() => {
    if (monthlyRankings.length > 0 && !monthlyRankings.some((m) => m.monthYear === selectedMonth)) {
      setSelectedMonth(monthlyRankings[0].monthYear);
    }
  }, [monthlyRankings, selectedMonth]);

  // Current ranking for selected month
  const currentMonthlyRanking = useMemo(() => {
    return monthlyRankings.find((m) => m.monthYear === selectedMonth) || monthlyRankings[0] || null;
  }, [monthlyRankings, selectedMonth]);

  // Friends Profiles for comparison
  const friendProfiles = useMemo(() => {
    return extractFriendProfiles(reviews);
  }, [reviews]);

  // WORKSPACE ACTION 1: Create Google Form
  const promptCreateGoogleForm = () => {
    setConfirmationState({
      isOpen: true,
      title: 'Créer un formulaire Google Forms ?',
      description:
        'Cette action va créer un nouveau formulaire intitulé « Club de Lecture - Notation & Classement de Livres » sur votre compte Google Drive avec 13 questions prêtes à l\'emploi pour noter vos livres.',
      confirmLabel: 'Créer le Formulaire',
      onConfirm: async () => {
        setConfirmationState((prev) => ({ ...prev, isOpen: false }));
        try {
          setIsSyncing(true);
          const token = await getAccessToken();
          if (!token) throw new Error('Veuillez vous reconnecter à Google pour continuer.');

          const result = await createBookRatingForm(token);
          const newConfig: GoogleFormConfig = {
            formId: result.formId,
            formUrl: result.formUrl,
            responderUri: result.responderUri,
            title: result.title,
            lastSyncedAt: new Date().toISOString(),
          };

          setFormConfig(newConfig);
          showToast('Google Form créé avec succès ! Vos amis peuvent désormais noter leurs livres.');
          confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
        } catch (err: any) {
          console.error('Error creating form:', err);
          showToast(err.message || 'Erreur lors de la création du Google Formulaire', 'error');
        } finally {
          setIsSyncing(false);
        }
      },
    });
  };

  // WORKSPACE ACTION 2: Sync Google Form Responses
  const handleSyncFormResponses = async () => {
    if (!formConfig) return;
    try {
      setIsSyncing(true);
      const token = await getAccessToken();
      if (!token) throw new Error('Veuillez vous reconnecter à Google pour synchroniser.');

      const newReviews = await fetchFormResponses(token, formConfig.formId);
      if (newReviews.length === 0) {
        showToast('Aucune nouvelle réponse trouvée sur le Google Formulaire.', 'info');
      } else {
        // Merge without duplicates based on ID/responseId
        const existingIds = new Set(reviews.map((r) => r.id));
        const merged = [...reviews];
        let addedCount = 0;

        newReviews.forEach((nr) => {
          if (!existingIds.has(nr.id)) {
            merged.unshift(nr);
            addedCount++;
          }
        });

        setReviews(merged);
        setFormConfig((prev) => (prev ? { ...prev, lastSyncedAt: new Date().toISOString() } : null));
        showToast(
          addedCount > 0
            ? `${addedCount} nouveau(x) avis synchronisé(s) depuis Google Forms !`
            : 'Toutes les réponses du formulaire sont déjà à jour.'
        );
      }
    } catch (err: any) {
      console.error('Sync error:', err);
      showToast(err.message || 'Erreur lors de la synchronisation des réponses', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // Link existing form manually
  const handleLinkExistingForm = (formId: string) => {
    const config: GoogleFormConfig = {
      formId,
      formUrl: `https://docs.google.com/forms/d/${formId}/edit`,
      responderUri: `https://docs.google.com/forms/d/e/${formId}/viewform`,
      title: 'Google Formulaire Relié',
      lastSyncedAt: new Date().toISOString(),
    };
    setFormConfig(config);
    showToast('Formulaire relié avec succès !');
  };

  // WORKSPACE ACTION 3: Create Google Sheet
  const promptCreateGoogleSheet = () => {
    setConfirmationState({
      isOpen: true,
      title: 'Créer la feuille Google Sheets ?',
      description:
        'Cette action va créer une feuille de calcul Google Sheets dans votre Google Drive pour stocker les notes et calculer automatiquement les scores du classement mensuel.',
      confirmLabel: 'Créer la feuille Google Sheets',
      onConfirm: async () => {
        setConfirmationState((prev) => ({ ...prev, isOpen: false }));
        try {
          setIsSyncing(true);
          const token = await getAccessToken();
          if (!token) throw new Error('Veuillez vous reconnecter à Google pour continuer.');

          const result = await createBookRankingsSpreadsheet(token);
          const newConfig: GoogleSheetConfig = {
            spreadsheetId: result.spreadsheetId,
            spreadsheetUrl: result.spreadsheetUrl,
            title: result.title,
            lastSyncedAt: new Date().toISOString(),
          };

          setSheetConfig(newConfig);

          // Populate immediately with current data
          const allRanked = monthlyRankings.flatMap((m) => m.rankedBooks);
          await syncDataToGoogleSheet(token, result.spreadsheetId, reviews, allRanked);

          showToast('Feuille Google Sheets créée et synchronisée avec succès !');
          confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
        } catch (err: any) {
          console.error('Error creating sheet:', err);
          showToast(err.message || 'Erreur lors de la création de la feuille Google Sheets', 'error');
        } finally {
          setIsSyncing(false);
        }
      },
    });
  };

  // WORKSPACE ACTION 4: Sync to Google Sheet
  const promptSyncToGoogleSheet = () => {
    if (!sheetConfig) return;
    setConfirmationState({
      isOpen: true,
      title: 'Synchroniser vers Google Sheets ?',
      description:
        'Cette action va mettre à jour les données dans votre feuille Google Sheets « ' +
        sheetConfig.title +
        ' » avec l\'ensemble des notes et recalculer les classements.',
      confirmLabel: 'Mettre à jour Google Sheets',
      onConfirm: async () => {
        setConfirmationState((prev) => ({ ...prev, isOpen: false }));
        try {
          setIsSyncing(true);
          const token = await getAccessToken();
          if (!token) throw new Error('Veuillez vous reconnecter à Google pour synchroniser.');

          const allRanked = monthlyRankings.flatMap((m) => m.rankedBooks);
          await syncDataToGoogleSheet(token, sheetConfig.spreadsheetId, reviews, allRanked);

          setSheetConfig((prev) => (prev ? { ...prev, lastSyncedAt: new Date().toISOString() } : null));
          showToast('Google Sheets mis à jour avec les derniers scores calculés !');
        } catch (err: any) {
          console.error('Sync sheet error:', err);
          showToast(err.message || 'Erreur lors de la synchronisation vers Google Sheets', 'error');
        } finally {
          setIsSyncing(false);
        }
      },
    });
  };

  // WORKSPACE ACTION 5: Send Email Notification via Gmail
  const handleSendEmailNotification = async (payload: EmailNotificationPayload) => {
    setConfirmationState({
      isOpen: true,
      title: 'Confirmer l\'envoi de l\'e-mail par Gmail ?',
      description: `Vous êtes sur le point d'envoyer le récapitulatif officiel du classement de ${payload.monthName} à ${payload.recipients.length} destinataire(s) (${payload.recipients.join(', ')}) depuis votre adresse ${user?.email || 'Gmail'}.`,
      confirmLabel: 'Envoyer l\'e-mail maintenant',
      onConfirm: async () => {
        setConfirmationState((prev) => ({ ...prev, isOpen: false }));
        try {
          setIsSyncing(true);
          const token = await getAccessToken();
          if (!token) throw new Error('Veuillez vous reconnecter à Google pour envoyer des e-mails.');

          const sender = user?.email || 'me';
          await sendMonthlyRankingEmail(
            token,
            sender,
            payload,
            formConfig?.responderUri,
            sheetConfig?.spreadsheetUrl
          );

          setIsEmailModalOpen(false);
          showToast(`E-mail de classement envoyé avec succès à ${payload.recipients.length} destinataire(s) !`);
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.7 } });
        } catch (err: any) {
          console.error('Error sending email:', err);
          showToast(err.message || 'Erreur lors de l\'envoi de l\'e-mail via Gmail', 'error');
        } finally {
          setIsSyncing(false);
        }
      },
    });
  };

  // Quick sync all workspace assets
  const handleSyncAll = async () => {
    if (!user) {
      handleSignIn();
      return;
    }
    try {
      setIsSyncing(true);
      const token = await getAccessToken();
      if (!token) throw new Error('Veuillez vous reconnecter à Google.');

      if (formConfig) {
        const newReviews = await fetchFormResponses(token, formConfig.formId);
        if (newReviews.length > 0) {
          const existingIds = new Set(reviews.map((r) => r.id));
          const merged = [...reviews];
          newReviews.forEach((nr) => {
            if (!existingIds.has(nr.id)) merged.unshift(nr);
          });
          setReviews(merged);
        }
        setFormConfig((prev) => (prev ? { ...prev, lastSyncedAt: new Date().toISOString() } : null));
      }

      if (sheetConfig) {
        const allRanked = monthlyRankings.flatMap((m) => m.rankedBooks);
        await syncDataToGoogleSheet(token, sheetConfig.spreadsheetId, reviews, allRanked);
        setSheetConfig((prev) => (prev ? { ...prev, lastSyncedAt: new Date().toISOString() } : null));
      }

      showToast('Synchronisation complète Google Forms & Google Sheets réussie !');
    } catch (err: any) {
      console.error('Sync all error:', err);
      showToast(err.message || 'Erreur lors de la synchronisation', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // Add review from Quick Modal
  const handleAddReview = (newReview: BookReview) => {
    setReviews([newReview, ...reviews]);
    showToast(`Note enregistrée pour « ${newReview.bookTitle} » !`);
    confetti({ particleCount: 50, spread: 50, origin: { y: 0.8 } });
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans selection:bg-amber-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          id="app-toast-notification"
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300 max-w-md ${
            toastMessage.type === 'error'
              ? 'bg-red-900 text-white border-red-800'
              : toastMessage.type === 'info'
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-emerald-900 text-white border-emerald-800'
          }`}
        >
          {toastMessage.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          ) : toastMessage.type === 'info' ? (
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-medium leading-snug">{toastMessage.text}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        user={user}
        isLoadingAuth={isLoadingAuth}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        formConfig={formConfig}
        sheetConfig={sheetConfig}
        onOpenFormsModal={() => setIsFormsModalOpen(true)}
        onOpenSheetsModal={() => setIsSheetsModalOpen(true)}
        onOpenFriendsModal={() => setIsFriendsModalOpen(true)}
        onOpenEmailModal={() => setIsEmailModalOpen(true)}
        onOpenAddReviewModal={() => setIsAddReviewModalOpen(true)}
        onSyncAll={handleSyncAll}
        isSyncing={isSyncing}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Workspace Quick Status Banner */}
      <div className="bg-white border-b border-slate-200 py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-slate-600">
            {/* Forms status */}
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-800">Google Forms :</span>
              {formConfig ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Connecté
                </span>
              ) : (
                <button
                  onClick={() => setIsFormsModalOpen(true)}
                  className="text-purple-700 hover:underline font-semibold cursor-pointer"
                >
                  + Créer le Formulaire
                </button>
              )}
            </div>

            {/* Sheets status */}
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-800">Google Sheets :</span>
              {sheetConfig ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Calculs Actifs
                </span>
              ) : (
                <button
                  onClick={() => setIsSheetsModalOpen(true)}
                  className="text-emerald-700 hover:underline font-semibold cursor-pointer"
                >
                  + Lier Google Sheets
                </button>
              )}
            </div>

            {/* Total reviews */}
            <div className="hidden md:flex items-center gap-1.5 text-slate-500">
              <span>•</span>
              <span><strong>{reviews.length}</strong> avis au total</span>
            </div>
          </div>

          {/* Share with friends trigger */}
          <button
            onClick={() => setIsFriendsModalOpen(true)}
            className="inline-flex items-center gap-1.5 font-bold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-3 py-1 rounded-lg border border-purple-200 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Partager avec mes amis & Comparer</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Tab 1: Rankings & Podium */}
        {activeTab === 'rankings' && (
          <div>
            {/* Grand Podium & Best Book Spotlight */}
            <MonthlyPodium
              currentMonthlyRanking={currentMonthlyRanking}
              selectedMonth={selectedMonth}
              availableMonths={availableMonths}
              onSelectMonth={setSelectedMonth}
              onSelectBook={setSelectedBook}
            />

            {/* Full Ranking Table */}
            {currentMonthlyRanking && (
              <BooksRankingTable
                books={currentMonthlyRanking.rankedBooks}
                onSelectBook={setSelectedBook}
                selectedMonthName={currentMonthlyRanking.displayMonth}
              />
            )}
          </div>
        )}

        {/* Tab 2: Trends & Visual Charts */}
        {activeTab === 'trends' && (
          <ReadingTrendsCharts
            rankings={monthlyRankings}
            allReviews={reviews}
          />
        )}

        {/* Tab 3: All Reviews Stream */}
        {activeTab === 'reviews' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  Tous les Avis & Critiques ({reviews.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Historique complet des notes envoyées par les membres du club
                </p>
              </div>
              <button
                onClick={() => setIsAddReviewModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <PlusCircle className="w-4 h-4 text-amber-400" />
                <span>Déposer un nouvel avis</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                        {rev.genre}
                      </span>
                      <h4 className="font-extrabold text-slate-900 text-base mt-1">
                        {rev.bookTitle}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">par {rev.author}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-900 font-black text-sm border border-amber-200">
                        ⭐ {rev.rating}/10
                      </span>
                      <div className="text-[10px] text-slate-400 mt-1 font-mono">{rev.monthYear}</div>
                    </div>
                  </div>

                  {rev.reviewComment && (
                    <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                      « {rev.reviewComment} »
                    </p>
                  )}

                  {rev.favoriteQuote && (
                    <div className="text-xs text-slate-500 italic flex items-center gap-1.5">
                      <span className="text-amber-600 font-bold">Citation :</span>
                      <span>"{rev.favoriteQuote}"</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Lecteur : {rev.reviewerName}</span>
                    {rev.recommend && (
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                        Recommandé
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-500" />
            <span className="font-bold text-slate-800">Classement & Notation de Livres</span>
            <span>— Google Forms & Sheets Engine</span>
          </div>
          <div>
            Calcul automatique du meilleur livre de chaque mois • Notifications Gmail • Comparaison d'amis
          </div>
        </div>
      </footer>

      {/* Modals */}
      <FormsManagerModal
        isOpen={isFormsModalOpen}
        onClose={() => setIsFormsModalOpen(false)}
        formConfig={formConfig}
        onCreateForm={promptCreateGoogleForm}
        onSyncResponses={handleSyncFormResponses}
        onLinkExistingForm={handleLinkExistingForm}
        isLoading={isSyncing}
        isAuthenticated={!!user}
        onSignIn={handleSignIn}
      />

      <SheetsSyncModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
        sheetConfig={sheetConfig}
        onCreateSheet={promptCreateGoogleSheet}
        onSyncData={promptSyncToGoogleSheet}
        isLoading={isSyncing}
        isAuthenticated={!!user}
        onSignIn={handleSignIn}
      />

      <FriendsComparisonModal
        isOpen={isFriendsModalOpen}
        onClose={() => setIsFriendsModalOpen(false)}
        friends={friendProfiles}
        shareUrl={formConfig?.responderUri || window.location.href}
      />

      <EmailNotificationModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        monthlyRankings={monthlyRankings}
        currentRanking={currentMonthlyRanking}
        userEmail={user?.email || undefined}
        formUrl={formConfig?.responderUri}
        sheetUrl={sheetConfig?.spreadsheetUrl}
        onSendEmail={handleSendEmailNotification}
        isLoading={isSyncing}
        isAuthenticated={!!user}
        onSignIn={handleSignIn}
      />

      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
      />

      <AddReviewQuickModal
        isOpen={isAddReviewModalOpen}
        onClose={() => setIsAddReviewModalOpen(false)}
        onAddReview={handleAddReview}
        userDisplayName={user?.displayName || undefined}
        userEmail={user?.email || undefined}
      />

      {/* Confirmation Safeguard Dialog for Google Workspace Operations */}
      <ConfirmationDialog
        isOpen={confirmationState.isOpen}
        title={confirmationState.title}
        description={confirmationState.description}
        confirmLabel={confirmationState.confirmLabel}
        variant={confirmationState.variant}
        onConfirm={confirmationState.onConfirm}
        onCancel={() => setConfirmationState((prev) => ({ ...prev, isOpen: false }))}
        isLoading={isSyncing}
      />
    </div>
  );
}
