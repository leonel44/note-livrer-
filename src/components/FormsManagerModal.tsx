import React, { useState } from 'react';
import {
  FileText,
  ExternalLink,
  PlusCircle,
  RefreshCw,
  Copy,
  Check,
  X,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Share2,
} from 'lucide-react';
import { GoogleFormConfig } from '../types';

interface FormsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  formConfig: GoogleFormConfig | null;
  onCreateForm: () => void;
  onSyncResponses: () => void;
  onLinkExistingForm: (formId: string) => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  onSignIn: () => void;
}

export const FormsManagerModal: React.FC<FormsManagerModalProps> = ({
  isOpen,
  onClose,
  formConfig,
  onCreateForm,
  onSyncResponses,
  onLinkExistingForm,
  isLoading,
  isAuthenticated,
  onSignIn,
}) => {
  const [manualFormId, setManualFormId] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div
      id="forms-manager-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Intégration Google Forms</h3>
              <p className="text-xs text-slate-500">Collecte automatisée des avis et notes de livres</p>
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
                Connectez-vous avec votre compte Google pour créer ou synchroniser vos Google Formulaires directement depuis l'application.
              </p>
              <button
                onClick={onSignIn}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                Se connecter avec Google
              </button>
            </div>
          ) : formConfig ? (
            /* Connected Form Status */
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" />
                    <span>Formulaire Connecté et Actif</span>
                  </div>
                  {formConfig.lastSyncedAt && (
                    <span className="text-[11px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md font-medium">
                      Sync : {new Date(formConfig.lastSyncedAt).toLocaleTimeString('fr-FR')}
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <div className="text-base font-extrabold text-slate-900">{formConfig.title}</div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5 truncate">
                    ID : {formConfig.formId}
                  </div>
                </div>

                {/* Shareable Link Box */}
                <div className="mt-4 pt-3 border-t border-purple-200/60">
                  <label className="text-xs font-semibold text-purple-900 block mb-1.5 flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5" />
                    Lien direct à partager à vos amis pour noter des livres :
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={formConfig.responderUri}
                      className="w-full text-xs font-mono bg-white border border-purple-300 rounded-xl px-3 py-2 text-slate-700 select-all"
                    />
                    <button
                      onClick={() => handleCopyLink(formConfig.responderUri)}
                      className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shrink-0 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Copié !' : 'Copier'}</span>
                    </button>
                  </div>
                </div>

                {/* Direct Action Links */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={formConfig.responderUri}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-purple-300 hover:bg-purple-100 text-purple-900 text-xs font-semibold transition-colors"
                  >
                    <span>Remplir le Formulaire</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={formConfig.formUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    <span>Modifier les questions</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Sync Responses Action */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-slate-900">Synchroniser les réponses</div>
                  <div className="text-xs text-slate-500">
                    Récupère les nouvelles notes envoyées par vos amis sur le Google Form
                  </div>
                </div>
                <button
                  onClick={onSyncResponses}
                  disabled={isLoading}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Synchroniser</span>
                </button>
              </div>
            </div>
          ) : (
            /* No form yet -> Create or Link */
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border border-purple-200 text-center">
                <FileText className="w-10 h-10 text-purple-600 mx-auto mb-2" />
                <h4 className="text-base font-extrabold text-slate-900 mb-1">
                  Créer un Google Formulaire de Notation
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto mb-5 leading-relaxed">
                  Générez en 1 clic un Google Form complet avec toutes les questions : Titre, Auteur, Note /10, Intrigue, Style, Émotion, Mois, Avis et Recommandation.
                </p>
                <button
                  id="btn-create-google-form"
                  onClick={onCreateForm}
                  disabled={isLoading}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-purple-600/20 inline-flex items-center gap-2 cursor-pointer transition-all hover:scale-102"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{isLoading ? 'Création en cours...' : 'Créer automatiquement le Formulaire'}</span>
                </button>
              </div>

              {/* Or link existing */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Ou relier un Google Form existant
                </h5>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={manualFormId}
                    onChange={(e) => setManualFormId(e.target.value)}
                    placeholder="Coller l'ID du formulaire (ex: 1FAIpQLSc...)"
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700"
                  />
                  <button
                    onClick={() => manualFormId && onLinkExistingForm(manualFormId)}
                    disabled={!manualFormId || isLoading}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    Lier
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Form Questions Guide */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2">
              <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
              Structure des questions du Google Formulaire :
            </h5>
            <ul className="text-xs text-slate-600 space-y-1 pl-4 list-disc">
              <li><strong>Nom du lecteur</strong> (pour le profil & la comparaison)</li>
              <li><strong>Titre du livre</strong> et <strong>Auteur</strong></li>
              <li><strong>Genre littéraire</strong> (Roman, SF/Fantasy, Thriller, BD, etc.)</li>
              <li><strong>Note globale</strong> (Échelle de 1 à 10)</li>
              <li><strong>Critères détaillés</strong> (Intrigue, Style/Plume, Émotions)</li>
              <li><strong>Mois de lecture</strong> (ex: Août 2026)</li>
              <li><strong>Critique et Citation préférée</strong></li>
            </ul>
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
