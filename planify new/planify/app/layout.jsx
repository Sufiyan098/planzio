import { ThemeProvider } from "@/components/ui/ThemeProvider";
import "./globals.css";
import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

export const metadata = {
  metadataBase: new URL("https://planify.example.com"),
  title: "Planify AI — Smart study planner and AI tutor",
  description:
    "Planify AI helps students and professionals turn goals, notes, and study material into clear, personalized plans with AI tutoring and smart scheduling.",
  keywords: [
    "AI planner",
    "study planner",
    "AI tutor",
    "student productivity",
    "smart scheduling",
    "learning assistant"
  ],
  openGraph: {
    title: "Planify AI — Smart study planner and AI tutor",
    description:
      "Create study plans, track progress, and ask an AI tutor questions grounded in your own materials.",
    type: "website",
    url: "https://planify.example.com",
  },
  twitter: {
    card: "summary_large_image",
    title: "Planify AI — Smart study planner and AI tutor",
    description:
      "Planify AI turns documents, goals, and routines into practical action plans with AI tutoring.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" >
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body className={`antialiased m-0 min-h-screen flex flex-col ${manrope.variable}`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
// https://html.awaikenthemes.com/nextmind/ai-agency/index.html