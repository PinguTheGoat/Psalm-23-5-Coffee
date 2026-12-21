import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import Index from './pages/Index';
import NotFound from './pages/NotFound';

const App = () => (
  <SmoothScrollProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </SmoothScrollProvider>
);

export default App;
