import React from 'react';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="bg-surface/80 backdrop-blur-sm sticky top-0 z-10 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <img src="https://storage.googleapis.com/photos-baby-welcome/LandpageMaterial/logo_color%5B1%5D.png" alt="Takenos Logo" className="h-10 w-auto" />
              <h1 className="text-xl font-bold text-text-primary ml-2">Takenos Dashboard</h1>
            </div>
            <p className="text-text-tertiary text-sm">Panel de Análisis de Campañas</p>
          </div>
        </div>
      </header>
      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Dashboard />
        </div>
      </main>
    </div>
  );
};

export default App;