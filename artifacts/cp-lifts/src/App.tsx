import { useEffect } from 'react';
import { Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { AppProvider, useAppContext } from '@/context/AppContext';
import LoginPage from '@/pages/LoginPage';
import AdminPortal from '@/pages/AdminPortal';
import EngineerPortal from '@/pages/EngineerPortal';
import ClientPortal from '@/pages/ClientPortal';

const queryClient = new QueryClient();

function AuthGuard({ children, requiredRole }: { children: React.ReactNode, requiredRole?: string }) {
  const { currentUser } = useAppContext();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!currentUser) {
      setLocation('/');
    } else if (requiredRole && currentUser.role !== requiredRole) {
      setLocation(`/${currentUser.role}`);
    }
  }, [currentUser, requiredRole, setLocation]);

  if (!currentUser) return null;
  if (requiredRole && currentUser.role !== requiredRole) return null;

  return <>{children}</>;
}

function Router() {
  const { currentUser } = useAppContext();
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    if (currentUser) {
      if (window.location.pathname === '/') {
        setLocation(`/${currentUser.role}`);
      }
    } else {
      if (window.location.pathname !== '/') {
        setLocation('/');
      }
    }
  }, [currentUser, setLocation]);

  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/admin">
        <AuthGuard requiredRole="admin">
          <AdminPortal />
        </AuthGuard>
      </Route>
      <Route path="/engineer">
        <AuthGuard requiredRole="engineer">
          <EngineerPortal />
        </AuthGuard>
      </Route>
      <Route path="/client">
        <AuthGuard requiredRole="client">
          <ClientPortal />
        </AuthGuard>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Adding the dark class on HTML to enforce dark mode.
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster theme="dark" position="top-right" duration={3500} />
        </TooltipProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
