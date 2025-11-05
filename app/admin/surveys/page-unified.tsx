'use client';

import { useState, useEffect } from 'react';
import UnifiedAdminLayout, { 
  ContentSection, 
  StatsGrid, 
  ActivityCard, 
  MainContentLayout 
} from '@/components/admin/layouts/UnifiedAdminLayout';
import { 
  SurveyStatsCard, 
  UnifiedStatsCard,
  UserStatsCard,
  EventStatsCard 
} from '@/components/admin/shared/UnifiedStatsCard';
import CreateSurveyModal from '@/components/admin/modal/CreateSurveyModal';
import ResponsiveArticleTable from '@/components/admin/table/ResponsiveArticleTable';
import { sampleArticles } from '@/app/data/sampledata';
import Pagination from '@/components/admin/shared/Pagination';

export default function SurveysManagementUnified() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [surveys, setSurveys] = useState([
    { id: 1, title: 'Customer Satisfaction Survey', responses: 245, status: 'active' },
    { id: 2, title: 'Product Feedback', responses: 89, status: 'draft' },
    { id: 3, title: 'Service Quality Assessment', responses: 156, status: 'active' },
    { id: 4, title: 'Agricultural Practices Survey', responses: 432, status: 'completed' }
  ]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // Add your search logic here
    console.log('Searching for:', query);
  };

  const handleAddSurvey = () => {
    setIsModalOpen(true);
  };

  const handleActivityClick = () => {
    console.log('Navigate to all surveys');
  };

  const statsCards = (
    <StatsGrid columns={3}>
      <SurveyStatsCard
        title="Total Surveys"
        value={surveys.length.toString()}
        change="+2 past week"
        trend="up"
      />
      <UserStatsCard
        title="Active Surveys"
        value={surveys.filter(s => s.status === 'active').length.toString()}
        change="this week"
        trend="neutral"
      />
      <EventStatsCard
        title="Draft Surveys"
        value={surveys.filter(s => s.status === 'draft').length.toString()}
        change="0 published this week"
        trend="neutral"
      />
    </StatsGrid>
  );

  const activityCard = (
    <ActivityCard
      title="New survey responses incoming"
      subtitle="Check the recent survey submissions and analyze the feedback patterns"
      buttonText="View All Responses"
      onButtonClick={handleActivityClick}
    />
  );

  return (
    <>
      <CreateSurveyModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      
      <UnifiedAdminLayout
        title="Survey Management"
        description="Design and publish user surveys to collect community feedback."
      >
        <MainContentLayout
          statsCards={statsCards}
          activityCard={activityCard}
        >
          <ContentSection
            title="All Surveys"
            onSearch={handleSearch}
            showAddButton={true}
            addButtonLabel="Create Survey"
            onAddClick={handleAddSurvey}
            searchPlaceholder="Search surveys..."
          >
            <div className="admin-content-wrapper">
              <ResponsiveArticleTable articles={sampleArticles} />
            </div>
            <Pagination />
          </ContentSection>
        </MainContentLayout>
      </UnifiedAdminLayout>
    </>
  );
}