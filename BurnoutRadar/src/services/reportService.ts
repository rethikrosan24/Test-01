import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Platform, Share } from 'react-native';
import {
  AssessmentRecord,
  MonthlyReportSummary,
  MoodEntry,
  RecommendationItem,
  UserProfile,
} from '../types';
import { CATEGORY_META, WELLNESS_DISCLAIMER } from '../constants/assessment';
import { getRiskLevel, getRiskMeta } from '../utils/scoringUtils';
import { formatReadableDate } from '../utils/dateUtils';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildReportHtml(summary: MonthlyReportSummary, user: UserProfile): string {
  const avgScore = summary.averageScore ?? 0;
  const riskMeta = getRiskMeta(getRiskLevel(avgScore));

  const categoryRows = summary.categoryAverages
    ? (['workload', 'sleep', 'control', 'recovery'] as const)
        .map((cat) => {
          const val = summary.categoryAverages![cat];
          const meta = CATEGORY_META[cat];
          return `
            <div style="margin-bottom: 12px;">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                <strong>${meta.label}</strong>
                <span>${val}/100</span>
              </div>
              <div style="height:10px;background:#F0ECFE;border-radius:999px;overflow:hidden;">
                <div style="height:10px;width:${val}%;background:${meta.color};border-radius:999px;"></div>
              </div>
            </div>`;
        })
        .join('')
    : '<p style="color:#85849A;font-size:13px;">No assessments recorded in this period.</p>';

  const assessmentRows = summary.assessments
    .map((a) => {
      const rm = getRiskMeta(a.riskLevel);
      return `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #EEEAF9;">${formatReadableDate(a.assessmentDate)}</td>
          <td style="padding:8px;border-bottom:1px solid #EEEAF9;font-weight:600;">${a.overallScore}/100</td>
          <td style="padding:8px;border-bottom:1px solid #EEEAF9;color:${rm.color};font-weight:600;">${rm.label}</td>
          <td style="padding:8px;border-bottom:1px solid #EEEAF9;">${a.categoryScores.workload}</td>
          <td style="padding:8px;border-bottom:1px solid #EEEAF9;">${a.categoryScores.sleep}</td>
          <td style="padding:8px;border-bottom:1px solid #EEEAF9;">${a.categoryScores.control}</td>
          <td style="padding:8px;border-bottom:1px solid #EEEAF9;">${a.categoryScores.recovery}</td>
        </tr>`;
    })
    .join('');

  const obsHtml = summary.observations
    .map((o) => `<li style="margin-bottom:6px;line-height:1.5;">${escapeHtml(o)}</li>`)
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>BurnoutRadar Wellness Report</title>
      </head>
      <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#25243A;background:#FFFFFF;padding:28px;margin:0;">
        <div style="background:linear-gradient(135deg,#6956D8,#36B8A5);color:#FFFFFF;padding:24px;border-radius:18px;margin-bottom:22px;">
          <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9;">BurnoutRadar • Personal Wellness Report</div>
          <h1 style="margin:6px 0 4px 0;font-size:24px;">${escapeHtml(summary.periodLabel)}</h1>
          <div style="font-size:13px;opacity:0.92;">Prepared for ${escapeHtml(user.fullName)}${user.jobRole ? ` • ${escapeHtml(user.jobRole)}` : ''}</div>
          <div style="font-size:11px;opacity:0.8;margin-top:6px;">Generated ${formatReadableDate(summary.generatedAt)}</div>
        </div>

        <div style="display:flex;gap:12px;margin-bottom:20px;">
          <div style="flex:1;background:#F7F5FF;border:1px solid #E6E1F7;border-radius:14px;padding:14px;">
            <div style="font-size:11px;color:#85849A;text-transform:uppercase;">Avg Indicator</div>
            <div style="font-size:24px;font-weight:800;color:${summary.averageScore !== null ? riskMeta.color : '#85849A'};margin-top:4px;">
              ${summary.averageScore !== null ? `${summary.averageScore}/100` : '—'}
            </div>
            <div style="font-size:12px;color:#85849A;">${summary.averageScore !== null ? riskMeta.label : 'No data'}</div>
          </div>
          <div style="flex:1;background:#F7F5FF;border:1px solid #E6E1F7;border-radius:14px;padding:14px;">
            <div style="font-size:11px;color:#85849A;text-transform:uppercase;">Check-ins</div>
            <div style="font-size:24px;font-weight:800;color:#6956D8;margin-top:4px;">${summary.totalAssessments}</div>
            <div style="font-size:12px;color:#85849A;">Completed</div>
          </div>
          <div style="flex:1;background:#F7F5FF;border:1px solid #E6E1F7;border-radius:14px;padding:14px;">
            <div style="font-size:11px;color:#85849A;text-transform:uppercase;">Actions Done</div>
            <div style="font-size:24px;font-weight:800;color:#36B8A5;margin-top:4px;">${summary.completedActionsCount}</div>
            <div style="font-size:12px;color:#85849A;">Boundary steps</div>
          </div>
        </div>

        <div style="background:#FFFFFF;border:1px solid #E6E1F7;border-radius:14px;padding:18px;margin-bottom:20px;">
          <h2 style="font-size:16px;margin:0 0 12px 0;color:#25243A;">Four-Factor Averages</h2>
          ${categoryRows}
        </div>

        <div style="background:#F7F5FF;border:1px solid #E6E1F7;border-radius:14px;padding:18px;margin-bottom:20px;">
          <h2 style="font-size:16px;margin:0 0 10px 0;color:#25243A;">Personalized Observations</h2>
          <ul style="padding-left:18px;margin:0;font-size:13px;color:#25243A;">
            ${obsHtml}
          </ul>
        </div>

        ${
          summary.assessments.length > 0
            ? `<div style="margin-bottom:20px;">
                 <h2 style="font-size:16px;margin:0 0 10px 0;">Weekly Check-in Log</h2>
                 <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;">
                   <thead>
                     <tr style="background:#F0ECFE;">
                       <th style="padding:8px;">Date</th>
                       <th style="padding:8px;">Overall</th>
                       <th style="padding:8px;">Status</th>
                       <th style="padding:8px;">Work</th>
                       <th style="padding:8px;">Sleep</th>
                       <th style="padding:8px;">Control</th>
                       <th style="padding:8px;">Recovery</th>
                     </tr>
                   </thead>
                   <tbody>${assessmentRows}</tbody>
                 </table>
               </div>`
            : ''
        }

        <div style="border-top:1px solid #E6E1F7;padding-top:14px;font-size:11px;color:#85849A;line-height:1.5;">
          <strong>Privacy & Disclaimer:</strong> ${escapeHtml(WELLNESS_DISCLAIMER)} Personal journal reflections are strictly private and excluded from this report.
        </div>
      </body>
    </html>
  `;
}

export const reportService = {
  async exportPdf(summary: MonthlyReportSummary, user: UserProfile): Promise<{ uri?: string; message: string }> {
    const html = buildReportHtml(summary, user);
    if (Platform.OS === 'web') {
      await Print.printAsync({ html });
      return { message: 'Opened print / Save as PDF dialog.' };
    }
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `BurnoutRadar Report – ${summary.periodLabel}`,
        UTI: 'com.adobe.pdf',
      });
    }
    return { uri, message: 'PDF wellness report created successfully.' };
  },

  async shareTextSummary(summary: MonthlyReportSummary): Promise<void> {
    const lines = [
      `BurnoutRadar Wellness Report — ${summary.periodLabel}`,
      `Completed Check-ins: ${summary.totalAssessments}`,
      summary.averageScore !== null ? `Average Risk Indicator: ${summary.averageScore}/100` : 'No assessments recorded.',
      summary.highestRiskCategory
        ? `Main Focus Area: ${CATEGORY_META[summary.highestRiskCategory].label}`
        : '',
      `Completed Actions: ${summary.completedActionsCount}`,
      '',
      'Note: Self-reported wellness indicator, not a medical diagnosis.',
    ].filter(Boolean);
    await Share.share({ message: lines.join('\n') });
  },

  async exportPersonalDataJson(payload: {
    user: UserProfile;
    assessments: AssessmentRecord[];
    recommendations: RecommendationItem[];
    moods: MoodEntry[];
  }): Promise<string> {
    const json = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        disclaimer: WELLNESS_DISCLAIMER,
        ...payload,
      },
      null,
      2
    );
    if (Platform.OS === 'web') {
      await Share.share({ message: json });
      return 'Prepared personal data export.';
    }
    const docDir = (FileSystem as unknown as { documentDirectory?: string }).documentDirectory;
    if (docDir) {
      const path = `${docDir}burnoutradar-data-export.json`;
      await FileSystem.writeAsStringAsync(path, json, {
        encoding: 'utf8',
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: 'application/json' });
      }
      return path;
    }
    await Share.share({ message: json });
    return 'Shared JSON export.';
  },
};
