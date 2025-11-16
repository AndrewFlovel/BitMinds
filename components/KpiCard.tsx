import React from 'react';
import { Kpi } from '../types';

const KpiCard: React.FC<Kpi> = ({ label, value, description, icon }) => {
  const isEngagementRate = label === 'Tasa de Engagement';
  
  // A simple heuristic for positive/negative. Assume >= 2% is good.
  const engagementValue = isEngagementRate ? parseFloat(value.replace('%', '')) : 0;
  
  const valueColor = isEngagementRate 
    ? (engagementValue >= 2.0 ? 'text-success' : 'text-danger') 
    : 'text-brand-primary-dark';

  return (
    <div className="bg-surface p-5 rounded-lg border border-gray-200 shadow-sm transition-transform hover:scale-105 hover:border-brand-primary">
      <div className="flex items-center">
        <div className="p-3 rounded-md bg-brand-primary/10 text-brand-primary">
          {icon}
        </div>
        <div className="ml-4">
          <p className="text-base font-bold text-text-secondary truncate">{label}</p>
          <p className={`text-[2.2rem] font-extrabold ${valueColor}`}>{value}</p>
        </div>
      </div>
       <p className="text-[0.8rem] text-text-tertiary mt-3 truncate" title={description}>{description}</p>
    </div>
  );
};

export default KpiCard;