'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="zh-CN">
      <body style={{ fontFamily: 'system-ui, -apple-system, sans-serif', background: '#F7F5F0', color: '#141615', margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '420px', width: '100%', background: '#FFFFFF', border: '1px solid #E2DDD4', borderRadius: '24px', padding: '32px', textAlign: 'center' }}>
          <p style={{ fontSize: '11px', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#8A6A46', margin: '0 0 12px' }}>
            岁衡 · VelaBio
          </p>
          <h1 style={{ fontSize: '26px', fontWeight: 500, margin: '0 0 12px' }}>
            系统正在恢复 / Recovering
          </h1>
          <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#555A56', margin: '0 0 24px' }}>
            本地体检档案未受影响。请点击刷新页面继续使用。
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ background: '#141615', color: '#F7F5F0', border: 0, borderRadius: '9999px', padding: '10px 22px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}
          >
            刷新重试 / Reload
          </button>
        </div>
      </body>
    </html>
  );
}
