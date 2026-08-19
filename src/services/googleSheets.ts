import { BookAggregate, BookReview, GoogleSheetConfig } from '../types';

export interface CreateSpreadsheetResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
}

export const createBookRankingsSpreadsheet = async (
  accessToken: string,
  spreadsheetTitle: string = 'Classement & Calcul des Scores de Livres'
): Promise<CreateSpreadsheetResult> => {
  const payload = {
    properties: {
      title: spreadsheetTitle,
    },
    sheets: [
      {
        properties: {
          title: 'Notes & Avis',
          gridProperties: { rowCount: 200, columnCount: 15, frozenRowCount: 1 },
        },
      },
      {
        properties: {
          title: 'Classements Mensuels',
          gridProperties: { rowCount: 100, columnCount: 14, frozenRowCount: 1 },
        },
      },
      {
        properties: {
          title: 'Statistiques & Genres',
          gridProperties: { rowCount: 50, columnCount: 8, frozenRowCount: 1 },
        },
      },
    ],
  };

  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors de la création de la feuille Google Sheets (${res.status})`);
  }

  const data = await res.json();
  const spreadsheetId = data.spreadsheetId;
  const spreadsheetUrl = data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  return {
    spreadsheetId,
    spreadsheetUrl,
    title: spreadsheetTitle,
  };
};

export const syncDataToGoogleSheet = async (
  accessToken: string,
  spreadsheetId: string,
  reviews: BookReview[],
  rankedBooks: BookAggregate[]
): Promise<void> => {
  // 1. Prepare "Notes & Avis" rows
  const reviewsHeaders = [
    'Date de Soumission',
    'Mois de Lecture',
    'Lecteur',
    'Email',
    'Titre du Livre',
    'Auteur',
    'Genre',
    'Note Globale (/10)',
    'Intrigue (/10)',
    'Style (/10)',
    'Émotion (/10)',
    'Recommandé ?',
    'Critique & Avis',
    'Citation Préférée',
  ];

  const reviewsRows = reviews.map((r) => [
    r.timestamp ? new Date(r.timestamp).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR'),
    r.monthYear,
    r.reviewerName,
    r.reviewerEmail || '',
    r.bookTitle,
    r.author,
    r.genre,
    r.rating,
    r.plotRating ?? '',
    r.writingRating ?? '',
    r.emotionRating ?? '',
    r.recommend ? 'Oui' : 'Non',
    r.reviewComment || '',
    r.favoriteQuote || '',
  ]);

  // 2. Prepare "Classements Mensuels" rows
  const rankingsHeaders = [
    'Rang',
    'Mois',
    'Titre du Livre',
    'Auteur',
    'Genre',
    'Nombre d\'Avis',
    'Note Moyenne (/10)',
    'Moy. Intrigue',
    'Moy. Style',
    'Moy. Émotion',
    '% Recommandation',
    'Score Calculé (/10)',
    'Livre du Mois',
  ];

  const rankingsRows = rankedBooks.map((b) => [
    b.rank ?? 1,
    b.monthYear,
    b.bookTitle,
    b.author,
    b.genre,
    b.reviewCount,
    b.averageRating,
    b.averagePlotRating ?? '',
    b.averageWritingRating ?? '',
    b.averageEmotionRating ?? '',
    `${b.recommendationRate}%`,
    b.scoreCalculated,
    b.isMonthlyWinner ? '🏆 MEILLEUR LIVRE' : '',
  ]);

  // Batch update values
  const batchData = [
    {
      range: "'Notes & Avis'!A1:N" + (reviewsRows.length + 1),
      values: [reviewsHeaders, ...reviewsRows],
    },
    {
      range: "'Classements Mensuels'!A1:M" + (rankingsRows.length + 1),
      values: [rankingsHeaders, ...rankingsRows],
    },
  ];

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: batchData,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors de la synchronisation vers Google Sheets (${res.status})`);
  }
};
