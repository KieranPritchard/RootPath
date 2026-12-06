import AnimatedContent from "@/components/features/home/AnimatedContent";
import QuickLinks from "@/components/features/home/QuickLinks";
import Container from "@/components/layouts/Container";
import Footer from "@/components/layouts/Footer";
import Header from "@/components/layouts/Header";
import Summary from "@/components/layouts/Summary";
import { loadLinks } from "@/lib/loadLinks";
import "./globals.css";

export default async function Page() {
  // Loads in the links from the config file
  const links = await loadLinks();
  return (
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-background px-3 py-2 selection:bg-primary/20 selection:text-primary sm:px-6 lg:px-8">
      {/* The main container for the page content */}
      <Container>
        {/* The main content of the page, including the header, summary, and quick links */}
        <AnimatedContent className="mx-auto flex w-full max-w-7xl flex-col gap-6">
          {/* The header section */}
          <section className="w-full">
            <Header />
          </section>

          {/* The summary and quick links section */}
          <div className="grid grid-cols-1 items-start lg:grid-cols-12 md:gap-8">
            <div className="lg:col-span-7">
              <Summary />
            </div>
            <QuickLinks links={links} />
          </div>
        </AnimatedContent>
        {/* The footer section */}
        <Footer />
      </Container>
    </div>
  );
}
