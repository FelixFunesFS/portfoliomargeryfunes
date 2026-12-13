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
import MkqPortal from './pages/MkqPortal';
import CareerDesk from './pages/CareerDesk';
import NotFound from './pages/NotFound';
import { archivedRoutes, portfolioWork, routePatterns } from './components/sillage/portfolioRoutes';
import RouteMeta from './components/sillage/RouteMeta';

const en = routePatterns('en');
const es = routePatterns('es');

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
          <Route path={en.home} element={<SillagePreview />} />
          <Route path={es.home} element={<SillagePreview language="es" />} />
          <Route path={en.resume} element={<SillageResume />} />
          <Route path={es.resume} element={<SillageResume language="es" />} />
          <Route path={en.consulting} element={<MkqConsulting />} />
          <Route path={es.consulting} element={<MkqConsulting language="es" />} />
          <Route path="/consulting/portal" element={<MkqPortal />} />
          <Route path="/careers" element={<CareerDesk />} />
          <Route path="/consulting/auth" element={<MkqPortal />} />
          <Route path={en.engineering} element={<SillageEngineering />} />
          <Route path={es.engineering} element={<SillageEngineering language="es" />} />
          <Route path={en.engineeringWork} element={<SillageProject track="engineering" />} />
          <Route path={es.engineeringWork} element={<SillageProject track="engineering" language="es" />} />
          <Route path={en.work} element={<SillageProject />} />
          <Route path={es.work} element={<SillageProject language="es" />} />
          <Route path={en.experience} element={<SillageExperience />} />
          <Route path={es.experience} element={<SillageExperience language="es" />} />
          {archivedRoutes.map(path => <Route key={path} path={path} element={<Navigate to="/" replace />} />)}
          <Route path="/sillage-preview" element={<PreviewRedirect />} />
          <Route path="/sillage-preview/work/:projectId" element={<PreviewRedirect />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <RouteMeta />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);
export default App;
