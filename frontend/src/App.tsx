import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { DevAuthBar } from './components/DevAuthBar';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { ClubPage } from './pages/ClubPage';
import { DashboardPage } from './pages/DashboardPage';
import { EventsPage } from './pages/EventsPage';
import { LandingPage } from './pages/LandingPage';
import { ProfilePage } from './pages/ProfilePage';
import { RacesPage } from './pages/RacesPage';
import { SignInPage } from './pages/SignInPage';
import { TrainingPage } from './pages/TrainingPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50">
          <DevAuthBar />
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/training" element={<TrainingPage />} />
              <Route path="/races" element={<RacesPage />} />
              <Route path="/club" element={<ClubPage />} />
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="bg-white border-t border-slate-200/80 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <div>
                <span className="font-semibold text-slate-800">
                  Dudley Kingswinford Running Club (DK Running Club)
                </span>{' '}
                —{' '}
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Dudley+Kingswinford+Rugby+Club,+Swindon+Road,+Wall+Heath,+DY6+0AW"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-700 underline"
                >
                  Heathbrook, Swindon Road, Wall Heath DY6 0AW
                </a>{' '}
                •{' '}
                <a href="mailto:dkrunning@mail.com" className="hover:text-blue-700 underline">
                  dkrunning@mail.com
                </a>
              </div>
              <div className="flex items-center gap-4">
                <Link to="/events" className="hover:text-slate-800">
                  Events
                </Link>
                <Link to="/training" className="hover:text-slate-800">
                  Training
                </Link>
                <Link to="/races" className="hover:text-slate-800">
                  Races &amp; GP
                </Link>
                <Link to="/club" className="hover:text-slate-800">
                  Club &amp; Socials
                </Link>
                <span className="text-slate-300">|</span>
                <span className="font-medium text-blue-700">dkrun.club</span>
              </div>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
