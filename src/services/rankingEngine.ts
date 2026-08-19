import { BookAggregate, BookReview, FriendProfile, MonthlyRanking } from '../types';

export const formatMonthYear = (monthYearStr: string): string => {
  if (!monthYearStr) return 'Mois inconnu';
  // If formatted as "YYYY-MM"
  if (/^\d{4}-\d{2}$/.test(monthYearStr)) {
    const [year, month] = monthYearStr.split('-');
    const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const monthName = date.toLocaleDateString('fr-FR', { month: 'long' });
    return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;
  }
  return monthYearStr;
};

export const normalizeMonthKey = (val: string): string => {
  if (!val) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  if (/^\d{4}-\d{2}$/.test(val)) return val;
  // If user entered french text like "Août 2026"
  const monthsMap: Record<string, string> = {
    janvier: '01',
    février: '02',
    fevrier: '02',
    mars: '03',
    avril: '04',
    mai: '05',
    juin: '06',
    juillet: '07',
    août: '08',
    aout: '08',
    septembre: '09',
    octobre: '10',
    novembre: '11',
    décembre: '12',
    decembre: '12',
  };
  const parts = val.toLowerCase().split(/\s+/);
  if (parts.length === 2) {
    const monthNum = monthsMap[parts[0]];
    const year = parts[1];
    if (monthNum && /^\d{4}$/.test(year)) {
      return `${year}-${monthNum}`;
    }
  }
  return val;
};

export const computeMonthlyRankings = (reviews: BookReview[]): MonthlyRanking[] => {
  // Group reviews by monthYear
  const monthGroups: Record<string, BookReview[]> = {};
  reviews.forEach((review) => {
    const monthKey = normalizeMonthKey(review.monthYear);
    if (!monthGroups[monthKey]) {
      monthGroups[monthKey] = [];
    }
    monthGroups[monthKey].push(review);
  });

  const sortedMonthKeys = Object.keys(monthGroups).sort((a, b) => b.localeCompare(a));

  return sortedMonthKeys.map((monthKey) => {
    const monthReviews = monthGroups[monthKey];
    
    // Group by normalized book key (title + author)
    const bookMap: Record<string, BookReview[]> = {};
    monthReviews.forEach((r) => {
      const key = `${r.bookTitle.trim().toLowerCase()}:::${r.author.trim().toLowerCase()}`;
      if (!bookMap[key]) {
        bookMap[key] = [];
      }
      bookMap[key].push(r);
    });

    // Calculate global average rating for Bayesian shrinkage
    const totalRatingSum = monthReviews.reduce((sum, r) => sum + r.rating, 0);
    const globalMean = monthReviews.length > 0 ? totalRatingSum / monthReviews.length : 8.0;
    const mWeight = 1.2; // Bayesian weight threshold

    const bookAggregates: BookAggregate[] = Object.values(bookMap).map((revs) => {
      const first = revs[0];
      const count = revs.length;
      const sumRating = revs.reduce((acc, r) => acc + r.rating, 0);
      const avgRating = sumRating / count;

      const plotRatings = revs.filter((r) => r.plotRating != null).map((r) => r.plotRating!);
      const writingRatings = revs.filter((r) => r.writingRating != null).map((r) => r.writingRating!);
      const emotionRatings = revs.filter((r) => r.emotionRating != null).map((r) => r.emotionRating!);

      const avgPlot = plotRatings.length > 0 ? plotRatings.reduce((a, b) => a + b, 0) / plotRatings.length : undefined;
      const avgWriting = writingRatings.length > 0 ? writingRatings.reduce((a, b) => a + b, 0) / writingRatings.length : undefined;
      const avgEmotion = emotionRatings.length > 0 ? emotionRatings.reduce((a, b) => a + b, 0) / emotionRatings.length : undefined;

      const recommends = revs.filter((r) => r.recommend).length;
      const recRate = Math.round((recommends / count) * 100);

      // Bayesian calculated score
      const bayesianScore = (count / (count + mWeight)) * avgRating + (mWeight / (count + mWeight)) * globalMean;
      // Slight bonus for unanimous high recommendation (up to +0.2)
      const bonus = (recRate / 100) * 0.2;
      const finalScore = Math.min(10, Math.round((bayesianScore + bonus) * 10) / 10);

      return {
        bookTitle: first.bookTitle,
        author: first.author,
        genre: first.genre || 'Littérature',
        monthYear: monthKey,
        reviewCount: count,
        averageRating: Math.round(avgRating * 10) / 10,
        averagePlotRating: avgPlot ? Math.round(avgPlot * 10) / 10 : undefined,
        averageWritingRating: avgWriting ? Math.round(avgWriting * 10) / 10 : undefined,
        averageEmotionRating: avgEmotion ? Math.round(avgEmotion * 10) / 10 : undefined,
        recommendationRate: recRate,
        scoreCalculated: finalScore,
        reviews: revs,
      };
    });

    // Sort by calculated score descending, then by review count, then by average rating
    bookAggregates.sort((a, b) => {
      if (b.scoreCalculated !== a.scoreCalculated) {
        return b.scoreCalculated - a.scoreCalculated;
      }
      if (b.reviewCount !== a.reviewCount) {
        return b.reviewCount - a.reviewCount;
      }
      return b.averageRating - a.averageRating;
    });

    // Assign ranks
    bookAggregates.forEach((b, index) => {
      b.rank = index + 1;
      if (index === 0) {
        b.isMonthlyWinner = true;
      }
    });

    return {
      monthYear: monthKey,
      displayMonth: formatMonthYear(monthKey),
      totalReviews: monthReviews.length,
      totalBooks: bookAggregates.length,
      bestBook: bookAggregates.length > 0 ? bookAggregates[0] : null,
      rankedBooks: bookAggregates,
    };
  });
};

