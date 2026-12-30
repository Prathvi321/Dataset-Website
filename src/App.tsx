import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PageLoader } from './components/PageLoader';
import { DatasetPage } from './pages/DatasetPage';
import { HomePage } from './pages/HomePage';
import { ToolsDatasetPage } from './pages/ToolsDatasetPage';

export function App() {
  return (
    <BrowserRouter>
      <PageLoader />
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dataset" element={<DatasetPage />} />
            <Route path="/tools" element={<ToolsDatasetPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
