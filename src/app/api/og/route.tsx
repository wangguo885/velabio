import { ImageResponse } from 'next/og';
import { decodeSharePayload, getTierLabel } from '@/lib/clinical/share';

export const runtime = 'edge';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query: Record<string, string> = {};
  searchParams.forEach((v, k) => {
    query[k] = v;
  });

  const isCustomShare = searchParams.has('bio') || searchParams.has('age');
  const payload = decodeSharePayload({ ...query, lang: 'en' });
  const deltaSign = payload.delta > 0 ? '+' : '';
  const deltaColor =
    payload.delta <= -1 ? '#0E7A5F' : payload.delta <= 2 ? '#B45309' : '#B91C1C';
  const tierLabel = getTierLabel(payload.tier, 'en');

  const bars = [
    { label: 'Metabolic', score: payload.scores.m },
    { label: 'Inflammatory', score: payload.scores.i },
    { label: 'Cardio', score: payload.scores.c },
    { label: 'Blood', score: payload.scores.h },
    { label: 'Hepatorenal', score: payload.scores.r },
  ];

  // Pure Flexbox layout for Satori compatibility (zero CSS grid, English clinical text)
  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#F7F5F0',
          padding: '54px 64px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: '#141615',
          border: '12px solid #141615',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: '#141615',
                color: '#F7F5F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                fontWeight: 700,
              }}
            >
              V
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em' }}>
                VelaBio
              </span>
              <span style={{ fontSize: '14px', color: '#5F6662' }}>
                Clinical Blood Age & Longevity OS
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 20px',
              borderRadius: '999px',
              border: '1.5px solid #D8D3C7',
              backgroundColor: '#FFFFFF',
              fontSize: '15px',
              color: '#0E7A5F',
              fontWeight: 600,
            }}
          >
            100% On-Device Privacy • Zero Raw Lab Upload
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '40px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: '58%' }}>
            <span
              style={{
                fontSize: '16px',
                textTransform: 'uppercase',
                letterSpacing: '0.16em',
                color: '#9A7B4F',
                fontWeight: 700,
                marginBottom: '12px',
              }}
            >
              {isCustomShare ? 'Biological Age Scorecard' : 'Peer-Reviewed Blood Aging Engine'}
            </span>
            {isCustomShare ? (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '20px' }}>
                <span style={{ fontSize: '112px', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.04em' }}>
                  {payload.bio.toFixed(1)}
                </span>
                <span style={{ fontSize: '28px', color: '#5F6662', fontWeight: 500 }}>
                  yrs PhenoAge
                </span>
              </div>
            ) : (
              <span style={{ fontSize: '58px', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em' }}>
                Your labs said Normal. Science tells the real age.
              </span>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '20px' }}>
              {isCustomShare ? (
                <>
                  <div
                    style={{
                      display: 'flex',
                      padding: '8px 18px',
                      borderRadius: '999px',
                      backgroundColor: deltaColor,
                      color: '#FFFFFF',
                      fontSize: '20px',
                      fontWeight: 700,
                    }}
                  >
                    {deltaSign}
                    {payload.delta.toFixed(1)} yrs vs Age {payload.age}
                  </div>
                  <span style={{ fontSize: '20px', color: '#4A514D', fontWeight: 600 }}>
                    {tierLabel}
                  </span>
                </>
              ) : (
                <span style={{ fontSize: '22px', color: '#4A514D' }}>
                  Levine PhenoAge 2018 • CKD-EPI 2021 • TyG • ApoB • FIB-4
                </span>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '38%',
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              padding: '28px 30px',
              border: '1.5px solid #E5E1D8',
              gap: '14px',
            }}
          >
            <span style={{ fontSize: '14px', letterSpacing: '0.12em', color: '#6E7470', fontWeight: 700 }}>
              {isCustomShare ? '5-SYSTEM LONGEVITY PROFILE' : 'TYPICAL HIDDEN GAP'}
            </span>
            {bars.map((bar) => (
              <div key={bar.label} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px' }}>
                  <span style={{ color: '#2B302D', fontWeight: 600 }}>{bar.label}</span>
                  <span style={{ color: '#0E7A5F', fontWeight: 700 }}>{bar.score}/100</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '8px',
                    borderRadius: '99px',
                    backgroundColor: '#ECE9E1',
                    display: 'flex',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(8, bar.score))}%`,
                      height: '8px',
                      borderRadius: '99px',
                      backgroundColor: bar.score >= 85 ? '#0E7A5F' : bar.score >= 65 ? '#B45309' : '#B91C1C',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #DFDAD0',
            paddingTop: '18px',
            fontSize: '16px',
            color: '#5F6662',
          }}
        >
          <span>Instant Bilingual SI/US Parser • Free PhenoAge Calculator • Zero Login</span>
          <span style={{ fontWeight: 700, color: '#141615' }}>velabio.vercel.app</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
