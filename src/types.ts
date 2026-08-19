export interface BookReview {
  id: string;
  responseId?: string;
  timestamp: string; // ISO date string
  monthYear: string; // e.g. "2026-08" or "Août 2026"
  reviewerName: string;
  reviewerEmail?: string;
  bookTitle: string;
  author: string;
  genre: string;
  rating: number; // 1 to 10
  plotRating?: number; // 1 to 10
  writingRating?: number; // 1 to 10
  emotionRating?: number; // 1 to 10
  recommend: boolean;
  reviewComment: string;
  favoriteQuote?: string;
}

export interface BookAggregate {
  bookTitle: string;
  author: string;
  genre: string;
  monthYear: string;
  reviewCount: number;
  averageRating: number;
  averagePlotRating?: number;
  averageWritingRating?: number;
  averageEmotionRating?: number;
  recommendationRate: number; // percentage (0 - 100)
  scoreCalculated: number; // Bayesian weighted or weighted average score (out of 10)
  reviews: BookReview[];
  rank?: number;
  isMonthlyWinner?: boolean;
}

export interface MonthlyRanking {
  monthYear: string; // e.g. "2026-08"
  displayMonth: string; // e.g. "Août 2026"
  totalReviews: number;
  totalBooks: number;
  bestBook: BookAggregate | null;
  rankedBooks: BookAggregate[];
}

export interface GoogleFormConfig {
  formId: string;
  formUrl: string;
  responderUri: string;
  title: string;
  lastSyncedAt: string | null;
  questionIds?: {
    bookTitle?: string;
    author?: string;
    genre?: string;
    rating?: string;
    plotRating?: string;
    writingRating?: string;
    emotionRating?: string;
    reviewerName?: string;
    monthYear?: string;
    recommend?: string;
    comment?: string;
    quote?: string;
  };
}

export interface GoogleSheetConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  lastSyncedAt: string | null;
}

export interface FriendProfile {
  name: string;
  email?: string;
  avatarColor: string;
  reviewsCount: number;
  averageGivenRating: number;
  favoriteGenre: string;
  topBook: string;
  reviews: BookReview[];
}

export interface EmailNotificationPayload {
  recipients: string[];
  subject: string;
  monthName: string;
  winnerBookTitle: string;
  winnerAuthor: string;
  winnerScore: number;
  topBooks: {
    rank: number;
    title: string;
    author: string;
    score: number;
    reviewCount: number;
    genre: string;
  }[];
  customNote?: string;
}
