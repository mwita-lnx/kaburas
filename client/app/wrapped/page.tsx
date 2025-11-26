'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import Link from 'next/link';

interface WrappedReport {
  _id: string;
  year: number;
  business_type: string;
  report: {
    user: {
      name: string;
      business_name: string;
      year: number;
    };
    highlights: any;
    milestones: any;
    growth: any;
    ai_summary: string;
  };
  created_at: string;
}

export default function WrappedPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [reports, setReports] = useState<WrappedReport[]>([]);
  const [currentReport, setCurrentReport] = useState<WrappedReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchReports();
  }, [user, router]);

  const fetchReports = async () => {
    try {
      const response = await api.getWrappedReports();
      if (response.data) {
        setReports(response.data.reports);
        if (response.data.reports.length > 0) {
          setCurrentReport(response.data.reports[0]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    }
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      const currentYear = new Date().getFullYear();
      const response = await api.generateWrappedReport(currentYear);

      if (response.data) {
        setCurrentReport(response.data.report);
        await fetchReports();
      } else {
        alert(response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Failed to generate report:', error);
      alert('Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const renderHighlights = (highlights: any, businessType: string) => {
    switch (businessType) {
      case 'dairy':
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-orange-500">{highlights.total_milk_produced} L</div>
              <div className="text-sm text-gray-600 mt-1">Total Milk Produced</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-black">KES {highlights.total_revenue}</div>
              <div className="text-sm text-gray-600 mt-1">Total Revenue</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-black">KES {highlights.total_profit}</div>
              <div className="text-sm text-gray-600 mt-1">Total Profit</div>
            </div>
          </div>
        );
      case 'retail':
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-orange-500">KES {highlights.total_sales}</div>
              <div className="text-sm text-gray-600 mt-1">Total Sales</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-black">{highlights.total_transactions}</div>
              <div className="text-sm text-gray-600 mt-1">Transactions</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-black">{highlights.total_customers}</div>
              <div className="text-sm text-gray-600 mt-1">Customers</div>
            </div>
          </div>
        );
      case 'mama_mboga':
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-orange-500">KES {highlights.total_revenue?.toLocaleString()}</div>
              <div className="text-sm text-gray-600 mt-1">Total Revenue</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-green-600">KES {highlights.total_profit?.toLocaleString()}</div>
              <div className="text-sm text-gray-600 mt-1">Total Profit</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-blue-600">{highlights.return_on_investment}%</div>
              <div className="text-sm text-gray-600 mt-1">ROI</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-purple-600">{highlights.efficiency_score}%</div>
              <div className="text-sm text-gray-600 mt-1">Efficiency</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-indigo-600">{highlights.operating_days}</div>
              <div className="text-sm text-gray-600 mt-1">Operating Days</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-pink-600">{highlights.total_customers_served?.toLocaleString()}</div>
              <div className="text-sm text-gray-600 mt-1">Customers Served</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-red-600">{highlights.wastage_percentage}%</div>
              <div className="text-sm text-gray-600 mt-1">Wastage Rate</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-teal-600">KES {highlights.avg_daily_revenue?.toLocaleString()}</div>
              <div className="text-sm text-gray-600 mt-1">Avg Daily Revenue</div>
            </div>
          </div>
        );
      case 'salon':
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-orange-500">KES {highlights.total_revenue}</div>
              <div className="text-sm text-gray-600 mt-1">Total Revenue</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-black">{highlights.total_services}</div>
              <div className="text-sm text-gray-600 mt-1">Services Provided</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-black text-black">{highlights.completed_appointments}</div>
              <div className="text-sm text-gray-600 mt-1">Appointments</div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-orange-400 to-orange-300">
      {/* Header */}
      <div className="bg-black/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="text-white font-black text-xl">
              ← Back to Dashboard
            </Link>
            <button
              onClick={logout}
              className="text-white font-bold hover:text-orange-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-white mb-4">
            Your {new Date().getFullYear()} Wrapped
          </h1>
          <p className="text-xl text-white/90">
            {user.business.name}'s Year in Review
          </p>
        </div>

        {/* Generate Report Button */}
        {reports.length === 0 || !reports.find(r => r.year === new Date().getFullYear()) ? (
          <div className="text-center mb-12">
            <button
              onClick={generateReport}
              disabled={generating}
              className="bg-white text-orange-500 px-8 py-4 rounded-full font-black text-lg hover:bg-orange-50 transition-all shadow-2xl disabled:bg-gray-300"
            >
              {generating ? 'Generating Your Wrapped...' : `Generate ${new Date().getFullYear()} Wrapped`}
            </button>
          </div>
        ) : null}

        {/* Current Report Display */}
        {currentReport && (
          <div className="space-y-8">
            {/* AI Summary Card */}
            <div className="bg-white rounded-3xl p-8 shadow-2xl">
              <h2 className="text-3xl font-black text-black mb-4 text-center">
                {currentReport.report.user.year} - A Year to Remember!
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                {currentReport.report.ai_summary}
              </p>
            </div>

            {/* Highlights */}
            <div className="bg-white rounded-3xl p-8 shadow-2xl">
              <h3 className="text-2xl font-black text-black mb-6">Key Highlights</h3>
              {renderHighlights(currentReport.report.highlights, currentReport.business_type)}
            </div>

            {/* Achievements */}
            {currentReport.report.achievements && (
              <div className="bg-white rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-black text-black mb-6">🎯 Achievements Unlocked</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl text-center">
                    <div className="text-4xl mb-2">📦</div>
                    <div className="text-2xl font-black text-purple-600">{currentReport.report.achievements.total_kgs_sold} kg</div>
                    <div className="text-sm text-gray-600 mt-1">Total Sold</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl text-center">
                    <div className="text-4xl mb-2">🌟</div>
                    <div className="text-2xl font-black text-blue-600">{currentReport.report.achievements.unique_products}</div>
                    <div className="text-sm text-gray-600 mt-1">Unique Products</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl text-center">
                    <div className="text-4xl mb-2">📅</div>
                    <div className="text-2xl font-black text-green-600">{currentReport.report.achievements.business_days}</div>
                    <div className="text-sm text-gray-600 mt-1">Business Days</div>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-xl text-center">
                    <div className="text-4xl mb-2">💪</div>
                    <div className="text-2xl font-black text-yellow-600">{currentReport.report.achievements.consistency_score}%</div>
                    <div className="text-sm text-gray-600 mt-1">Consistency</div>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-pink-50 p-6 rounded-xl text-center">
                    <div className="text-4xl mb-2">👥</div>
                    <div className="text-2xl font-black text-red-600">{currentReport.report.achievements.customer_reach?.toLocaleString()}</div>
                    <div className="text-sm text-gray-600 mt-1">Customers Reached</div>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl text-center">
                    <div className="text-4xl mb-2">✨</div>
                    <div className="text-2xl font-black text-indigo-600">{currentReport.report.milestones?.best_quarter}</div>
                    <div className="text-sm text-gray-600 mt-1">Best Quarter</div>
                  </div>
                </div>
              </div>
            )}

            {/* Milestones */}
            <div className="bg-white rounded-3xl p-8 shadow-2xl">
              <h3 className="text-2xl font-black text-black mb-6">🏆 Top Milestones</h3>
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Best Month</div>
                      <div className="text-3xl font-black text-orange-600">
                        {currentReport.report.milestones.best_month?.month || 'N/A'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600 mb-1">Revenue</div>
                      <div className="text-2xl font-bold text-green-600">
                        KES {currentReport.report.milestones.best_month?.revenue?.toLocaleString() || 0}
                      </div>
                    </div>
                  </div>
                </div>
                {currentReport.report.milestones.best_day && (
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-gray-600 mb-1">Best Day</div>
                        <div className="text-xl font-black text-purple-600">
                          {currentReport.report.milestones.best_day?.date || 'N/A'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-600 mb-1">Revenue</div>
                        <div className="text-xl font-bold text-green-600">
                          KES {currentReport.report.milestones.best_day?.revenue?.toLocaleString() || 0}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {currentReport.report.milestones.top_products && (
                  <div className="bg-orange-50 p-6 rounded-xl">
                    <div className="text-sm text-gray-600 mb-3">Top Products</div>
                    <div className="space-y-2">
                      {currentReport.report.milestones.top_products.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between">
                          <span className="font-bold">{item.name}</span>
                          <span className="text-orange-500 font-black">KES {item.revenue}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {currentReport.report.milestones.top_items && (
                  <div className="bg-orange-50 p-6 rounded-xl">
                    <div className="text-sm text-gray-600 mb-3">Top Items</div>
                    <div className="space-y-2">
                      {currentReport.report.milestones.top_items.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between">
                          <span className="font-bold">{item.name}</span>
                          <span className="text-orange-500 font-black">KES {item.revenue}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {currentReport.report.milestones.top_services && (
                  <div className="bg-orange-50 p-6 rounded-xl">
                    <div className="text-sm text-gray-600 mb-3">Top Services</div>
                    <div className="space-y-2">
                      {currentReport.report.milestones.top_services.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between">
                          <span className="font-bold">{item.name}</span>
                          <span className="text-orange-500 font-black">KES {item.revenue}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Previous Years */}
            {reports.length > 1 && (
              <div className="bg-white rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-black text-black mb-6">Previous Years</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {reports.filter(r => r.year !== currentReport.year).map((report) => (
                    <button
                      key={report._id}
                      onClick={() => setCurrentReport(report)}
                      className="p-4 border-2 border-orange-500/30 rounded-xl hover:border-orange-500 hover:shadow-lg transition-all"
                    >
                      <div className="text-2xl font-black text-black">{report.year}</div>
                      <div className="text-sm text-gray-600 mt-1">View Report</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* No Reports Yet */}
        {!currentReport && reports.length === 0 && !generating && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-2xl font-black text-black mb-4">
              No Wrapped Reports Yet
            </h3>
            <p className="text-gray-600">
              Generate your first Wrapped report to see your business highlights!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
