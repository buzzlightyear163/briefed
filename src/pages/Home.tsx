import { Hero } from '../components/home/Hero'
import { ToolCards } from '../components/home/ToolCards'
import { Coming, Cta, FaqSection, HowItWorks, TenTabs, Token, WatchItWork } from '../components/home/Sections'

export default function Home() {
  return (
    <main className="glass-page">
      <Hero />
      <ToolCards />
      <HowItWorks />
      <WatchItWork />
      <TenTabs />
      <Coming />
      <Token />
      <FaqSection />
      <Cta />
    </main>
  )
}
