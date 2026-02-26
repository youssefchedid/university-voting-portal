import React, { useState } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { UniversityMap } from './components/UniversityMap';
import { DataPage } from './components/DataPage';
import { ElectionForecastDashboard } from './components/ElectionForecastDashboard';
import { Button } from './components/ui/button';
import { Map, GraduationCap, Database, Loader2, AlertCircle, RefreshCw, BarChart3 } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

type View = 'map' | 'data' | 'forecast';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('map');
  const { loadState, loadError, reload } = useData();

  return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-sm shadow-md border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    University Voting Portal
                  </h1>
                  <p className="text-sm text-gray-600">Student Tree Dashboard</p>
                </div>
              </div>

              <nav className="flex gap-2">
                <Button
                  variant={currentView === 'map' ? 'default' : 'outline'}
                  onClick={() => setCurrentView('map')}
                  className="gap-2"
                >
                  <Map className="w-4 h-4" />
                  Dashboard Map
                </Button>
                <Button
                  variant={currentView === 'data' ? 'default' : 'outline'}
                  onClick={() => setCurrentView('data')}
                  className="gap-2"
                >
                  <Database className="w-4 h-4" />
                  All Data
                </Button>
                <Button
                  variant={currentView === 'forecast' ? 'default' : 'outline'}
                  onClick={() => setCurrentView('forecast')}
                  className="gap-2"
                >
                  <BarChart3 className="w-4 h-4" />
                  Election Forecast
                </Button>
              </nav>
            </div>
          </div>
        </header>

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
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}

export default App;