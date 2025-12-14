import type { AppProps } from 'next/app';

export default function MyApp({ Component, pageProps }: AppProps): JSX.Element {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif' }}>
      <Component {...pageProps} />
    </div>
  );
}