import AnimatedContent from "@/components/features/home/AnimatedContent";
import QuickLinks from "@/components/features/home/QuickLinks";
import Container from "@/components/layouts/Container";
import Footer from "@/components/layouts/Footer";
import Header from "@/components/layouts/Header";
import Summary from "@/components/layouts/Summary";
import { loadLinks } from "@/lib/loadLinks";
import "./globals.css";
import SocialMediaPosts from "@/components/features/social/SocialMediaPosts";

export default async function Page() {
  // Loads in the links from the config file
  const links = await loadLinks();
  return (
    <div className="flex min-h-dvh items-start justify-center bg-background px-3 py-8 selection:bg-primary/20 selection:text-primary sm:px-6 lg:px-8">
      {/* The main container for the page content */}
      <Container>
        {/* The main content of the page, including the header, summary, and quick links */}
        <AnimatedContent className="mx-auto flex w-full max-w-2xl flex-col gap-6">
          {/* The header section */}
          <section className="w-full">
            <Header links={links} />
          </section>

          <Summary />
          <QuickLinks links={links} />
          <SocialMediaPosts />
        </AnimatedContent>
        {/* The footer section */}
        <Footer />
      </Container>
    </div>
  );
}
