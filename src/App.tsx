import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import SillagePreview from './pages/SillagePreview';
import SillageEngineering from './pages/SillageEngineering';
import SillageProject from './pages/SillageProject';
import SillageExperience from './pages/SillageExperience';
import SillageResume from './pages/SillageResume';
import MkqConsulting from './pages/MkqConsulting';
import NotFound from './pages/NotFound';
import { archivedRoutes, portfolioWork } from './components/sillage/portfolioRoutes';

const queryClient = new QueryClient();
/** Old bookmarked URLs remain useful without exposing the archived portfolio. */
function PreviewRedirect() {
  const { hash } = useLocation();
  const { projectId } = useParams();
  return <Navigate to={projectId ? portfolioWork('en', projectId) : { pathname: '/', hash }} replace />;
}
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster /><Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SillagePreview />} />
          <Route path="/servicios" element={<SillagePreview language="es" />} />
          <Route path="/resume" element={<SillageResume />} />
          <Route path="/servicios/resume" element={<SillageResume language="es" />} />
          <Route path="/consulting" element={<MkqConsulting />} />
          <Route path="/servicios/consulting" element={<MkqConsulting language="es" />} />
          <Route path="/engineering" element={<SillageEngineering />} />
          <Route path="/servicios/engineering" element={<SillageEngineering language="es" />} />
          <Route path="/engineering/work/:projectId" element={<SillageProject track="engineering" />} />
          <Route path="/servicios/engineering/work/:projectId" element={<SillageProject track="engineering" language="es" />} />
          <Route path="/work/:projectId" element={<SillageProject />} />
          <Route path="/servicios/work/:projectId" element={<SillageProject language="es" />} />
          <Route path="/experience/:studyId" element={<SillageExperience />} />
          <Route path="/servicios/experience/:studyId" element={<SillageExperience language="es" />} />
          {archivedRoutes.map(path => <Route key={path} path={path} element={<Navigate to="/" replace />} />)}
          <Route path="/sillage-preview" element={<PreviewRedirect />} />
          <Route path="/sillage-preview/work/:projectId" element={<PreviewRedirect />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);
export default App;
