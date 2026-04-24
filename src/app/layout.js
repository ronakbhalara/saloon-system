import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Luxury Unisex Salon - Premium Grooming & Styling Services",
  description: "Experience premium grooming, styling, and relaxation for both men & women at Luxury Unisex Salon. Professional services including haircuts, facials, beard styling, spa treatments, and makeup.",
  keywords: "unisex salon, hair salon, beauty salon, grooming, styling, haircut, facial, beard styling, spa, makeup, luxury salon",
  authors: [{ name: "Luxury Unisex Salon" }],
  creator: "Luxury Unisex Salon",
  publisher: "Luxury Unisex Salon",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Luxury Unisex Salon - Premium Grooming & Styling Services",
    description: "Experience premium grooming, styling, and relaxation for both men & women at Luxury Unisex Salon.",
    url: '/',
    siteName: 'Luxury Unisex Salon',
    images: [
      {
        url: '/image-5.webp',
        width: 500,
        height: 400,
        alt: 'Luxury Unisex Salon',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Luxury Unisex Salon - Premium Grooming & Styling Services',
    description: 'Experience premium grooming, styling, and relaxation for both men & women.',
    images: ['/image-5.webp'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
