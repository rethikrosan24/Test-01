import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { AssessmentCategory, AssessmentRecord } from '../types';
import { CATEGORY_META, CATEGORY_ORDER } from '../constants/assessment';
import { formatShortDate } from '../utils/dateUtils';
import { MonthlyBucket } from '../services/analyticsService';
import { useTheme } from '../context/ThemeContext';

/**
 * 1. Overall Burnout Risk Line Chart (interactive tap-to-inspect points)
 */
export function RiskLineChart({ assessments }: { assessments: AssessmentRecord[] }) {
  const { theme } = useTheme();
  const { width: screenW } = useWindowDimensions();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const ordered = [...assessments]
    .sort((a, b) => (a.assessmentDate > b.assessmentDate ? 1 : -1))
    .slice(-10);

  const width = Math.min(screenW - 68, 460);
  const height = 190;
  const padL = 32;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const xFor = (i: number) =>
    ordered.length <= 1 ? padL + chartW / 2 : padL + (i / (ordered.length - 1)) * chartW;
  const yFor = (score: number) => padT + ((100 - Math.min(100, Math.max(0, score))) / 100) * chartH;

  const linePath = ordered
    .map((item, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i)} ${yFor(item.overallScore)}`)
    .join(' ');

  const areaPath =
    ordered.length >= 2
      ? `${linePath} L ${xFor(ordered.length - 1)} ${padT + chartH} L ${xFor(0)} ${padT + chartH} Z`
      : '';

  const active = selectedIdx !== null ? ordered[selectedIdx] : ordered[ordered.length - 1];

  return (
    <View>
      {active ? (
        <View style={[styles.tooltip, { backgroundColor: theme.colors.surfaceAlt }]}>
          <Text style={[styles.tooltipDate, { color: theme.colors.textSecondary }]}>
            {formatShortDate(active.assessmentDate)}
          </Text>
          <Text style={[styles.tooltipScore, { color: theme.colors.primary }]}>
            {active.overallScore}/100 risk indicator
          </Text>
        </View>
      ) : null}

      <Svg width={width} height={height}>
        <Defs>
          <SvgGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={theme.colors.primary} stopOpacity="0.28" />
            <Stop offset="100%" stopColor={theme.colors.primary} stopOpacity="0.01" />
          </SvgGradient>
        </Defs>
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = yFor(tick);
          return (
            <G key={tick}>
              <Line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke={theme.colors.border}
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <SvgText
                x={padL - 6}
                y={y + 4}
                fontSize="10"
                fill={theme.colors.textSecondary}
                textAnchor="end"
              >
                {tick}
              </SvgText>
            </G>
          );
        })}

        {areaPath ? <Path d={areaPath} fill="url(#lineAreaGrad)" /> : null}
        {ordered.length >= 2 ? (
          <Path
            d={linePath}
            stroke={theme.colors.primary}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : null}

        {ordered.map((item, i) => {
          const cx = xFor(i);
          const cy = yFor(item.overallScore);
          const isSelected = selectedIdx === i || (selectedIdx === null && i === ordered.length - 1);
          return (
            <G key={item.id}>
              <Circle
                cx={cx}
                cy={cy}
                r={isSelected ? 8 : 5}
                fill={isSelected ? theme.colors.accent : theme.colors.primary}
                stroke="#FFFFFF"
                strokeWidth="2.5"
                onPress={() => setSelectedIdx(i)}
              />
              <SvgText
                x={cx}
                y={height - 10}
                fontSize="9"
                fill={theme.colors.textSecondary}
                textAnchor="middle"
              >
                {formatShortDate(item.assessmentDate)}
              </SvgText>
            </G>
          );
        })}
      </Svg>

      {ordered.length > 1 ? (
        <View style={styles.tapRow}>
          {ordered.map((item, i) => (
            <Pressable
              key={item.id}
              onPress={() => setSelectedIdx(i)}
              style={[
                styles.tapChip,
                {
                  backgroundColor:
                    selectedIdx === i ? theme.colors.primary : theme.colors.surfaceAlt,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '600',
                  color: selectedIdx === i ? '#FFFFFF' : theme.colors.textSecondary,
                }}
              >
                {item.overallScore}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/**
 * 2. Four-Factor Comparison Bar Chart
 */
export function FactorBarChart({
  scores,
}: {
  scores: Record<AssessmentCategory, number>;
}) {
  const { theme } = useTheme();
  return (
    <View style={styles.factorWrap}>
      {CATEGORY_ORDER.map((cat) => {
        const meta = CATEGORY_META[cat];
        const value = Math.min(100, Math.max(0, Math.round(scores[cat])));
        return (
          <View key={cat} style={styles.factorRow}>
            <View style={styles.factorHeader}>
              <Text style={[styles.factorLabel, { color: theme.colors.text }]}>{meta.label}</Text>
              <Text style={[styles.factorVal, { color: meta.color }]}>{value}/100</Text>
            </View>
            <View style={[styles.barTrack, { backgroundColor: theme.colors.surfaceAlt }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${value}%`, backgroundColor: meta.color },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

