import React from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  FileSpreadsheet,
  FileText,
  Mail,
  Users,
  LogOut,
  RefreshCw,
  PlusCircle,
  BarChart3,
  ExternalLink,
} from 'lucide-react';
import { GoogleFormConfig, GoogleSheetConfig } from '../types';

interface NavbarProps {
  user: User | null;
  isLoadingAuth: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  formConfig: GoogleFormConfig | null;
  sheetConfig: GoogleSheetConfig | null;
  onOpenFormsModal: () => void;
  onOpenSheetsModal: () => void;
  onOpenFriendsModal: () => void;
  onOpenEmailModal: () => void;
  onOpenAddReviewModal: () => void;
  onSyncAll: () => void;
  isSyncing: boolean;
  activeTab: 'rankings' | 'trends' | 'reviews';
  setActiveTab: (tab: 'rankings' | 'trends' | 'reviews') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  isLoadingAuth,
  onSignIn,
  onSignOut,
  formConfig,
  sheetConfig,
  onOpenFormsModal,
  onOpenSheetsModal,
  onOpenFriendsModal,
  onOpenEmailModal,
  onOpenAddReviewModal,
  onSyncAll,
  isSyncing,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-lg tracking-tight">
                  Palmarès Livres
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                  Google Workspace
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">
                Notation Forms • Calculs Sheets • Classement Mensuel
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden lg:flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/60">
            <button
              id="nav-tab-rankings"
              onClick={() => setActiveTab('rankings')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'rankings'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🏆 Classements & Vainqueurs
            </button>
            <button
              id="nav-tab-trends"
              onClick={() => setActiveTab('trends')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'trends'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-indigo-500" />
              <span>Tendances & Graphiques</span>
            </button>
            <button
              id="nav-tab-reviews"
              onClick={() => setActiveTab('reviews')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'reviews'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              📖 Tous les Avis & Notes
            </button>
          </nav>

          {/* Quick Actions & Workspace Status */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Add Review */}
            <button
              id="btn-quick-add-review"
              onClick={onOpenAddReviewModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Ajouter une note</span>
              <span className="sm:hidden">Noter</span>
            </button>

            {/* Sync Button */}
            <button
              id="btn-sync-all-workspace"
              onClick={onSyncAll}
              disabled={isSyncing}
              title="Synchroniser Google Forms et Google Sheets"
              className={`p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer ${
                isSyncing ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            {/* Friends Comparison */}
            <button
              id="btn-open-friends-modal"
              onClick={onOpenFriendsModal}
              title="Comparer avec mes amis"
              className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4 text-purple-600" />
              <span className="hidden md:inline">Amis & Partage</span>
            </button>

            {/* Email Notification */}
            <button
              id="btn-open-email-modal"
              onClick={onOpenEmailModal}
              title="Envoyer le récapitulatif mensuel par email"
              className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4 text-rose-600" />
              <span className="hidden md:inline">Notification E-mail</span>
            </button>

            {/* Google Forms Menu */}
            <button
              id="btn-open-forms-modal"
              onClick={onOpenFormsModal}
              className={`p-2 rounded-xl border transition-colors cursor-pointer relative ${
                formConfig
                  ? 'border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-100'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="Gérer Google Forms"
            >
              <FileText className="w-4 h-4" />
              {formConfig && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-purple-600 rounded-full border-2 border-white"></span>
              )}
            </button>

            {/* Google Sheets Menu */}
            <button
              id="btn-open-sheets-modal"
              onClick={onOpenSheetsModal}
              className={`p-2 rounded-xl border transition-colors cursor-pointer relative ${
                sheetConfig
                  ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="Gérer Google Sheets"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {sheetConfig && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-600 rounded-full border-2 border-white"></span>
              )}
            </button>

            {/* User Auth or Sign in button */}
            <div className="pl-1 border-l border-slate-200">
              {isLoadingAuth ? (
                <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />
              ) : user ? (
                <div className="flex items-center gap-2">
                  <div
                    title={user.displayName || user.email || 'Compte Google connecté'}
                    className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold ring-2 ring-blue-100 overflow-hidden"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      (user.displayName?.[0] || user.email?.[0] || 'U').toUpperCase()
                    )}
                  </div>
                  <button
                    id="btn-logout"
                    onClick={onSignOut}
                    title="Déconnexion"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  id="btn-google-signin"
                  onClick={onSignIn}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span className="hidden sm:inline">Se connecter</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-slate-100 gap-1">
          <button
            onClick={() => setActiveTab('rankings')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg text-center ${
              activeTab === 'rankings' ? 'bg-amber-100 text-amber-900' : 'text-slate-600'
            }`}
          >
            🏆 Classements
          </button>
          <button
            onClick={() => setActiveTab('trends')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg text-center ${
              activeTab === 'trends' ? 'bg-indigo-100 text-indigo-900' : 'text-slate-600'
            }`}
          >
            📊 Tendances
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg text-center ${
              activeTab === 'reviews' ? 'bg-slate-200 text-slate-900' : 'text-slate-600'
            }`}
          >
            📖 Tous les Avis
          </button>
        </div>
      </div>
    </header>
  );
};
