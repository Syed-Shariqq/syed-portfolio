import portraitSrc from '../assets/placeholders/portrait.svg';
import skillgateDashboardSrc from '../assets/placeholders/skillgate-dashboard.svg';
import skillgateCandidateProfileSrc from '../assets/placeholders/skillgate-candidate-profile.svg';
import skillgateAssessmentMcqSrc from '../assets/placeholders/skillgate-assessment-mcq.svg';
import skillgateResultSrc from '../assets/placeholders/skillgate-result.svg';
import skillgateAssessmentSrc from '../assets/placeholders/skillgate-assessment.svg';
import skillgateRoadmapSrc from '../assets/placeholders/skillgate-roadmap.svg';
import skillgateLandingSrc from '../assets/placeholders/skillgate-landing.svg';
import costtrackLandingSrc from '../assets/placeholders/costtrack-landing.svg';
import costtrackProductsSrc from '../assets/placeholders/costtrack-products.svg';
import costtrackAnalyticsSrc from '../assets/placeholders/costtrack-analytics.svg';
import costtrackAlertsSrc from '../assets/placeholders/costtrack-alerts.svg';

export const portrait = {
  src: portraitSrc,
  alt: 'Portrait of Syed Shariq',
  w: 1600,
  h: 2000,
};

export const projectCards = [
  { id: 'skillgate-dashboard', src: skillgateDashboardSrc, alt: '', w: 1600, h: 1000 },
  { id: 'skillgate-result', src: skillgateResultSrc, alt: '', w: 1600, h: 1000 },
  { id: 'skillgate-assessment', src: skillgateAssessmentSrc, alt: '', w: 1600, h: 1000 },
  { id: 'costtrack-landing', src: costtrackLandingSrc, alt: '', w: 1600, h: 1000 },
  { id: 'costtrack-analytics', src: costtrackAnalyticsSrc, alt: '', w: 1600, h: 1000 },
];

export const gallery = {
  skillgate: [
    {
      id: 'skillgate-dashboard',
      src: skillgateDashboardSrc,
      caption: 'Recruiter dashboard',
      w: 1600,
      h: 1000,
    },
    {
      id: 'skillgate-candidate-profile',
      src: skillgateCandidateProfileSrc,
      caption: 'Candidate profile with integrity signals',
      w: 1600,
      h: 1000,
    },
    {
      id: 'skillgate-assessment-mcq',
      src: skillgateAssessmentMcqSrc,
      caption: 'Timed assessment',
      w: 1600,
      h: 1000,
    },
    {
      id: 'skillgate-result',
      src: skillgateResultSrc,
      caption: 'AI-scored result with skill passport',
      w: 1600,
      h: 1000,
    },
    {
      id: 'skillgate-roadmap',
      src: skillgateRoadmapSrc,
      caption: 'Personalised 7-day growth roadmap',
      w: 1600,
      h: 1000,
    },
    {
      id: 'skillgate-landing',
      src: skillgateLandingSrc,
      caption: 'Landing page',
      w: 1600,
      h: 1000,
    },
  ],
  costtrack: [
    {
      id: 'costtrack-landing',
      src: costtrackLandingSrc,
      caption: 'Landing page',
      w: 1600,
      h: 1000,
    },
    {
      id: 'costtrack-products',
      src: costtrackProductsSrc,
      caption: 'Tracked products',
      w: 1600,
      h: 1000,
    },
    {
      id: 'costtrack-analytics',
      src: costtrackAnalyticsSrc,
      caption: 'Price history analytics',
      w: 1600,
      h: 1000,
    },
    {
      id: 'costtrack-alerts',
      src: costtrackAlertsSrc,
      caption: 'Email alerts',
      w: 1600,
      h: 1000,
    },
  ],
};