/**
 * 3. Month-wise Trend Chart (Jan–Dec using real assessment averages)
 */
export function MonthlyBarChart({
  buckets,
  selectedMonth,
  onSelectMonth,
}: {
  buckets: MonthlyBucket[];
  selectedMonth: number | null;
  onSelectMonth: (monthIndex: number) => void;
}) {
  const { theme } = useTheme();
  const { width: screenW } = useWindowDimensions();
  const width = Math.min(screenW - 68, 480);
  const height = 165;
  const padB = 26;
  const padT = 18;
  const chartH = height - padB - padT;
  const colW = width / 12;
  const barW = Math.max(10, colW * 0.56);

  return (
    <View>
      <Svg width={width} height={height}>
        {buckets.map((bucket, idx) => {
          const val = bucket.averageScore ?? 0;
          const barH = bucket.averageScore !== null ? Math.max(8, (val / 100) * chartH) : 4;
          const x = idx * colW + (colW - barW) / 2;
          const y = padT + chartH - barH;
          const isSelected = selectedMonth === idx;
          const fill =
            bucket.averageScore === null
              ? theme.colors.surfaceAlt
              : isSelected
                ? theme.colors.accent
                : theme.colors.primary;

          return (
            <G key={bucket.label} onPress={() => onSelectMonth(idx)}>
              <Rect x={x} y={y} width={barW} height={barH} rx={barW / 2} fill={fill} />
              {bucket.averageScore !== null ? (
                <SvgText
                  x={x + barW / 2}
                  y={y - 5}
                  fontSize="9"
                  fontWeight="700"
                  fill={theme.colors.text}
                  textAnchor="middle"
                >
                  {val}
                </SvgText>
              ) : null}
              <SvgText
                x={x + barW / 2}
                y={height - 8}
                fontSize="9"
                fontWeight={isSelected ? '700' : '500'}
                fill={isSelected ? theme.colors.primary : theme.colors.textSecondary}
                textAnchor="middle"
              >
                {bucket.label.charAt(0)}
              </SvgText>
            </G>
          );
        })}
      </Svg>
      <View style={styles.monthChipRow}>
        {buckets.map((b) => (
          <Pressable
            key={b.monthIndex}
            onPress={() => onSelectMonth(b.monthIndex)}
            style={[
              styles.monthTinyBtn,
              selectedMonth === b.monthIndex && { backgroundColor: theme.colors.primaryLight },
            ]}
          >
            <Text
              style={{
                fontSize: 9,
                fontWeight: selectedMonth === b.monthIndex ? '700' : '500',
                color:
                  selectedMonth === b.monthIndex
                    ? theme.colors.primary
                    : b.count > 0
                      ? theme.colors.text
                      : theme.colors.textSecondary,
              }}
            >
              {b.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/**
 * 4. Category-wise Distribution Donut Chart
 */
export function CategoryDonutChart({
  scores,
}: {
  scores: Record<AssessmentCategory, number>;
}) {
  const { theme } = useTheme();
  const total = CATEGORY_ORDER.reduce((sum, cat) => sum + Math.max(0, scores[cat]), 0);
  const size = 136;
  const strokeWidth = 18;
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;

  let cumulative = 0;

  return (
    <View style={styles.donutRow}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={theme.colors.surfaceAlt}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {total > 0
            ? CATEGORY_ORDER.map((cat) => {
                const val = Math.max(0, scores[cat]);
                const frac = val / total;
                const dash = frac * circ;
                const offset = -cumulative * circ;
                cumulative += frac;
                return (
                  <Circle
                    key={cat}
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    stroke={CATEGORY_META[cat].color}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={`${dash} ${circ - dash}`}
                    strokeDashoffset={offset}
                    rotation="-90"
                    origin={`${size / 2}, ${size / 2}`}
                  />
                );
              })
            : null}
        </Svg>
        <View style={styles.donutCenter}>
          <Text style={[styles.donutTotal, { color: theme.colors.text }]}>
            {Math.round(total / 4)}
          </Text>
          <Text style={[styles.donutSub, { color: theme.colors.textSecondary }]}>avg risk</Text>
        </View>
      </View>

      <View style={styles.legend}>
        {CATEGORY_ORDER.map((cat) => {
          const meta = CATEGORY_META[cat];
          const pct = total > 0 ? Math.round((Math.max(0, scores[cat]) / total) * 100) : 0;
          return (
            <View key={cat} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: meta.color }]} />
              <Text style={[styles.legendLabel, { color: theme.colors.text }]}>{meta.label}</Text>
              <Text style={[styles.legendPct, { color: theme.colors.textSecondary }]}>{pct}%</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/**
 * 5. Weekly Improvement Delta Chart (compares latest vs previous assessment)
 */
export function WeeklyDeltaChart({
  current,
  previous,
}: {
  current: AssessmentRecord;
  previous: AssessmentRecord;
}) {
  const { theme } = useTheme();
  return (
    <View style={styles.factorWrap}>
      {CATEGORY_ORDER.map((cat) => {
        const meta = CATEGORY_META[cat];
        const currVal = current.categoryScores[cat];
        const prevVal = previous.categoryScores[cat];
        const delta = currVal - prevVal;
        const deltaColor =
          delta < 0
            ? theme.colors.success
            : delta > 0
              ? theme.colors.danger
              : theme.colors.textSecondary;
        const deltaLabel = delta < 0 ? `${delta} pts` : delta > 0 ? `+${delta} pts` : '0 pts';

        return (
          <View key={cat} style={styles.deltaRow}>
            <Text style={[styles.deltaLabel, { color: theme.colors.text }]}>{meta.label}</Text>
            <View style={styles.deltaBars}>
              <View style={[styles.miniTrack, { backgroundColor: theme.colors.surfaceAlt }]}>
                <View
                  style={[
                    styles.miniFill,
                    { width: `${prevVal}%`, backgroundColor: theme.colors.textSecondary + '66' },
                  ]}
                />
              </View>
              <View style={[styles.miniTrack, { backgroundColor: theme.colors.surfaceAlt }]}>
                <View
                  style={[
                    styles.miniFill,
                    { width: `${currVal}%`, backgroundColor: meta.color },
                  ]}
                />
              </View>
            </View>
            <Text style={[styles.deltaValue, { color: deltaColor }]}>{deltaLabel}</Text>
          </View>
        );
      })}
      <Text style={[styles.deltaNote, { color: theme.colors.textSecondary }]}>
        Top bar: {formatShortDate(previous.assessmentDate)} • Bottom bar:{' '}
        {formatShortDate(current.assessmentDate)} (lower score = lower risk)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tooltip: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  tooltipDate: {
    fontSize: 12,
    fontWeight: '600',
  },
  tooltipScore: {
    fontSize: 12,
    fontWeight: '700',
  },
  tapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  tapChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  factorWrap: {
    gap: 12,
  },
  factorRow: {
    gap: 6,
  },
  factorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  factorLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  factorVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  barTrack: {
    height: 11,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: 11,
    borderRadius: 999,
  },
  monthChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 8,
  },
  monthTinyBtn: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  donutTotal: {
    fontSize: 22,
    fontWeight: '800',
  },
  donutSub: {
    fontSize: 11,
  },
  legend: {
    flex: 1,
    gap: 9,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  legendPct: {
    fontSize: 12,
    fontWeight: '600',
  },
  deltaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  deltaLabel: {
    width: 66,
    fontSize: 12,
    fontWeight: '600',
  },
  deltaBars: {
    flex: 1,
    gap: 4,
  },
  miniTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  miniFill: {
    height: 6,
    borderRadius: 999,
  },
  deltaValue: {
    width: 56,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '700',
  },
  deltaNote: {
    fontSize: 11,
    marginTop: 4,
  },
});
