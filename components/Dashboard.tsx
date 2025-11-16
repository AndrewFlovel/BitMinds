
import React, { useState, useEffect, useMemo } from 'react';
import { Campaign, Platform, Kpi } from '../types';
import { getCampaignData, calculateEngagementRate } from '../services/campaignService';
import KpiCard from './KpiCard';
import PlatformFilter from './PlatformFilter';
import PerformanceChart from './PerformanceChart';
import CampaignsTable from './CampaignsTable';
import InfluencerSearch from './InfluencerSearch';

const EyeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>;
const HeartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const ShareIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>;
const ZapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2z"></polygon></svg>;


const Dashboard: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>(Platform.All);
  const [selectedCampaign, setSelectedCampaign] = useState<string>('All');
  const [selectedInfluencer, setSelectedInfluencer] = useState<string>('All');
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showTable, setShowTable] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const data = await getCampaignData();
      setCampaigns(data);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const campaignNames = useMemo(() => {
    return ['All', ...Array.from(new Set(campaigns.map(c => c.campaignName).filter(Boolean)))];
  }, [campaigns]);

  const influencerNames = useMemo(() => {
    return ['All', ...Array.from(new Set(campaigns.map(c => c.influencer)))];
  }, [campaigns]);
  
  const availableMonths = useMemo(() => {
    const monthMap = new Map<string, Date>();

    campaigns.forEach(c => {
        try {
            const date = new Date(c.timestamp);
            if (!isNaN(date.getTime())) {
                const key = `${date.getFullYear()}-${date.getMonth()}`;
                if (!monthMap.has(key)) {
                    monthMap.set(key, date);
                }
            }
        } catch (e) {
            console.warn(`Invalid timestamp: ${c.timestamp}`);
        }
    });

    const sortedDates = Array.from(monthMap.values()).sort((a, b) => b.getTime() - a.getTime());

    const formattedMonths = sortedDates.map(date => {
        const monthName = date.toLocaleString('es-ES', { month: 'long' });
        const year = date.getFullYear();
        return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;
    });

    return ['All', ...formattedMonths];
  }, [campaigns]);
  
  useEffect(() => {
    // Set default month to the latest one available after data loads
    if (availableMonths.length > 1) {
        setSelectedMonth(availableMonths[1]); // [0] is 'All', [1] is the most recent
    }
  }, [availableMonths]);

  const getMonthYearString = (timestamp: string): string | null => {
    try {
        const date = new Date(timestamp);
        if (isNaN(date.getTime())) return null;
        const monthName = date.toLocaleString('es-ES', { month: 'long' });
        const year = date.getFullYear();
        return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;
    } catch {
        return null;
    }
  };

  useEffect(() => {
    const result = campaigns.filter(c => {
      const platformMatch = selectedPlatform === Platform.All || c.platform === selectedPlatform;
      const campaignMatch = selectedCampaign === 'All' || c.campaignName === selectedCampaign;
      const influencerMatch = selectedInfluencer === 'All' || c.influencer === selectedInfluencer;
      const monthMatch = selectedMonth === 'All' || getMonthYearString(c.timestamp) === selectedMonth;
      return platformMatch && campaignMatch && influencerMatch && monthMatch;
    });
    setFilteredCampaigns(result);
  }, [campaigns, selectedPlatform, selectedCampaign, selectedInfluencer, selectedMonth]);


  const handlePlatformSelect = (platform: Platform) => {
    setSelectedPlatform(platform);
  };
  
  const handleCampaignSelect = (campaignName: string) => {
    setSelectedCampaign(campaignName);
  };

  const handleMonthSelect = (month: string) => {
    setSelectedMonth(month);
  };
  
  const handleInfluencerSelect = (influencerName: string) => {
    setSelectedInfluencer(influencerName);
  };

  const formatNumber = (num: number): string => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return num.toString();
  };

  const kpis = useMemo<Kpi[]>(() => {
    if (filteredCampaigns.length === 0) return [
      { label: 'Total Views', value: '0', description: 'Total de visualizaciones.', icon: <EyeIcon /> },
      { label: 'Total Likes', value: '0', description: 'Total de "Me gusta".', icon: <HeartIcon /> },
      { label: 'Total Shares', value: '0', description: 'Total de compartidos.', icon: <ShareIcon /> },
      { label: 'Tasa de Engagement', value: '0.00%', description: 'Interacción de la audiencia.', icon: <ZapIcon /> },
    ];

    const totalViews = filteredCampaigns.reduce((sum, c) => sum + c.views, 0);
    const totalLikes = filteredCampaigns.reduce((sum, c) => sum + c.likes, 0);
    const totalShares = filteredCampaigns.reduce((sum, c) => sum + c.shares, 0);
    const avgEngagementRate = calculateEngagementRate(totalLikes, totalShares, totalViews);

    return [
      {
        label: 'Total Views',
        value: formatNumber(totalViews),
        description: 'Total de visualizaciones en todas las campañas.',
        icon: <EyeIcon />,
      },
      {
        label: 'Total Likes',
        value: formatNumber(totalLikes),
        description: 'Total de "Me gusta" acumulados.',
        icon: <HeartIcon />,
      },
      {
        label: 'Total Shares',
        value: formatNumber(totalShares),
        description: 'Número total de veces que se compartió el contenido.',
        icon: <ShareIcon />,
      },
      {
        label: 'Tasa de Engagement',
        value: `${avgEngagementRate.toFixed(2)}%`,
        description: '(Likes + Shares) / Views. Mide la interacción de la audiencia.',
        icon: <ZapIcon />,
      },
    ];
  }, [filteredCampaigns]);
  
  if (isLoading) {
    return <div className="text-center py-10 text-text-secondary">Cargando datos...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-[2.5rem] font-extrabold text-brand-primary-dark">Hola Equipo de Marketing, este es tu resumen de hoy.</h2>
        <p className="text-[1.1rem] font-normal text-text-secondary mt-1">Analiza el rendimiento de tus campañas de influencers.</p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
        <PlatformFilter selectedPlatform={selectedPlatform} onSelectPlatform={handlePlatformSelect} />
        <div className="w-full sm:w-auto">
          <label htmlFor="campaign-filter" className="block text-[0.9rem] font-medium text-text-secondary mb-1">
            Filtrar por Campaña
          </label>
          <select
            id="campaign-filter"
            value={selectedCampaign}
            onChange={(e) => handleCampaignSelect(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-200 focus:outline-none focus:ring-brand-primary focus:border-brand-primary rounded-md shadow-sm bg-surface disabled:bg-gray-100 disabled:cursor-not-allowed"
            aria-label="Select campaign to filter by"
            disabled={campaignNames.length <= 1}
          >
            {campaignNames.length > 1 ? campaignNames.map((name) => (
              <option key={name} value={name}>
                {name === 'All' ? 'Todas las campañas' : name}
              </option>
            )) : (
              <option value="All">Sin datos sobre campañas</option>
            )}
          </select>
        </div>
        <div className="w-full sm:w-auto">
          <label htmlFor="month-filter" className="block text-[0.9rem] font-medium text-text-secondary mb-1">
            Filtrar por Mes
          </label>
          <select
              id="month-filter"
              value={selectedMonth}
              onChange={(e) => handleMonthSelect(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-200 focus:outline-none focus:ring-brand-primary focus:border-brand-primary rounded-md shadow-sm bg-surface"
              aria-label="Select month to filter by"
              disabled={availableMonths.length <= 1}
          >
              {availableMonths.length > 1 ? availableMonths.map((month) => (
                  <option key={month} value={month}>
                      {month === 'All' ? 'Todos los meses' : month}
                  </option>
              )) : (
                <option value="All">Sin datos de meses</option>
              )}
          </select>
        </div>
        <div className="w-full sm:w-auto">
          <InfluencerSearch
              allInfluencers={influencerNames}
              selectedInfluencer={selectedInfluencer}
              onSelectInfluencer={handleInfluencerSelect}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(kpi => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-surface p-6 rounded-lg border border-gray-200 shadow-sm">
           <h3 className="text-[1.5rem] font-bold text-brand-primary-dark mb-4">Rendimiento por Influencer</h3>
           <PerformanceChart data={filteredCampaigns} />
        </div>
        <div className="lg:col-span-2 p-6 bg-surface rounded-lg border border-gray-200 shadow-sm">
           <h3 className="text-[1.2rem] font-bold text-text-primary mb-4">KPIs Fundamentales</h3>
           <div className="space-y-4 text-[0.9rem]">
            <div>
              <h4 className="font-bold text-text-secondary"><span className="text-brand-primary">1. </span>Tasa de Engagement (Engagement Rate)</h4>
              <p className="text-text-tertiary mt-1">Fórmula: <code className="bg-gray-100 text-text-secondary px-1 rounded-sm">(Likes + Shares) / Views * 100</code>. Mide qué tan activamente la audiencia interactúa con el contenido. Una tasa alta indica contenido resonante.</p>
            </div>
             <div>
              <h4 className="font-bold text-text-secondary"><span className="text-brand-primary">2. </span>Tasa de Viralidad (Share Rate)</h4>
              <p className="text-text-tertiary mt-1">Fórmula: <code className="bg-gray-100 text-text-secondary px-1 rounded-sm">(Shares / Views) * 100</code>. Indica la propensión del contenido a ser compartido. Es clave para medir el alcance orgánico.</p>
            </div>
             <div>
              <h4 className="font-bold text-text-secondary"><span className="text-brand-primary">3. </span>Ratio de Aprobación (Like-to-View Ratio)</h4>
              <p className="text-text-tertiary mt-1">Fórmula: <code className="bg-gray-100 text-text-secondary px-1 rounded-sm">(Likes / Views) * 100</code>. Muestra la reacción positiva inmediata del público. Útil para evaluar la calidad y el atractivo inicial del post.</p>
            </div>
           </div>
        </div>
      </div>
      
      <div className="border-t border-gray-200 pt-6">
        <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-text-primary">Detalle de Campañas</h3>
            <button
                onClick={() => setShowTable(!showTable)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-brand-primary text-white hover:bg-brand-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary"
                aria-expanded={showTable}
            >
                {showTable ? 'Ocultar Detalle' : 'Mostrar Detalle'}
                {showTable ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                )}
            </button>
        </div>
        {showTable && (
          <div className="mt-4">
            <CampaignsTable campaigns={filteredCampaigns} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
