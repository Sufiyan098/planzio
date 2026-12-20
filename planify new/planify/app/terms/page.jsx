import Navbar from "@/components/Home/Navbar";
import Footer from "@/components/Home/Footer";

export default function TermsPage() {
  return (
    <div className="bg-[#060606] text-white min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-5 py-24">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">Terms of Service</h1>
        <p className="text-gray-300 leading-relaxed mb-6">
          By using Planify AI, you agree to use the platform responsibly, respect intellectual property, and understand that AI-generated outputs are assistive tools and not guaranteed to be perfect.
        </p>
        <ul className="list-disc pl-6 text-gray-300 space-y-3">
          <li>Users are responsible for the content they upload and share.</li>
          <li>AI-generated insights are for assistance and should be reviewed before action.</li>
          <li>We reserve the right to update these terms as the product evolves.</li>
        </ul>
        <p className="text-gray-400 mt-6">This legal page should be reviewed by counsel before app-store submission.</p>
      </main>
      <Footer />
    </div>
  );
}
