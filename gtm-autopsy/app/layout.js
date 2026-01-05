import './globals.css';

export const metadata = {
  title: 'GTM Autopsy | Go-To-Market Teardown Suite',
  description: 'Brutal honest analysis of your ads, emails, landing pages, and pitch decks. Find what\'s killing your conversions before your competitors do.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
