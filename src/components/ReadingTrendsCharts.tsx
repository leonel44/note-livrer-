import React, { useState } from 'react';
import {
  TrendingUp,
  BarChart2,
  PieChart,
  Users,
  Star,
  Award,
  BookOpen,
  Calendar,
} from 'lucide-react';
import { BookReview, MonthlyRanking } from '../types';

interface ReadingTrendsChartsProps {
  rankings: MonthlyRanking[];
  allReviews: BookReview[];
}

export const ReadingTrendsCharts: React.FC<ReadingTrendsChartsProps> = ({
  rankings,
  allReviews,
}) => {
  const [activeChartTab, setActiveChartTab] = useState<'monthly' | 'genres' | 'ratings' | 'readers'>('monthly');

  // 1. Monthly data
  const monthlyData = [...rankings].reverse().map((m) => {
    const avgRating =
      m.rankedBooks.length > 0
        ? Math.round(
            (m.rankedBooks.reduce((acc, b) => acc + b.averageRating, 0) / m.rankedBooks.length) * 10
          ) / 10
        : 0;

    return {
      monthLabel: m.displayMonth,
      monthKey: m.monthYear,
      reviewCount: m.totalReviews,
      bookCount: m.totalBooks,
      avgRating,
      winnerTitle: m.bestBook?.bookTitle || 'N/A',
      winnerScore: m.bestBook?.scoreCalculated || 0,
    };
  });

  // Max value for scaling
  const maxReviews = Math.max(...monthlyData.map((d) => d.reviewCount), 4);

  // 2. Genre data
  const genreMap: Record<string, { count: number; totalScore: number }> = {};
  allReviews.forEach((r) => {
    const g = r.genre || 'Divers';
    if (!genreMap[g]) genreMap[g] = { count: 0, totalScore: 0 };
    genreMap[g].count += 1;
    genreMap[g].totalScore += r.rating;
  });

  const genreStats = Object.entries(genreMap)
    .map(([genre, data]) => ({
      genre,
      count: data.count,
      avgScore: Math.round((data.totalScore / data.count) * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count);

  const maxGenreCount = Math.max(...genreStats.map((g) => g.count), 1);

  // 3. Rating Distribution (1 to 10)
  const ratingBins = [
    { label: '9.0 - 10 (Chef-d\'œuvre)', count: 0, color: 'bg-emerald-500' },
    { label: '8.0 - 8.9 (Excellent)', count: 0, color: 'bg-blue-500' },
    { label: '7.0 - 7.9 (Très bon)', count: 0, color: 'bg-indigo-500' },
    { label: '6.0 - 6.9 (Bon)', count: 0, color: 'bg-amber-500' },
    { label: 'Moins de 6.0 (Moyen/Faible)', count: 0, color: 'bg-rose-500' },
  ];

  allReviews.forEach((r) => {
    if (r.rating >= 9) ratingBins[0].count++;
    else if (r.rating >= 8) ratingBins[1].count++;
    else if (r.rating >= 7) ratingBins[2].count++;
    else if (r.rating >= 6) ratingBins[3].count++;
    else ratingBins[4].count++;
  });

  const maxRatingBin = Math.max(...ratingBins.map((b) => b.count), 1);

  // 4. Reader contributions
  const readerMap: Record<string, { count: number; totalGiven: number }> = {};
  allReviews.forEach((r) => {
    const name = r.reviewerName || 'Anonyme';
    if (!readerMap[name]) readerMap[name] = { count: 0, totalGiven: 0 };
    readerMap[name].count++;
    readerMap[name].totalGiven += r.rating;
  });

  const topReaders = Object.entries(readerMap)
    .map(([name, data]) => ({
      name,
      count: data.count,
      avgGiven: Math.round((data.totalGiven / data.count) * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs mb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">
            <TrendingUp className="w-4 h-4" />
            Statistiques & Analyses Visuelles
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Tendances de Lecture Mensuelles
          </h3>
          <p className="text-sm text-slate-500">
            Évolution des notes, genres plébiscités et volume d'avis au fil des mois
          </p>
        </div>

        {/* Tab selector */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
          <button
            onClick={() => setActiveChartTab('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeChartTab === 'monthly'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Évolution Mensuelle
          </button>
          <button
            onClick={() => setActiveChartTab('genres')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeChartTab === 'genres'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Genres Littéraires
          </button>
          <button
            onClick={() => setActiveChartTab('ratings')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeChartTab === 'ratings'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Répartition des Notes
          </button>
          <button
            onClick={() => setActiveChartTab('readers')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeChartTab === 'readers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Top Lecteurs
          </button>
        </div>
      </div>

      {/* 1. Monthly Evolution Chart */}
      {activeChartTab === 'monthly' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
              <div className="text-xs text-slate-500 font-medium">Total Avis Enregistrés</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{allReviews.length}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
              <div className="text-xs text-slate-500 font-medium">Moyenne Globale du Club</div>
              <div className="text-2xl font-black text-amber-600 mt-1 flex items-baseline gap-1">
                {allReviews.length > 0
                  ? Math.round(
                      (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length) * 10
                    ) / 10
                  : 0}
                <span className="text-xs text-slate-400 font-normal">/10</span>
              </div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
              <div className="text-xs text-slate-500 font-medium">Mois Suivis</div>
              <div className="text-2xl font-black text-indigo-600 mt-1">{monthlyData.length} mois</div>
            </div>
          </div>

          {/* Bar chart visualization */}
          <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-200/80">
            <h4 className="text-sm font-bold text-slate-800 mb-6 flex items-center justify-between">
              <span>Volume de lectures et Meilleur livre par mois</span>
              <span className="text-xs font-normal text-slate-500">Barre = Nombre d'avis • Badge = Vainqueur</span>
            </h4>

            <div className="space-y-6">
              {monthlyData.map((d) => {
                const percentage = Math.max(15, Math.round((d.reviewCount / maxReviews) * 100));
                return (
                  <div key={d.monthKey} className="space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-800">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-amber-600" />
                        <span>{d.monthLabel}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500">{d.reviewCount} avis ({d.bookCount} livres)</span>
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-xs font-bold border border-amber-200">
                          🏆 {d.winnerTitle} ({d.winnerScore}/10)
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-8 bg-slate-200/70 rounded-xl overflow-hidden flex items-center p-1">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg flex items-center justify-end px-2 text-white font-black text-xs transition-all duration-500 shadow-xs"
                        style={{ width: `${percentage}%` }}
                      >
                        {d.reviewCount} votes
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. Genres Chart */}
      {activeChartTab === 'genres' && (
        <div className="space-y-4">
          <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-200/80">
            <h4 className="text-sm font-bold text-slate-800 mb-4">
              Distribution des lectures par Genre et Note moyenne
            </h4>
            <div className="space-y-4">
              {genreStats.map((g) => {
                const percent = Math.max(10, Math.round((g.count / maxGenreCount) * 100));
                return (
                  <div key={g.genre} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-bold text-slate-800">{g.genre}</span>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-slate-500">{g.count} livre{g.count > 1 ? 's' : ''} noté{g.count > 1 ? 's' : ''}</span>
                        <span className="font-black text-amber-600">⭐ {g.avgScore}/10</span>
                      </div>
                    </div>
                    <div className="w-full h-4 bg-slate-200/80 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Rating Distribution */}
      {activeChartTab === 'ratings' && (
        <div className="space-y-4">
          <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-200/80">
            <h4 className="text-sm font-bold text-slate-800 mb-4">
              Répartition des Notes attribuées par le club
            </h4>
            <div className="space-y-4">
              {ratingBins.map((bin) => {
                const pct = allReviews.length > 0 ? Math.round((bin.count / allReviews.length) * 100) : 0;
                return (
                  <div key={bin.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-medium">
                      <span className="text-slate-800">{bin.label}</span>
                      <span className="font-bold text-slate-900">
                        {bin.count} avis ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${bin.color} rounded-full transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. Top Readers */}
      {activeChartTab === 'readers' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {topReaders.map((reader, index) => (
            <div
              key={reader.name}
              className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                #{index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-900 text-sm truncate">{reader.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {reader.count} avis déposé{reader.count > 1 ? 's' : ''}
                </div>
                <div className="text-xs text-amber-600 font-semibold mt-1">
                  Note moyenne : {reader.avgGiven}/10
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
