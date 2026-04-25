import { ChatWidget } from "@/components/chat/ChatWidget"
import Footer from "@/components/Footer"
import FeaturesSection from "@/components/Home/FeaturesSection/FeaturesSection"
import { HeroSection } from "@/components/Home/HeroSection/HeroSection1"
import MeetOurExperts from "@/components/Home/MeetExperts/MeetOurExperts"
import MapSection from "@/components/MapSection/MapSection"

export default function HomePage() {
  return (
    <main className="relative">
      {/* Page principale */}
      <HeroSection />
      
      {/* Le Chatbot sera toujours visible en bas à droite */}
      <ChatWidget />

      {/* Fonctionnalités clés de l'application */}
      <FeaturesSection/>

     {/* Meet our experts */}
     <MeetOurExperts/>

    {/* Map Section */}
    <MapSection/>
    <Footer/>
    </main>
  )
}