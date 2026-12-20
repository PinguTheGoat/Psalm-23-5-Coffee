import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Menu from '@/components/sections/Menu';
import Visit from '@/components/sections/Visit';
import Community from '@/components/sections/Community';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main id="main-content">
        <Hero />
        <About />
        <Menu />
        <Visit />
        <Community />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
