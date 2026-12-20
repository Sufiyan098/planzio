import Navbar from "@/components/Home/Navbar";
import Footer from "@/components/Home/Footer";

export default function PrivacyPage() {
  return (
    <div className="bg-[#060606] text-white min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-5 py-24">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">Privacy Policy</h1>
        <p className="text-gray-300 leading-relaxed mb-6">
          Planify AI respects user privacy. We collect only the information required to provide planning, tutoring, and account features.
        </p>
        <ul className="list-disc pl-6 text-gray-300 space-y-3">
          <li>We use your input to generate personalized plans and support AI tutoring.</li>
          <li>We store account and usage data securely and only for service delivery and improvement.</li>
          <li>You can request access, correction, or deletion of your data where applicable.</li>
        </ul>
        <p className="text-gray-400 mt-6">This is a launch-ready placeholder policy and should be reviewed by a legal advisor before public release.</p>
      </main>
      <Footer />
    </div>
  );
}
