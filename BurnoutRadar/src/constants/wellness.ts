import { MoodType, WellnessTip } from '../types';

export const MOOD_OPTIONS: {
  key: MoodType;
  label: string;
  icon: string;
  color: string;
}[] = [
  { key: 'very_happy', label: 'Very Happy', icon: 'happy-outline', color: '#35B779' },
  { key: 'happy', label: 'Happy', icon: 'sunny-outline', color: '#36B8A5' },
  { key: 'neutral', label: 'Neutral', icon: 'remove-circle-outline', color: '#85849A' },
  { key: 'stressed', label: 'Stressed', icon: 'thunderstorm-outline', color: '#F2A93B' },
  { key: 'exhausted', label: 'Exhausted', icon: 'battery-dead-outline', color: '#E66B73' },
];

export const WELLNESS_TIPS: WellnessTip[] = [
  {
    id: 'tip-1',
    category: 'Stress management',
    title: 'Try a 60-second tension scan',
    body: 'Drop your shoulders, unclench your jaw, and take three slow exhales. Notice how quickly physical release quiets racing thoughts.',
    readTime: '1 min read',
  },
  {
    id: 'tip-2',
    category: 'Work-life balance',
    title: 'Create a closing ritual',
    body: 'Write down tomorrow’s single most important task before shutting your laptop. It tells your brain it is safe to stop planning.',
    readTime: '2 min read',
  },
  {
    id: 'tip-3',
    category: 'Sleep hygiene',
    title: 'Keep mornings bright and evenings warm',
    body: 'Ten minutes of natural daylight early in the day and dimmer lights an hour before bed help stabilize your sleep rhythm.',
    readTime: '2 min read',
  },
  {
    id: 'tip-4',
    category: 'Productivity',
    title: 'Batch low-focus messages',
    body: 'Checking chat and email at set windows reduces context switching and leaves more energy for meaningful work.',
    readTime: '2 min read',
  },
  {
    id: 'tip-5',
    category: 'Mindfulness',
    title: 'Anchor yourself with 4-4-6 breathing',
    body: 'A slightly longer exhale gently relaxes your nervous system. Try just four calm cycles between meetings.',
    readTime: '1 min read',
  },
  {
    id: 'tip-6',
    category: 'Healthy workplace habits',
    title: 'Protect a real lunch pause',
    body: 'Eating away from your desk—even for 20 minutes—restores attention far better than multitasking through a meal.',
    readTime: '2 min read',
  },
  {
    id: 'tip-7',
    category: 'Work-life balance',
    title: 'Use a gentle “not today” script',
    body: 'Try: “I’d love to help with this—would you prefer I pause X or pick this up on Thursday?” Clear trade-offs protect quality.',
    readTime: '1 min read',
  },
  {
    id: 'tip-8',
    category: 'Sleep hygiene',
    title: 'Park work thoughts on paper',
    body: 'Keep a small notebook beside your bed. If a task pops into your mind, capture it in five words and let it wait until morning.',
    readTime: '1 min read',
  },
  {
    id: 'tip-9',
    category: 'Stress management',
    title: 'Separate urgent from noisy',
    body: 'Not every notification deserves immediate action. Ask whether a message genuinely needs a response within the hour.',
    readTime: '2 min read',
  },
  {
    id: 'tip-10',
    category: 'Healthy workplace habits',
    title: 'Move for five minutes every hour',
    body: 'A quick stretch or hallway walk boosts circulation and reduces late-afternoon fatigue without losing momentum.',
    readTime: '1 min read',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Is BurnoutRadar a medical or diagnostic app?',
    a: 'No. BurnoutRadar is a personal wellness self-monitoring tool. Its scores and categories are application-defined indicators based solely on your self-reported weekly responses and do not diagnose, treat, or clinically predict burnout.',
  },
  {
    q: 'How is my burnout risk indicator calculated?',
    a: 'Each of the 16 weekly questions is normalized to a 0–100 risk value (positively worded items are reverse-scored so higher healthy frequency lowers risk). Each of the 4 categories is the average of its 4 questions, and the overall indicator is the average of the 4 categories.',
  },
  {
    q: 'Does my employer or manager see my data?',
    a: 'Never. Your assessments, moods, and private journal entries belong strictly to your account. Nothing is ever sent automatically. You only share a wellness report if you explicitly export and share it yourself.',
  },
  {
    q: 'Are my personal journal entries included in PDF reports?',
    a: 'No. Journal reflections remain completely private and are excluded from generated wellness reports by default.',
  },
  {
    q: 'Can I use BurnoutRadar offline?',
    a: 'Yes. Your account, weekly drafts, assessments, mood logs, and journal entries are saved locally on your device. When Supabase credentials are configured, records can also sync securely to your personal cloud account.',
  },
];
