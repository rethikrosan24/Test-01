import React from 'react';
import { View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient as SvgGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export function BrandLogo({ size = 72 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80">
      <Defs>
        <SvgGradient id="brLogoGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#6956D8" />
          <Stop offset="60%" stopColor="#8B7AF2" />
          <Stop offset="100%" stopColor="#36B8A5" />
        </SvgGradient>
      </Defs>
      <Rect x="4" y="4" width="72" height="72" rx="22" fill="url(#brLogoGrad)" />
      {/* Soft radar rings */}
      <Circle cx="40" cy="40" r="24" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2" fill="none" />
      <Circle cx="40" cy="40" r="15" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" fill="none" />
      {/* Calm pulse wave */}
      <Path
        d="M17 42 H27 L32 31 L39 50 L46 34 L51 42 H63"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Highlight dot */}
      <Circle cx="56" cy="24" r="4" fill="#36F0D6" />
    </Svg>
  );
}

export function WellnessHeroIllustration({ width = 280, height = 210 }: { width?: number; height?: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={width} height={height} viewBox="0 0 280 210">
        <Defs>
          <SvgGradient id="heroOrb1" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#A99AF5" stopOpacity="0.55" />
            <Stop offset="100%" stopColor="#6956D8" stopOpacity="0.18" />
          </SvgGradient>
          <SvgGradient id="heroOrb2" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#36B8A5" stopOpacity="0.45" />
            <Stop offset="100%" stopColor="#A99AF5" stopOpacity="0.15" />
          </SvgGradient>
          <SvgGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#36B8A5" />
            <Stop offset="100%" stopColor="#35B779" />
          </SvgGradient>
          <SvgGradient id="cardGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#F5F2FF" />
          </SvgGradient>
        </Defs>

        {/* Ambient pastel blobs */}
        <Circle cx="86" cy="96" r="68" fill="url(#heroOrb1)" />
        <Circle cx="196" cy="108" r="58" fill="url(#heroOrb2)" />
        <Ellipse cx="140" cy="186" rx="108" ry="12" fill="#6956D8" fillOpacity="0.09" />

        {/* Radar arc behind card */}
        <Circle cx="140" cy="104" r="78" stroke="#6956D8" strokeOpacity="0.15" strokeWidth="1.5" strokeDasharray="6 6" fill="none" />

        {/* Floating mini balance card */}
        <Rect x="72" y="42" width="136" height="122" rx="22" fill="url(#cardGrad)" stroke="#E6E1F7" strokeWidth="1.5" />
        {/* Sun / calm dot */}
        <Circle cx="140" cy="86" r="24" fill="#ECE8FF" />
        <Circle cx="140" cy="86" r="14" fill="#6956D8" />
        <Path
          d="M132 86 L138 92 L149 80"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Mini four-factor bars */}
        <Rect x="94" y="124" width="92" height="7" rx="3.5" fill="#ECE8FF" />
        <Rect x="94" y="124" width="66" height="7" rx="3.5" fill="#6956D8" />
        <Rect x="94" y="139" width="92" height="7" rx="3.5" fill="#E3F7F4" />
        <Rect x="94" y="139" width="76" height="7" rx="3.5" fill="#36B8A5" />

        {/* Floating botanical leaf left */}
        <Path
          d="M52 146 C34 128, 38 96, 66 86 C72 114, 68 138, 52 146 Z"
          fill="url(#leafGrad)"
          fillOpacity="0.9"
        />
        <Path d="M53 144 C56 122, 60 105, 65 89" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.8" fill="none" />

        {/* Floating pill badges */}
        <Circle cx="222" cy="64" r="16" fill="#FFFFFF" stroke="#E6E1F7" strokeWidth="1.2" />
        <Path d="M215 64 H219 L221 58 L224 70 L226 64 H229" stroke="#F2A93B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />

        <Circle cx="52" cy="56" r="12" fill="#A99AF5" fillOpacity="0.35" />
        <Circle cx="232" cy="142" r="10" fill="#36B8A5" fillOpacity="0.45" />
        <Circle cx="204" cy="36" r="5" fill="#F2A93B" />
      </Svg>
    </View>
  );
}
