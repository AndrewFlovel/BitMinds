// Fix: Import `ReactNode` to correctly type the `icon` property, which holds a React component.
import type { ReactNode } from 'react';

export enum Platform {
    Instagram = 'Instagram',
    TikTok = 'TikTok',
    Facebook = 'Facebook',
    All = 'All Platforms',
}

export interface Campaign {
    influencer: string;
    platform: Platform;
    campaignId: string;
    campaignName: string;
    views: number;
    likes: number;
    shares: number;
    timestamp: string;
    link: string;
}

export interface Kpi {
    label: string;
    value: string;
    description: string;
    // Fix: Replaced `JSX.Element` with `ReactNode` to resolve the "Cannot find namespace 'JSX'" error, as JSX types are not recognized in `.ts` files by default.
    icon: ReactNode;
}