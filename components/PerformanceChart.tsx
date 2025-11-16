import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Campaign } from '../types';
import { calculateEngagementRate, calculateViralityRate, calculateApprovalRatio } from '../services/campaignService';


interface PerformanceChartProps {
  data: Campaign[];
}

const formatNumber = (num: number): string => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return num.toString();
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-surface p-3 rounded-md border border-gray-200 shadow-lg text-sm">
        <p className="font-bold text-text-primary mb-2">{label}</p>
        {payload.map((p: any) => (
           <p key={p.dataKey} style={{ color: p.fill }}>{`${p.name}: ${formatNumber(p.value)}`}</p>
        ))}
        <hr className="my-2 border-gray-200" />
        <p className="text-text-secondary mt-2">{`Engagement: ${data['Engagement Rate'].toFixed(2)}%`}</p>
        <p className="text-text-secondary">{`Viralidad: ${data['Virality Rate'].toFixed(2)}%`}</p>
        <p className="text-text-secondary">{`Aprobación: ${data['Approval Ratio'].toFixed(2)}%`}</p>
      </div>
    );
  }
  return null;
};


const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {

  const chartData = useMemo(() => {
    const influencerData: { [key: string]: { views: number, likes: number, shares: number } } = {};

    data.forEach(campaign => {
      if (!influencerData[campaign.influencer]) {
        influencerData[campaign.influencer] = { views: 0, likes: 0, shares: 0 };
      }
      influencerData[campaign.influencer].views += campaign.views;
      influencerData[campaign.influencer].likes += campaign.likes;
      influencerData[campaign.influencer].shares += campaign.shares;
    });

    return Object.keys(influencerData).map(influencer => {
      const totalViews = influencerData[influencer].views;
      const totalLikes = influencerData[influencer].likes;
      const totalShares = influencerData[influencer].shares;

      return {
        name: influencer,
        Views: totalViews,
        Likes: totalLikes,
        Shares: totalShares,
        'Engagement Rate': calculateEngagementRate(totalLikes, totalShares, totalViews),
        'Virality Rate': calculateViralityRate(totalShares, totalViews),
        'Approval Ratio': calculateApprovalRatio(totalLikes, totalViews),
      }
    }).sort((a, b) => b.Views - a.Views);
  }, [data]);
  
  const formatYAxis = (tickItem: number) => {
    return formatNumber(tickItem);
  };

  return (
    <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
            <BarChart
                data={chartData}
                margin={{
                    top: 5,
                    right: 20,
                    left: 20,
                    bottom: 5,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#EAECEE" />
                <XAxis dataKey="name" tick={{ fill: '#566573', fontWeight: 500 }} />
                <YAxis tickFormatter={formatYAxis} tick={{ fill: '#566573', fontWeight: 500 }} />
                <Tooltip
                    content={<CustomTooltip />}
                    cursor={{fill: 'rgba(142, 68, 173, 0.1)'}}
                />
                <Legend wrapperStyle={{ color: '#566573', fontWeight: 500 }} />
                <Bar dataKey="Views" fill="#4A235A" />
                <Bar dataKey="Likes" fill="#8E44AD" />
                <Bar dataKey="Shares" fill="#B977D6" />
            </BarChart>
        </ResponsiveContainer>
    </div>
  );
};

export default PerformanceChart;