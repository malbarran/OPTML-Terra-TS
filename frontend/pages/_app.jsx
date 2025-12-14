export default function MyApp({ Component, pageProps }) {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif' }}>
      <Component {...pageProps} />
    </div>
  );
}
