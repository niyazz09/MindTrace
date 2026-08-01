import { Navigation } from '@/components/navigation'
import { HeroSection } from '@/components/hero'
import { FeaturesSection } from '@/components/features'
import { DashboardPreview } from '@/components/dashboard-preview'
import { AICompanionSection } from '@/components/ai-companion'
import { WeeklyReportsSection } from '@/components/weekly-reports'
import { PrivacySection } from '@/components/privacy'
import { TestimonialsSection } from '@/components/testimonials'
import { CTASection, Footer } from '@/components/cta-footer'

export default function Home() {
  return (
    <>
      <Navigation />
      <main>
        <HeroSection />
        <FeaturesSection />
        <DashboardPreview />
        <AICompanionSection />
        <WeeklyReportsSection />
        <PrivacySection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
    </>
  )
}
