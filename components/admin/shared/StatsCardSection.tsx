import React from 'react';
import { Users, MapPin, Package, Mail, FileText, BarChart } from 'lucide-react';
import { MiniChart } from '../cards/MiniChart';
import { StatCard } from '../cards/StatCard';
import RecentActivityCard from '../cards/RecentActivityCard';

interface StatsCardSectionProps {
  totalUsers: number;
  usersGrowth: string;
  totalOutlets: number;
  outletsGrowth: string;
  totalProducts: number;
  productsGrowth: string;
  surveyParticipation: number;
  totalNewsletters: number;
  newsletterGrowth: string;
}

const StatsCardSection: React.FC<StatsCardSectionProps> = ({
  totalUsers,
  usersGrowth,
  totalOutlets,
  outletsGrowth,
  totalProducts,
  productsGrowth,
  surveyParticipation,
  totalNewsletters,
  newsletterGrowth,
}) => {
  return (
     <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center self-stretch gap-5">
          <div className="flex w-full lg:flex-1 flex-col items-start gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 self-stretch">
              <StatCard
                title="Users"
                value={totalUsers}
                change={usersGrowth}
                bgColor="bg-white"
                icon={<Users className="w-5 h-5" />}
                delay={0}
              />
              <StatCard
                title="Outlets"
                value={totalOutlets}
                change={outletsGrowth}
                bgColor="bg-[#FEE5E5]"
                icon={<MapPin className="w-5 h-5" />}
                delay={200}
              />
              <StatCard
                title="Products"
                value={totalProducts}
                change={productsGrowth}
                bgColor="bg-[#DDE9F5]"
                icon={<Package className="w-5 h-5" />}
                delay={400}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 self-stretch">
              <MiniChart
                title="Survey Participation"
                value={surveyParticipation}
                change="+12% today"
                delay={600}
              />
              <MiniChart
                title="Newsletter Growth"
                value={totalNewsletters}
                change={newsletterGrowth}
                delay={800}
              />
            </div>
          </div>
           <RecentActivityCard
              time="10.40 AM, Fri 10 June 2025"
              user="Mary N."
             message="submitted a new story"
              summary="Kindly check the requirements and terms of work and make sure everything is right."
              uploadsToday={12}
/>
        </div>

  )
}

export default StatsCardSection