import localFont from "next/font/local";
import AuthBook from "./AuthBook";

const jakarta = localFont({
  src: [
    {
      path: "../../public/fonts/PlusJakartaSans.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/PlusJakartaSans-Italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = localFont({
  src: [
    {
      path: "../../public/fonts/Fraunces.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Fraunces-Italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

const caveat = localFont({
  src: "../../public/fonts/Caveat.ttf",
  variable: "--font-caveat",
  weight: "400",
  display: "swap",
});

export default function AuthScene() {
  return (
    <main
      className={`pb-scene ${jakarta.variable} ${fraunces.variable} ${caveat.variable}`}
    >
      <div className="pb-scene-light" aria-hidden="true" />
      <AuthBook />
    </main>
  );
}
