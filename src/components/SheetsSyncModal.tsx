import React, { useState } from 'react';
import {
  FileSpreadsheet,
  ExternalLink,
  PlusCircle,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle,
  Calculator,
  Table,
} from 'lucide-react';
import { GoogleSheetConfig } from '../types';

interface SheetsSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  sheetConfig: GoogleSheetConfig | null;
  onCreateSheet: () => void;
  onSyncData: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  onSignIn: () => void;
}

export const SheetsSyncModal: React.FC<SheetsSyncModalProps> = ({
  isOpen,
  onClose,
  sheetConfig,
  onCreateSheet,
  onSyncData,
  isLoading,
  isAuthenticated,
  onSignIn,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="sheets-sync-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Intégration Google Sheets</h3>
              <p className="text-xs text-slate-500">Calcul automatique des scores et classements</p>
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
                Connectez-vous avec votre compte Google pour créer ou synchroniser vos feuilles Google Sheets.
              </p>
              <button
                onClick={onSignIn}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                Se connecter avec Google
              </button>
            </div>
          ) : sheetConfig ? (
            /* Connected Sheet */
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Feuille Google Sheets Connectée</span>
                  </div>
                  {sheetConfig.lastSyncedAt && (
                    <span className="text-[11px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md font-medium">
                      Sync : {new Date(sheetConfig.lastSyncedAt).toLocaleTimeString('fr-FR')}
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <div className="text-base font-extrabold text-slate-900">{sheetConfig.title}</div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5 truncate">
                    ID : {sheetConfig.spreadsheetId}
                  </div>
                </div>

                {/* Direct Action Link */}
                <div className="mt-4">
                  <a
                    href={sheetConfig.spreadsheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <span>Ouvrir dans Google Sheets</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Sync Action */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-slate-900">Synchroniser les calculs</div>
                  <div className="text-xs text-slate-500">
                    Envoie toutes les notes et réécrit les classements calculés dans Google Sheets
                  </div>
                </div>
                <button
                  id="btn-sync-sheet-action"
                  onClick={onSyncData}
                  disabled={isLoading}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Synchroniser</span>
                </button>
              </div>
            </div>
          ) : (
            /* No sheet yet -> Create */
            <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-200 text-center">
              <FileSpreadsheet className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <h4 className="text-base font-extrabold text-slate-900 mb-1">
                Créer la Feuille de Calcul Google Sheets
              </h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto mb-5 leading-relaxed">
                Initialise automatiquement un fichier Google Sheets dans votre Drive avec les onglets : <strong>« Notes & Avis »</strong> et <strong>« Classements Mensuels »</strong> pour calculer automatiquement les scores.
              </p>
              <button
                id="btn-create-google-sheet"
                onClick={onCreateSheet}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 inline-flex items-center gap-2 cursor-pointer transition-all hover:scale-102"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{isLoading ? 'Création en cours...' : 'Créer automatiquement la feuille Google Sheets'}</span>
              </button>
            </div>
          )}

          {/* Formula calculation details */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2">
              <Calculator className="w-3.5 h-3.5 text-emerald-600" />
              Comment Google Sheets calcule le score du meilleur livre :
            </h5>
            <div className="text-xs text-slate-600 space-y-2">
              <p>
                Le classement utilise un <strong>score pondéré équitable</strong> qui combine :
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>La note moyenne brute attribuée par les lecteurs</li>
                <li>Le volume de votants (pour éviter qu'un livre à 1 seul vote 10/10 batte un livre à 15 votes 9.8/10)</li>
                <li>Les sous-critères (Intrigue, Style d'écriture, Émotions)</li>
                <li>Le pourcentage de recommandation aux amis</li>
              </ul>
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