export const extractFriendProfiles = (reviews: BookReview[]): FriendProfile[] => {
  const profileMap: Record<string, BookReview[]> = {};
  const colors = [
    '#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#6366F1', '#14B8A6', '#F97316'
  ];

  reviews.forEach((r) => {
    const name = r.reviewerName?.trim() || 'Lecteur Anonyme';
    if (!profileMap[name]) {
      profileMap[name] = [];
    }
    profileMap[name].push(r);
  });

  return Object.entries(profileMap).map(([name, revs], idx) => {
    const avgGiven = revs.reduce((acc, cur) => acc + cur.rating, 0) / revs.length;
    
    // Genre count
    const genreCounts: Record<string, number> = {};
    revs.forEach((r) => {
      const g = r.genre || 'Divers';
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });
    const favGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Divers';

    // Top rated book by this user
    const topRev = [...revs].sort((a, b) => b.rating - a.rating)[0];

    return {
      name,
      email: revs.find((r) => r.reviewerEmail)?.reviewerEmail,
      avatarColor: colors[idx % colors.length],
      reviewsCount: revs.length,
      averageGivenRating: Math.round(avgGiven * 10) / 10,
      favoriteGenre: favGenre,
      topBook: topRev ? `${topRev.bookTitle} (${topRev.rating}/10)` : 'N/A',
      reviews: revs,
    };
  }).sort((a, b) => b.reviewsCount - a.reviewsCount);
};

export const compareTwoFriends = (
  friendA: FriendProfile,
  friendB: FriendProfile
): {
  sharedBooks: { title: string; ratingA: number; ratingB: number; diff: number }[];
  compatibilityScore: number;
  averageDiff: number;
  distinctBooksA: string[];
  distinctBooksB: string[];
} => {
  const mapA = new Map<string, number>();
  friendA.reviews.forEach((r) => mapA.set(r.bookTitle.trim().toLowerCase(), r.rating));

  const mapB = new Map<string, number>();
  friendB.reviews.forEach((r) => mapB.set(r.bookTitle.trim().toLowerCase(), r.rating));

  const sharedBooks: { title: string; ratingA: number; ratingB: number; diff: number }[] = [];
  const distinctBooksA: string[] = [];
  const distinctBooksB: string[] = [];

  friendA.reviews.forEach((r) => {
    const key = r.bookTitle.trim().toLowerCase();
    if (mapB.has(key)) {
      const ratingB = mapB.get(key)!;
      sharedBooks.push({
        title: r.bookTitle,
        ratingA: r.rating,
        ratingB,
        diff: Math.round(Math.abs(r.rating - ratingB) * 10) / 10,
      });
    } else {
      if (!distinctBooksA.includes(r.bookTitle)) {
        distinctBooksA.push(r.bookTitle);
      }
    }
  });

  friendB.reviews.forEach((r) => {
    const key = r.bookTitle.trim().toLowerCase();
    if (!mapA.has(key) && !distinctBooksB.includes(r.bookTitle)) {
      distinctBooksB.push(r.bookTitle);
    }
  });

  let compatibilityScore = 80; // default baseline
  let averageDiff = 0;

  if (sharedBooks.length > 0) {
    const totalDiff = sharedBooks.reduce((sum, item) => sum + item.diff, 0);
    averageDiff = Math.round((totalDiff / sharedBooks.length) * 10) / 10;
    // 0 diff => 100%, 3 diff => 70%, etc.
    compatibilityScore = Math.max(20, Math.min(100, Math.round(100 - (averageDiff * 10))));
  } else {
    // Genre match estimation
    if (friendA.favoriteGenre === friendB.favoriteGenre) {
      compatibilityScore = 88;
    } else {
      compatibilityScore = 72;
    }
  }

  return {
    sharedBooks,
    compatibilityScore,
    averageDiff,
    distinctBooksA,
    distinctBooksB,
  };
};
