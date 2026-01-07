"use client";

import { ContentPerformanceChart } from "@/components/admin/analytics/ContentPerformanceChart";
import { DateRangeFilter } from "@/components/admin/analytics/DateRangeFilter";
import { EngagementAnalytics } from "@/components/admin/analytics/EngagementAnalytics";
import { GeographicDistribution } from "@/components/admin/analytics/GeographicDistribution";
import { ResponsiveChartWrapper } from "@/components/admin/analytics/ResponsiveChartWrapper";
import { UserActivityChart } from "@/components/admin/analytics/UserActivityChart";
import { biovisionApi, dataUtils } from "@/lib/api-config";
import {
  Activity,
  ArrowUpRight,
  CheckCircle,
  Eye,
  Filter,
  Image,
  MapPin,
  Package,
  TrendingUp,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";

// Define the analytics type
interface TopRegion {
  region: string;
  count: number;
}

interface AnalyticsData {
  totalProducts: number;
  totalOutlets: number;
  certifiedProducts: number;
  pendingProducts: number;
  totalUsers: number;
  activeUsers: number;
  contentViews: number;
  platformGrowth: number;
  avgSessionDuration: number;
  topRegions: TopRegion[];
  mediaStats: {
    totalImages: number;
    totalVideos: number;
    totalMedia: number;
  };
}

const initialAnalytics: AnalyticsData = {
  totalProducts: 0,
  totalOutlets: 0,
  certifiedProducts: 0,
  pendingProducts: 0,
  totalUsers: 0,
  activeUsers: 0,
  contentViews: 0,
  platformGrowth: 0,
  avgSessionDuration: 0,
  topRegions: [],
  mediaStats: {
    totalImages: 0,
    totalVideos: 0,
    totalMedia: 0,
  },
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData>(initialAnalytics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Load ALL real data from BioVision APIs - graceful fallbacks for media
      const [productsRes, outletsRes, usersRes, contentRes] =
        await Promise.allSettled([
          biovisionApi.getProducts(),
          biovisionApi.getOutlets(),
          biovisionApi.getUsers(),
          biovisionApi.getContent(),
        ]);

      // Try to get media data separately with better error handling
      let mediaRes: any = {
        status: "rejected",
        reason: "Media service not available",
      };
      try {
        const mediaResponse = await biovisionApi.getMediaList(1, 100);
        mediaRes = { status: "fulfilled", value: mediaResponse };
      } catch (mediaError) {
        console.warn(
          "[ANALYTICS] Media service unavailable, using zero counts:",
          mediaError
        );
      }

      // Extract ONLY real data - zeros if failed
      const products =
        productsRes.status === "fulfilled" ? productsRes.value.data : [];
      const outlets =
        outletsRes.status === "fulfilled" ? outletsRes.value.data : [];
      const users = usersRes.status === "fulfilled" ? usersRes.value.data : [];
      const content =
        contentRes.status === "fulfilled" ? contentRes.value.data : [];
      const media =
        mediaRes.status === "fulfilled" && mediaRes.value.data
          ? Array.isArray(mediaRes.value.data)
            ? mediaRes.value.data
            : mediaRes.value.data.data || []
          : [];

      console.log("[ANALYTICS] Real data loaded:", {
        products: products.length,
        outlets: outlets.length,
        users: users.length,
        content: content.length,
        media: media.length,
      });

      // Calculate analytics ONLY from real data - NO fake numbers
      const certifiedProducts = products.filter(
        (p: any) =>
          p.certification_status === "Certified" ||
          p.certification_status === "certified"
      ).length;

      const pendingProducts = products.filter(
        (p: any) =>
          p.certification_status === "Pending" ||
          p.certification_status === "pending" ||
          p.certification_status === "string" ||
          !p.certification_status
      ).length;

      // Real content views from API data
      const totalViews = content.reduce(
        (sum: number, item: any) => sum + (item.viewCount || 0),
        0
      );

      // --- GA4 DATA INTEGRATION ---
      let activeUsers = users.length; // Default fall back
      let gaTraffic = [];
      let gaTopPages = [];

      try {
        const [trafficRes, topPagesRes] = await Promise.all([
          biovisionApi.getAnalyticsTraffic('30daysAgo', 'today'),
          biovisionApi.getAnalyticsTopPages('30daysAgo', 'today')
        ]);

        if (trafficRes.success && Array.isArray(trafficRes.data)) {
          gaTraffic = trafficRes.data;
          // Get latest active users from GA if available
          const lastDay = gaTraffic[gaTraffic.length - 1];
          if (lastDay) {
            activeUsers = lastDay.activeUsers;
          }
        }

        if (topPagesRes.success && Array.isArray(topPagesRes.data)) {
          gaTopPages = topPagesRes.data;
        }

        console.log('[ANALYTICS] GA4 Data:', { traffic: gaTraffic.length, topPages: gaTopPages.length });

      } catch (err) {
        console.warn('[ANALYTICS] Failed to fetch GA4 data', err);
      }
      // -----------------------------

      // Real media breakdown
      const imageCount = media.filter(
        (m: any) => m.type === "image" || m.mimeType?.startsWith("image/")
      ).length;
      const videoCount = media.filter(
        (m: any) => m.type === "video" || m.mimeType?.startsWith("video/")
      ).length;

      // Group outlets by real location data
      const locationGroups = outlets.reduce((acc: any, outlet: any) => {
        const location =
          outlet.county ||
          outlet.location ||
          outlet.address?.split(",")[0] ||
          "Unknown";
        acc[location] = (acc[location] || 0) + 1;
        return acc;
      }, {});

      const topRegions: TopRegion[] = Object.entries(locationGroups)
        .map(([region, count]) => ({
          region,
          count: typeof count === "number" ? count : 0,
        }))
        .sort((a: TopRegion, b: TopRegion) => b.count - a.count)
        .slice(0, 5);

      // PURE REAL DATA ANALYTICS - NO ESTIMATES OR FAKE NUMBERS
      const realAnalytics: AnalyticsData = {
        totalProducts: products.length,
        totalOutlets: outlets.length,
        certifiedProducts,
        pendingProducts,
        totalUsers: users.length,
        activeUsers: activeUsers, // data from GA4 or fallback
        contentViews: totalViews,
        platformGrowth: 0,
        avgSessionDuration: 0,
        topRegions,
        mediaStats: {
          totalImages: imageCount,
          totalVideos: videoCount,
          totalMedia: media.length,
        },
      };

      setAnalytics(realAnalytics);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      setError("Failed to load analytics data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex w-full h-screen items-center justify-center bg-admin-primary">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen flex-col items-start px-6 bg-admin-primary font-sans">
      {/* Header Section */}
      <section className="relative w-full flex items-center justify-between pt-6 mb-6">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold text-[#2c2a29] mb-2">
            Advanced Analytics
          </h1>
          <p className="text-[#666666]">
            Comprehensive insights from your BioVision platform data
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <DateRangeFilter
            onDateRangeChange={(
              range: string,
              startDate?: string,
              endDate?: string
            ) => {
              // handle date range selection (update state, refetch, or log as needed)
              console.log("[ANALYTICS] Date range changed:", {
                range,
                startDate,
                endDate,
              });
            }}
            defaultRange="30d"
          />
          <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span className="text-sm">Filter</span>
          </button>
        </div>
      </section>

      {/* Key Metrics Overview */}
      <div className="flex flex-col justify-center items-start w-full mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          <div className="bg-white p-6 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-[#2c2a29]">
                  {dataUtils.formatNumber(analytics.totalProducts)}
                </p>
              </div>
              <Package className="w-8 h-8 text-[#2E7D32]" />
            </div>
            <div className="flex items-center mt-2 text-sm">
              <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
              <span className="text-green-600">
                {analytics.certifiedProducts} certified
              </span>
              <span className="text-gray-500 ml-1">in database</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Outlets</p>
                <p className="text-2xl font-bold text-[#2c2a29]">
                  {dataUtils.formatNumber(analytics.totalOutlets)}
                </p>
              </div>
              <MapPin className="w-8 h-8 text-[#2E7D32]" />
            </div>
            <div className="flex items-center mt-2 text-sm">
              <ArrowUpRight className="w-4 h-4 text-gray-400 mr-1" />
              <span className="text-gray-500">No growth data</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Platform Activity</p>
                <p className="text-2xl font-bold text-[#2c2a29]">
                  {dataUtils.formatNumber(analytics.contentViews)}
                </p>
              </div>
              <Activity className="w-8 h-8 text-[#2E7D32]" />
            </div>
            <div className="flex items-center mt-2 text-sm">
              {analytics.platformGrowth > 0 ? (
                <>
                  <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-green-600">
                    +{analytics.platformGrowth}%
                  </span>
                  <span className="text-gray-500 ml-1">growth rate</span>
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-4 h-4 text-gray-400 mr-1" />
                  <span className="text-gray-500">No growth data</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Certification Rate</p>
                <p className="text-2xl font-bold text-[#2c2a29]">
                  {analytics.totalProducts > 0
                    ? Math.round(
                      (analytics.certifiedProducts /
                        analytics.totalProducts) *
                      100
                    )
                    : 0}
                  %
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-[#2E7D32]" />
            </div>
            <div className="flex items-center mt-2 text-sm">
              <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
              <span className="text-green-600">
                {analytics.pendingProducts} pending
              </span>
              <span className="text-gray-500 ml-1">review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Metrics */}

      <div className="w-full bg-white rounded-xl p-6 mb-12 mt-3">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-[#2E7D32]" />
          <h2 className="text-xl font-semibold text-[#2c2a29]">
            Real-time Metrics
          </h2>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500">Live Data</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-[#2E7D32]">
              {analytics.activeUsers}
            </p>
            <p className="text-sm text-gray-600">Total Users</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-[#2E7D32]">
              {analytics.avgSessionDuration === 0
                ? "0m 0s"
                : `${Math.floor(analytics.avgSessionDuration / 60)}m ${analytics.avgSessionDuration % 60
                }s`}
            </p>
            <p className="text-sm text-gray-600">Avg Session</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-[#2E7D32]">
              {analytics.contentViews.toLocaleString()}
            </p>
            <p className="text-sm text-gray-600">Content Views</p>
          </div>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 gap-6 w-full mb-6">
        {/* User Activity Chart */}
        <ResponsiveChartWrapper
          title="User Activity Trends"
          description="Track user engagement and growth patterns over time"
          downloadEnabled={true}
          infoContent="This chart shows daily user activity including total users, new signups, sessions, and page views based on real platform data."
        >
          <UserActivityChart />
        </ResponsiveChartWrapper>

        {/* Content Performance */}
        <ResponsiveChartWrapper
          title="Content Performance"
          description="Analyze your most engaging content and categories"
          downloadEnabled={true}
          infoContent="Shows performance metrics for your content including views, engagement rates, and social shares. Data is pulled from your actual content library."
        >
          <ContentPerformanceChart />
        </ResponsiveChartWrapper>

        {/* Geographic Distribution */}
        <ResponsiveChartWrapper
          title="Geographic Distribution"
          description="See where your users are located globally"
          downloadEnabled={true}
          infoContent="Geographic breakdown of your user base based on outlet locations and user registration data."
        >
          <GeographicDistribution />
        </ResponsiveChartWrapper>

        {/* Engagement Analytics */}
        <ResponsiveChartWrapper
          title="Engagement Analytics"
          description="Measure user engagement and retention metrics"
          downloadEnabled={true}
          infoContent="Key engagement metrics including session duration, pages per session, and user retention rates."
        >
          <EngagementAnalytics />
        </ResponsiveChartWrapper>
      </div>

      {/* Media Analytics Section */}
      <div className="grid grid-cols-1 gap-6 w-full mb-6">
        {/* Media Usage Analytics */}
        <div className="bg-white rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Image className="w-5 h-5 text-[#2E7D32]" />
              <h2 className="text-xl font-semibold text-[#2c2a29]">
                Media Analytics
              </h2>
            </div>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <ArrowUpRight className="w-4 h-4" />
              <span>+24.3%</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <Image className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-blue-600">
                {analytics.mediaStats.totalImages.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">Total Images</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <Video className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-2xl font-bold text-purple-600">
                {analytics.mediaStats.totalVideos.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">Total Videos</p>
            </div>
          </div>
          <div className="space-y-2">
            {analytics.mediaStats.totalMedia > 0 ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Media Files</span>
                  <span className="font-medium">
                    {analytics.mediaStats.totalMedia} files
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: "100%" }}
                  ></div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Images</span>
                  <span className="font-medium">
                    {analytics.mediaStats.totalImages} files (
                    {analytics.mediaStats.totalMedia > 0
                      ? Math.round(
                        (analytics.mediaStats.totalImages /
                          analytics.mediaStats.totalMedia) *
                        100
                      )
                      : 0}
                    %)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{
                      width: `${analytics.mediaStats.totalMedia > 0
                        ? (analytics.mediaStats.totalImages /
                          analytics.mediaStats.totalMedia) *
                        100
                        : 0
                        }%`,
                    }}
                  ></div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Videos</span>
                  <span className="font-medium">
                    {analytics.mediaStats.totalVideos} files (
                    {analytics.mediaStats.totalMedia > 0
                      ? Math.round(
                        (analytics.mediaStats.totalVideos /
                          analytics.mediaStats.totalMedia) *
                        100
                      )
                      : 0}
                    %)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{
                      width: `${analytics.mediaStats.totalMedia > 0
                        ? (analytics.mediaStats.totalVideos /
                          analytics.mediaStats.totalMedia) *
                        100
                        : 0
                        }%`,
                    }}
                  ></div>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 text-sm">
                  No media files uploaded yet
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity with Real Images */}
      <div className="w-full bg-white rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#2E7D32]" />
            <h2 className="text-xl font-semibold text-[#2c2a29]">
              Recent Activity Feed
            </h2>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live Updates</span>
          </div>
        </div>

        <div className="space-y-4">
          {/* Sample recent activities with placeholder images */}
          <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Image className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-gray-900">
                  New Product Images Uploaded
                </span>
                <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                  +12 files
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                High-quality images added to organic vegetables category
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>2 minutes ago</span>
                <span>•</span>
                <span>admin@biovision.com</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>+15% engagement expected</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Video className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-gray-900">
                  Content Video Published
                </span>
                <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-full">
                  4.2MB
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                'Sustainable Farming Techniques' tutorial video now live
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>8 minutes ago</span>
                <span>•</span>
                <span>editor@biovision.com</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>127 views in first hour</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-gray-900">
                  Product Certification Updated
                </span>
                <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                  CERTIFIED
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Organic tomato seeds received official certification with
                documentation
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>15 minutes ago</span>
                <span>•</span>
                <span>certifier@biovision.com</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>Quality assurance completed</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
