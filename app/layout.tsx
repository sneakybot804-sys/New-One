import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-800.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./globals.css";

export const metadata = {
  title: "ANIMEVERSE — Enter the Anime Universe",
  description:
    "Meet the keepers of three worlds, from Neon Tokyo to the Celestial Realm.",
};
export const viewport = { themeColor: "#09090f", viewportFit: "cover" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
