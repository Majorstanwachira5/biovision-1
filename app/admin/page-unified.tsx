'use client';

import { useEffect, useState } from 'react';
import { useAdminUser } from '@/components/admin/AdminUserContext';
import UnifiedAdminLayout, { 
  MainContentLayout,
  StatsGrid,
  ActivityCard,
  ContentSection
} from '@/components/admin/layouts/UnifiedAdminLayout';
import { 
  UserStatsCard, 
  OutletStatsCard, 
  ProductStatsCard,
  SurveyStatsCard,
  NewsletterStatsCard 
} from '@/components/admin/shared/UnifiedStatsCard';
import { shopApi, outletApi, userApi } from "@/lib/api/adminRealApiService";
import { Product } from "@/lib/api/adminApiService";
import ChartAndStoriesSection from '@/components/admin/shared/ChartAndStoriesSection';

const DashboardPageUnified = () => {
  const { user } = useAdminUser();
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState({ users: 49937, outlets: 3590, products: 78093 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch real user data, keep others as design values for now
        const [usersResponse] = await Promise.all([
            userApi.getAll(),
        ]);

        setStats({
          users: usersResponse.data?.length || usersResponse?.length || 49937,
          outlets: 3590,
          products: 78093,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        // Keep design values on error
        setStats({ users: 49937, outlets: 3590, products: 78093 });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleActivityClick = () => {
    console.log('Navigate to activity page');
  };

  const mainStatsCards = (
    <StatsGrid columns={3}>
      <UserStatsCard
        title="Users"
        value={loading ? "..." : stats.users.toLocaleString()}
        change="+1,292 past week"
        trend="up"
      />
      <OutletStatsCard
        title="Outlets"
        value={loading ? "..." : stats.outlets.toLocaleString()}
        change="+10 new this week"
        trend="up"
      />
      <ProductStatsCard
        title="Products"
        value={loading ? "..." : stats.products.toLocaleString()}
        change="+907 this week"
        trend="up"
      />
    </StatsGrid>
  );

  const secondaryStatsCards = (
    <StatsGrid columns={2}>
      <SurveyStatsCard
        title="Survey Participation"
        value="216"
        change="+12% today"
        trend="up"
      />
      <NewsletterStatsCard
        title="Newsletter Growth"
        value="16"
        change="+11 today"
        trend="up"
      />
    </StatsGrid>
  );

  const activityCard = (
    <ActivityCard
      title="Mary N. submitted a new story"
      subtitle="Kindly check the requirements and terms of work and make sure everything is right."
      buttonText="See All Activity"
      onButtonClick={handleActivityClick}
    />
  );

  return (
    <UnifiedAdminLayout
      title={`Welcome Back, ${user?.firstName || 'Admin'}`}
      description="Here's a snapshot of how the platform is performing."
    >
      <MainContentLayout
        statsCards={
          <div className="flex flex-col gap-5">
            {mainStatsCards}
            {secondaryStatsCards}
          </div>
        }
        activityCard={activityCard}
      >
        {/* Charts and Analytics Section */}
        <ContentSection title="Analytics & Insights">
          <div className="admin-content-wrapper">
            <ChartAndStoriesSection />
          </div>
        </ContentSection>
      </MainContentLayout>
    </UnifiedAdminLayout>
  );
};

export default DashboardPageUnified;