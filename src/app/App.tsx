import React, { useState } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/LoginPage';
import { UniversityMap } from './components/UniversityMap';
import { DataPage } from './components/DataPage';
import { ElectionForecastDashboard } from './components/ElectionForecastDashboard';
import { Button } from './components/ui/button';
import { Map, GraduationCap, Database, Loader2, AlertCircle, RefreshCw, BarChart3, LogOut } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

type View = 'map' | 'data' | 'forecast';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('map');
  const { loadState, loadError, lastUpdated, reload } = useData();
  const { logout } = useAuth();

  return (
      <div className="min-h-screen min-h-[100dvh] bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 overflow-x-hidden">
        {/* Header - responsive for mobile */}
        <header className="bg-white/90 backdrop-blur-sm shadow-md border-b sticky top-0 z-50 safe-area-inset-top">
          <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex-shrink-0">
                  <GraduationCap className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent truncate">
                    University Voting Portal
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Student Tree Dashboard</p>
                </div>
              </div>

              <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <Button
                  variant={currentView === 'map' ? 'default' : 'outline'}
                  onClick={() => setCurrentView('map')}
                  size="sm"
                  className="gap-1 sm:gap-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm flex-1 sm:flex-none min-w-0"
                >
                  <Map className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden sm:inline">Dashboard Map</span>
                  <span className="sm:hidden">Map</span>
                </Button>
                <Button
                  variant={currentView === 'data' ? 'default' : 'outline'}
                  onClick={() => setCurrentView('data')}
                  size="sm"
                  className="gap-1 sm:gap-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm flex-1 sm:flex-none min-w-0"
                >
                  <Database className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden sm:inline">All Data</span>
                  <span className="sm:hidden">Data</span>
                </Button>
                <Button
                  variant={currentView === 'forecast' ? 'default' : 'outline'}
                  onClick={() => setCurrentView('forecast')}
                  size="sm"
                  className="gap-1 sm:gap-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm flex-1 sm:flex-none min-w-0"
                >
                  <BarChart3 className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden sm:inline">Election Forecast</span>
                  <span className="sm:hidden">Forecast</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="gap-1.5 min-h-[44px] sm:min-h-0 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800 flex-shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Log out</span>
                </Button>
              </nav>
            </div>
          </div>
        </header>

        {/* Last updated + manual refresh */}
        {loadState === 'loaded' && (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 py-2 px-3 sm:px-4 bg-slate-50/80 border-b border-slate-200 text-xs sm:text-sm text-slate-600">
            <span className="text-center">
              {lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString()}` : 'Data loaded'}
            </span>
            <Button variant="ghost" size="sm" onClick={() => reload()} className="gap-1 h-8 sm:h-7 text-slate-600 min-h-[44px] sm:min-h-0">
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh now
            </Button>
          </div>
        )}

        {/* Data load status */}
        {loadState === 'loading' && (
          <div className="flex items-center justify-center gap-2 py-4 bg-blue-50 border-b border-blue-200 text-blue-800">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Loading student data from sheet…</span>
          </div>
        )}
        {loadState === 'error' && loadError && (
          <div className="flex items-center justify-between gap-4 py-3 px-4 bg-red-50 border-b border-red-200 text-red-800">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm truncate">{loadError}</span>
            </div>
            <Button variant="outline" size="sm" onClick={reload} className="flex-shrink-0 gap-1">
              <RefreshCw className="w-4 h-4" />
              Retry
            </Button>
          </div>
        )}

        {/* Main Content */}
        <main>
          {currentView === 'map' && <UniversityMap />}
          {currentView === 'data' && <DataPage />}
          {currentView === 'forecast' && <ElectionForecastDashboard />}
        </main>

        {/* Toast Notifications */}
        <Toaster position="top-right" richColors />
      </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}

function AuthGate() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <LoginPage />;
  }
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}

export default App;