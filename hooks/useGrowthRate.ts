import { useState, useEffect, useMemo } from 'react';

interface GrowthData {
  current: number;
  previous: number;
  growthRate: number;
  todayCount: number;
}

export const useGrowthRate = (data: any[], dateField: string = 'createdAt') => {
  const [growthData, setGrowthData] = useState<GrowthData>({
    current: 0,
    previous: 0,
    growthRate: 0,
    todayCount: 0
  });

  const dataLength = data?.length || 0;
  const dataString = useMemo(() => JSON.stringify(data), [data]);

  useEffect(() => {
    if (!data || data.length === 0) {
      setGrowthData({
        current: 0,
        previous: 0,
        growthRate: 0,
        todayCount: 0
      });
      return;
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Count items created today
    const todayCount = data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return itemDate >= today;
    }).length;

    // Count items created yesterday
    const yesterdayCount = data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return itemDate >= yesterday && itemDate < today;
    }).length;

    // Calculate growth rate
    let growthRate = 0;
    if (yesterdayCount > 0) {
      growthRate = ((todayCount - yesterdayCount) / yesterdayCount) * 100;
    } else if (todayCount > 0) {
      growthRate = 100; // 100% growth if we had 0 yesterday and some today
    }

    setGrowthData({
      current: todayCount,
      previous: yesterdayCount,
      growthRate: Math.round(growthRate * 10) / 10, // Round to 1 decimal place
      todayCount
    });
  }, [dataLength, dataString, dateField]);

  return growthData;
};