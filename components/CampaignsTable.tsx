import React from 'react';
import { Campaign } from '../types';
import { calculateEngagementRate, calculateViralityRate, calculateApprovalRatio } from '../services/campaignService';

interface CampaignsTableProps {
  campaigns: Campaign[];
}

const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>;

const CampaignsTable: React.FC<CampaignsTableProps> = ({ campaigns }) => {
  
  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(num);
  };
  
  const handleDownloadCSV = () => {
    if (campaigns.length === 0) return;
    
    const headers = [
      'Influencer',
      'Plataforma',
      'Vistas',
      'Likes',
      'Shares',
      'Tasa de Engagement (%)',
      'Tasa de Viralidad (%)',
      'Tasa de Aprobación (%)',
    ];

    const csvString = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

    const rows = campaigns.map(campaign => [
      csvString(campaign.influencer),
      csvString(campaign.platform),
      campaign.views,
      campaign.likes,
      campaign.shares,
      calculateEngagementRate(campaign.likes, campaign.shares, campaign.views).toFixed(2),
      calculateViralityRate(campaign.shares, campaign.views).toFixed(2),
      calculateApprovalRatio(campaign.likes, campaign.views).toFixed(2),
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'reporte_campañas.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="bg-surface rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-text-primary">Detalle de Campañas</h3>
            <button
                onClick={handleDownloadCSV}
                disabled={campaigns.length === 0}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors bg-surface text-text-secondary border border-gray-200 hover:bg-gray-100 hover:text-text-primary disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Download campaign data as CSV"
            >
                <DownloadIcon />
                Descargar CSV
            </button>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Influencer</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Views</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Likes</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Shares</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Engagement</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Viralidad</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Aprobación</th>
                    </tr>
                </thead>
                <tbody className="bg-surface divide-y divide-gray-200">
                    {campaigns.map((campaign) => {
                        const engagementRate = calculateEngagementRate(campaign.likes, campaign.shares, campaign.views);
                        const viralityRate = calculateViralityRate(campaign.shares, campaign.views);
                        const approvalRatio = calculateApprovalRatio(campaign.likes, campaign.views);
                        return (
                            <tr key={campaign.campaignId} className="hover:bg-gray-100 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">{campaign.influencer}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">{formatNumber(campaign.views)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">{formatNumber(campaign.likes)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">{formatNumber(campaign.shares)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-primary font-bold">
                                    {engagementRate.toFixed(2)}%
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-primary font-bold">
                                    {viralityRate.toFixed(2)}%
                                </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-brand-primary font-bold">
                                    {approvalRatio.toFixed(2)}%
                                </td>
                            </tr>
                        )
                    })}
                     {campaigns.length === 0 && (
                        <tr>
                            <td colSpan={7} className="text-center py-10 text-text-secondary">
                                No hay datos para la plataforma y/o campaña seleccionada.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default CampaignsTable;