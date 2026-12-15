import Hero from "../components/Hero.jsx";
import Crates from "../components/Crates.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import Pricing from "../components/Pricing.jsx";
import ITParks from "../components/ITParks.jsx";
import SampleMenu from "../components/SampleMenu.jsx";
import EnquiryForm from "../components/EnquiryForm.jsx";
import About from "../components/About.jsx";
import CtaBand from "../components/CtaBand.jsx";
import useTitle from "../lib/useTitle.js";

export default function Home() {
  useTitle();
  return (
    <main id="main">
      <Hero />
      <Crates />
      <HowItWorks />
      <Pricing />
      <ITParks />
      <SampleMenu />
      <EnquiryForm />
      {/* The original index.html wraps About + CTA band in an extra (unclosed) .cta-section;
          it is kept so spacing stays pixel-identical. */}
      <section className="cta-section">
        <About />
        <CtaBand />
      </section>
    </main>
  );
}
