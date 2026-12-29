import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import PageTransitionProvider from "@/components/PageTransition";
import SmoothScroll from "@/components/homepage/SmoothScroll";

const suo = localFont({
  src: "../public/fonts/suo-4.woff2",
  variable: "--font-suo-src",
});

const synt = localFont({
  src: "../public/fonts/synt-4.woff2",
  variable: "--font-synt-src",
});

const feat = localFont({
  src: "../public/fonts/feat-4.woff2",
  variable: "--font-feat-src",
});

const jakarta = localFont({
  src: [
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-ExtraLight.ttf",
      weight: "200",
      style: "normal",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-ExtraLightItalic.ttf",
      weight: "200",
      style: "italic",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-LightItalic.ttf",
      weight: "300",
      style: "italic",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-MediumItalic.ttf",
      weight: "500",
      style: "italic",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-SemiBoldItalic.ttf",
      weight: "600",
      style: "italic",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-BoldItalic.ttf",
      weight: "700",
      style: "italic",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-ExtraBold.ttf",
      weight: "800",
      style: "normal",
    },
    {
      path: "../public/fonts/static-jakarta/PlusJakartaSans-ExtraBoldItalic.ttf",
      weight: "800",
      style: "italic",
    },
  ],
  variable: "--font-jakarta-src",
  display: "swap",
});

const fraunces = localFont({
  src: [
    {
      path: "../public/fonts/Fraunces.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Fraunces-Italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-fraunces-src",
  display: "swap",
});

const caveat = localFont({
  src: "../public/fonts/Caveat.ttf",
  variable: "--font-caveat-src",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Printy",
  description: "Cetak Semua Ide, Jadi Nyata",
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${suo.variable} ${synt.variable} ${feat.variable} ${jakarta.variable} ${fraunces.variable} ${caveat.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("pt-reveal")==="1")document.documentElement.setAttribute("data-pt-wait","")}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SmoothScroll>
          <PageTransitionProvider>{children}</PageTransitionProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
