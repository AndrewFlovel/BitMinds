
import { Campaign, Platform } from '../types';

// A more robust CSV parsing function to ensure data is extracted correctly.
const parseCSV = (csvText: string): Campaign[] => {
  // 1. Sanitize the entire text first
  let sanitizedText = csvText.trim();
  // Remove BOM character if present, which can interfere with header matching
  if (sanitizedText.charCodeAt(0) === 0xFEFF) {
    sanitizedText = sanitizedText.slice(1);
  }

  const lines = sanitizedText.split(/\r?\n/); // Handle both CRLF and LF line endings for cross-platform compatibility
  if (lines.length < 2) return [];

  const campaigns: Campaign[] = [];
  
  // Use a regex to split rows that respects quotes, for both header and data, ensuring consistent parsing
  const splitLine = (line: string) => line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
  
  // Helper to unquote and trim a field safely
  const cleanField = (field: string) => field.trim().replace(/^"|"$/g, '');

  const headerFields = splitLine(lines[0]);
  const header = headerFields.map(h => cleanField(h).toLowerCase());

  const columnMap: { [key: string]: number } = {
    influencer: header.indexOf('influencer'),
    platform: header.indexOf('platform'),
    views: header.indexOf('views'),
    likes: header.indexOf('likes'),
    shares: header.indexOf('shares'),
    timestamp: header.indexOf('timestamp'),
    link: header.indexOf('link'),
  };

  const requiredColumns = ['influencer', 'platform', 'views', 'likes', 'shares', 'timestamp', 'link'];
  for (const col of requiredColumns) {
    if (columnMap[col] === -1) {
      console.error(`CSV header is missing the required column: "${col}". Check the Google Sheet. Found headers: [${header.join(', ')}]`);
      return [];
    }
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') continue; // Skip empty lines

    const values = splitLine(line).map(cleanField);
    
    if (values.length < header.length || !values[columnMap.influencer]) {
      console.warn('Skipping malformed or empty row:', line);
      continue;
    }
    
    try {
        const campaign: Campaign = {
          influencer: values[columnMap.influencer],
          platform: values[columnMap.platform] as Platform,
          campaignId: `campaign-${i}-${values[columnMap.influencer]}`, // Synthetic ID as it's missing from the new sheet
          campaignName: '', // campaignName is missing from the new sheet
          // Sanitize numbers by removing commas before parsing to handle formats like "1,000,000"
          views: parseInt(values[columnMap.views]?.replace(/,/g, ''), 10) || 0,
          likes: parseInt(values[columnMap.likes]?.replace(/,/g, ''), 10) || 0,
          shares: parseInt(values[columnMap.shares]?.replace(/,/g, ''), 10) || 0,
          timestamp: values[columnMap.timestamp],
          link: values[columnMap.link],
        };
        campaigns.push(campaign);
    } catch (e) {
        console.error(`Error processing row ${i + 1}: "${line}"`, e);
    }
  }

  return campaigns;
};


export const getCampaignData = async (): Promise<Campaign[]> => {
  const sheetId = '1CI5Jict_RtcpCBzh0qgS3PyQ6wOOnUdXIBPverqNJeo';
  const sheetName = 'UNA SOLA';
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${sheetName}`;

  try {
    const response = await fetch(url, { cache: 'no-store' }); // Disable cache to get fresh data
    if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.statusText}`);
    }
    const csvText = await response.text();
    return parseCSV(csvText);
  } catch (error) {
    console.error('Failed to fetch or parse campaign data from Google Sheet:', error);
    return [];
  }
};

export const calculateEngagementRate = (likes: number, shares: number, views: number): number => {
  if (views === 0) return 0;
  return ((likes + shares) / views) * 100;
};

export const calculateViralityRate = (shares: number, views: number): number => {
  if (views === 0) return 0;
  return (shares / views) * 100;
};

export const calculateApprovalRatio = (likes: number, views: number): number => {
  if (views === 0) return 0;
  return (likes / views) * 100;
};
