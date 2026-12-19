import portraitSrc from '../assets/real/portrait.webp';
import skillgateLandingSrc from '../assets/real/skillgate-landing.webp';
import skillgateDashboardSrc from '../assets/real/skillgate-dashboard.webp';
import skillgateAssessmentMcqSrc from '../assets/real/skillgate-assessment-mcq.webp';
import skillgateResultSrc from '../assets/real/skillgate-result.webp';
import skillgateRoadmapSrc from '../assets/real/skillgate-roadmap.webp';
import costtrackLandingSrc from '../assets/real/costtrack-landing.webp';
import costtrackProductsSrc from '../assets/real/costtrack-products.webp';
import costtrackAnalyticsSrc from '../assets/real/costtrack-analytics.webp';
import costtrackAlertsSrc from '../assets/real/costtrack-alerts.webp';

export const portrait = {
  src: portraitSrc,
  alt: 'Portrait of Syed Shariq',
  w: 941,
  h: 1671,
};

export const projectCards = [
  { id: 'skillgate-dashboard', src: skillgateDashboardSrc, alt: '', w: 1600, h: 564 },
  { id: 'skillgate-result', src: skillgateResultSrc, alt: '', w: 1600, h: 737 },
  { id: 'skillgate-assessment', src: skillgateAssessmentMcqSrc, alt: '', w: 1600, h: 747 },
  { id: 'costtrack-landing', src: costtrackLandingSrc, alt: '', w: 1440, h: 900 },
  { id: 'costtrack-analytics', src: costtrackAnalyticsSrc, alt: '', w: 1440, h: 900 },
];

export const gallery = {
  skillgate: [
    {
      id: 'skillgate-landing',
      src: skillgateLandingSrc,
      caption: 'Landing page',
      w: 1600,
      h: 675,
    },
    {
      id: 'skillgate-dashboard',
      src: skillgateDashboardSrc,
      caption: 'Recruiter dashboard',
      w: 1600,
      h: 564,
    },
    {
      id: 'skillgate-assessment-mcq',
      src: skillgateAssessmentMcqSrc,
      caption: 'Timed assessment',
      w: 1600,
      h: 747,
    },
    {
      id: 'skillgate-result',
      src: skillgateResultSrc,
      caption: 'AI-scored result with skill passport',
      w: 1600,
      h: 737,
    },
    {
      id: 'skillgate-roadmap',
      src: skillgateRoadmapSrc,
      caption: 'Personalised 7-day growth roadmap',
      w: 1600,
      h: 750,
    },
  ],
  costtrack: [
    {
      id: 'costtrack-landing',
      src: costtrackLandingSrc,
      caption: 'Landing page',
      w: 1440,
      h: 900,
    },
    {
      id: 'costtrack-products',
      src: costtrackProductsSrc,
      caption: 'Tracked products (demo data)',
      w: 1440,
      h: 900,
    },
    {
      id: 'costtrack-analytics',
      src: costtrackAnalyticsSrc,
      caption: 'Price history analytics (demo data)',
      w: 1440,
      h: 900,
    },
    {
      id: 'costtrack-alerts',
      src: costtrackAlertsSrc,
      caption: 'Price alerts (demo data)',
      w: 1440,
      h: 900,
    },
  ],
};
