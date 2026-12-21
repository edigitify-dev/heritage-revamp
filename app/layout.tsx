import "./globals.css";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import { Instrument_Serif, Manrope } from "next/font/google";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400", // the only weight this family ships
  style: ["normal", "italic"],
  variable: "--serif",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--body",
  display: "swap",
});

export const metadata = {
  title: "Heritage Window Solutions",
  description: "Made-to-measure blinds",
};

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${body.variable}`}>
      <body className="font-sans">
        <Loader />
        {children}
        <Footer />
      </body>
    </html>
  );
}
