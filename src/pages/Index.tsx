import { useEffect } from 'react';
import { useLenis } from 'lenis/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import OpeningScene from '@/components/sections/OpeningScene';
import TravellingCup from '@/components/sections/TravellingCup';
import DrinkPour from '@/components/sections/DrinkPour';
import Menu from '@/components/sections/Menu';
import Lounge from '@/components/sections/Lounge';
import About from '@/components/sections/About';
import Community from '@/components/sections/Community';
import Visit from '@/components/sections/Visit';

const Index = () => {
  const lenis = useLenis();

  // The page renders after load, so the browser can't honor /#menu style links itself
  useEffect(() => {
    const { hash } = window.location;
    if (!hash) return;
    if (lenis) lenis.scrollTo(hash, { immediate: true });
    else document.querySelector(hash)?.scrollIntoView();
  }, [lenis]);

  return (
    <>
      <Navbar />
      <main id="main-content">
        <div className="relative bg-sanctuary">
          <OpeningScene />
          <Hero />
          <DrinkPour />
          <TravellingCup />
        </div>
        <Menu />
        <Lounge />
        <About />
        <Community />
        <Visit />
      </main>
      <Footer />
    </>
  );
};

export default Index;
