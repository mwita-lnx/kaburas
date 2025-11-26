'use client';

import { useState } from 'react';

interface WrappedReportProps {
  report: any;
  onClose?: () => void;
}

export default function WrappedReport({ report, onClose }: WrappedReportProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { user, highlights, milestones, analytics, growth, achievements, ai_summary } = report.report || {};

  // Define slides for the wrapped experience
  const slides = [
    // Slide 1: Welcome
    {
      type: 'welcome',
      title: `${user?.name}'s ${user?.year} Wrapped`,
      subtitle: user?.business_name,
      businessType: user?.business_type
    },
    // Slide 2: Year at a Glance
    {
      type: 'highlights',
      title: 'Your Year at a Glance',
      data: highlights
    },
    // Slide 3: Best Month
    {
      type: 'milestone',
      title: 'Your Best Month',
      data: milestones?.best_month
    },
    // Slide 4: Top Items
    {
      type: 'top_items',
      title: 'Top Performers',
      data: {
        revenue: milestones?.top_revenue_items,
        sold: milestones?.most_sold_items,
        profitable: milestones?.most_profitable_items
      }
    },
    // Slide 5: Monthly Journey
    {
      type: 'monthly',
      title: 'Your Monthly Journey',
      data: analytics?.monthly_breakdown
    },
    // Slide 6: Quarterly Performance
    {
      type: 'quarterly',
      title: 'Quarterly Breakdown',
      data: analytics?.quarterly_performance
    },
    // Slide 7: Achievements
    {
      type: 'achievements',
      title: 'Achievements Unlocked',
      data: achievements
    },
    // Slide 8: Growth Metrics
    {
      type: 'growth',
      title: 'Growth & Efficiency',
      data: growth
    },
    // Slide 9: AI Summary
    {
      type: 'ai_summary',
      title: 'Your Story in 2025',
      data: ai_summary
    },
    // Slide 10: Closing
    {
      type: 'closing',
      title: 'Thank You!',
      subtitle: `Here's to an even better ${(user?.year || 2025) + 1}!`
    }
  ];

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const currentSlideData = slides[currentSlide];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 z-50 overflow-hidden">
      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 text-white hover:text-gray-300 transition-colors"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/20">
        <div
          className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-500"
          style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
        />
      </div>

      {/* Main Content */}
      <div className="h-full flex items-center justify-center p-8">
        <div className="w-full max-w-4xl">
          {/* Slide Content */}
          {currentSlideData.type === 'welcome' && (
            <div className="text-center animate-fade-in">
              <h1 className="text-7xl font-bold text-white mb-4 animate-bounce">
                {currentSlideData.title}
              </h1>
              <p className="text-3xl text-purple-200 mb-8">{currentSlideData.subtitle}</p>
              <div className="inline-block px-6 py-3 bg-white/10 rounded-full text-white text-xl">
                {currentSlideData.businessType?.replace('_', ' ').toUpperCase()}
              </div>
            </div>
          )}

          {currentSlideData.type === 'highlights' && (
            <div className="text-white">
              <h2 className="text-5xl font-bold mb-12 text-center">{currentSlideData.title}</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <MetricCard
                  label="Total Revenue"
                  value={`KES ${highlights?.total_revenue?.toLocaleString()}`}
                  color="from-green-400 to-emerald-600"
                />
                <MetricCard
                  label="Total Profit"
                  value={`KES ${highlights?.total_profit?.toLocaleString()}`}
                  color="from-blue-400 to-cyan-600"
                />
                <MetricCard
                  label="ROI"
                  value={`${highlights?.return_on_investment}%`}
                  color="from-purple-400 to-pink-600"
                />
                <MetricCard
                  label="Operating Days"
                  value={highlights?.operating_days}
                  color="from-yellow-400 to-orange-600"
                />
                <MetricCard
                  label="Customers Served"
                  value={highlights?.total_customers_served?.toLocaleString()}
                  color="from-red-400 to-rose-600"
                />
                <MetricCard
                  label="Efficiency Score"
                  value={`${highlights?.efficiency_score}%`}
                  color="from-indigo-400 to-purple-600"
                />
              </div>
            </div>
          )}

          {currentSlideData.type === 'milestone' && (
            <div className="text-center text-white">
              <h2 className="text-5xl font-bold mb-8">{currentSlideData.title}</h2>
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-12">
                <div className="text-6xl mb-4">🏆</div>
                <h3 className="text-7xl font-bold mb-4 text-yellow-300">
                  {milestones?.best_month?.month}
                </h3>
                <p className="text-3xl text-purple-200 mb-4">Revenue</p>
                <p className="text-5xl font-bold text-green-400">
                  KES {milestones?.best_month?.revenue?.toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {currentSlideData.type === 'top_items' && (
            <div className="text-white">
              <h2 className="text-5xl font-bold mb-8 text-center">{currentSlideData.title}</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                  <h3 className="text-2xl font-bold mb-4 text-yellow-300">💰 Top Revenue</h3>
                  <ul className="space-y-2">
                    {milestones?.top_revenue_items?.slice(0, 3).map((item: any, i: number) => (
                      <li key={i} className="flex justify-between">
                        <span>{item.name}</span>
                        <span className="font-bold">KES {item.revenue?.toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                  <h3 className="text-2xl font-bold mb-4 text-green-300">📦 Most Sold</h3>
                  <ul className="space-y-2">
                    {milestones?.most_sold_items?.slice(0, 3).map((item: any, i: number) => (
                      <li key={i} className="flex justify-between">
                        <span>{item.name}</span>
                        <span className="font-bold">{item.quantity} {item.unit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                  <h3 className="text-2xl font-bold mb-4 text-blue-300">📈 Most Profitable</h3>
                  <ul className="space-y-2">
                    {milestones?.most_profitable_items?.slice(0, 3).map((item: any, i: number) => (
                      <li key={i} className="flex justify-between">
                        <span>{item.name}</span>
                        <span className="font-bold">KES {item.profit?.toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {currentSlideData.type === 'monthly' && (
            <div className="text-white">
              <h2 className="text-5xl font-bold mb-8 text-center">{currentSlideData.title}</h2>
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 max-h-[500px] overflow-y-auto">
                <div className="grid gap-3">
                  {analytics?.monthly_breakdown?.filter((m: any) => m.revenue > 0).map((month: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <span className="font-semibold text-lg">{month.month}</span>
                      <div className="flex gap-6 text-sm">
                        <span className="text-green-300">Rev: KES {month.revenue?.toLocaleString()}</span>
                        <span className="text-blue-300">Profit: KES {month.profit?.toLocaleString()}</span>
                        {month.wastage > 0 && (
                          <span className="text-red-300">Wastage: KES {month.wastage?.toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentSlideData.type === 'quarterly' && (
            <div className="text-white">
              <h2 className="text-5xl font-bold mb-8 text-center">{currentSlideData.title}</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {analytics?.quarterly_performance?.map((quarter: any, i: number) => (
                  <div key={i} className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
                    <h3 className="text-3xl font-bold mb-4">{quarter.quarter}</h3>
                    <div className="space-y-2">
                      <p className="text-xl">Revenue: <span className="font-bold text-green-400">KES {quarter.revenue?.toLocaleString()}</span></p>
                      <p className="text-xl">Profit: <span className="font-bold text-blue-400">KES {quarter.profit?.toLocaleString()}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentSlideData.type === 'achievements' && (
            <div className="text-white">
              <h2 className="text-5xl font-bold mb-8 text-center">{currentSlideData.title}</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <AchievementCard icon="🎯" title="Total KGs Sold" value={`${achievements?.total_kgs_sold} kg`} />
                <AchievementCard icon="🌟" title="Unique Products" value={achievements?.unique_products} />
                <AchievementCard icon="📅" title="Business Days" value={achievements?.business_days} />
                <AchievementCard icon="💪" title="Consistency Score" value={`${achievements?.consistency_score}%`} />
                <AchievementCard icon="👥" title="Customer Reach" value={achievements?.customer_reach?.toLocaleString()} />
                <AchievementCard icon="✨" title="Best Quarter" value={milestones?.best_quarter} />
              </div>
            </div>
          )}

          {currentSlideData.type === 'growth' && (
            <div className="text-white">
              <h2 className="text-5xl font-bold mb-8 text-center">{currentSlideData.title}</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 backdrop-blur-lg rounded-2xl p-8 border border-green-400/30">
                  <h3 className="text-2xl mb-4">Profit Margin</h3>
                  <p className="text-6xl font-bold text-green-400">{growth?.profit_margin}%</p>
                </div>
                <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/20 backdrop-blur-lg rounded-2xl p-8 border border-blue-400/30">
                  <h3 className="text-2xl mb-4">ROI</h3>
                  <p className="text-6xl font-bold text-blue-400">{growth?.roi_percentage}%</p>
                </div>
                <div className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 backdrop-blur-lg rounded-2xl p-8 border border-purple-400/30">
                  <h3 className="text-2xl mb-4">Wastage Control</h3>
                  <p className="text-3xl font-bold text-purple-300 capitalize">{growth?.wastage_control}</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-500/20 to-orange-600/20 backdrop-blur-lg rounded-2xl p-8 border border-yellow-400/30">
                  <h3 className="text-2xl mb-4">Efficiency Rating</h3>
                  <p className="text-3xl font-bold text-yellow-300 capitalize">{growth?.efficiency_rating}</p>
                </div>
              </div>
            </div>
          )}

          {currentSlideData.type === 'ai_summary' && (
            <div className="text-white text-center">
              <h2 className="text-5xl font-bold mb-8">{currentSlideData.title}</h2>
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-12 max-h-[500px] overflow-y-auto">
                <div className="text-4xl mb-6">🤖</div>
                <p className="text-xl leading-relaxed whitespace-pre-line">{ai_summary}</p>
              </div>
            </div>
          )}

          {currentSlideData.type === 'closing' && (
            <div className="text-center animate-fade-in">
              <h1 className="text-7xl font-bold text-white mb-8">
                {currentSlideData.title}
              </h1>
              <p className="text-4xl text-purple-200 mb-12">{currentSlideData.subtitle}</p>
              <div className="text-6xl">🎉</div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-4">
        <button
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="px-6 py-3 bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed rounded-full text-white font-semibold transition-all"
        >
          Previous
        </button>
        <div className="text-white font-semibold">
          {currentSlide + 1} / {slides.length}
        </div>
        <button
          onClick={nextSlide}
          disabled={currentSlide === slides.length - 1}
          className="px-6 py-3 bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed rounded-full text-white font-semibold transition-all"
        >
          Next
        </button>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-20 left-0 right-0 flex justify-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentSlide(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === currentSlide ? 'bg-white w-8' : 'bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: any; color: string }) {
  return (
    <div className={`bg-gradient-to-br ${color} rounded-2xl p-6 transform hover:scale-105 transition-transform`}>
      <p className="text-white/80 text-sm mb-2">{label}</p>
      <p className="text-white text-3xl font-bold">{value}</p>
    </div>
  );
}

function AchievementCard({ icon, title, value }: { icon: string; title: string; value: any }) {
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-center">
      <div className="text-5xl mb-3">{icon}</div>
      <h3 className="text-lg mb-2 text-purple-200">{title}</h3>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
