import { Navigate, Route, Routes } from 'react-router-dom';
import Register from './pages/register/register.tsx';
import Login from './pages/login/login.tsx';
import Home from './pages/home/home.tsx';
import LoginGuard from './shared/guards/loginGuard.tsx';
import AuthGuard from './shared/guards/authGurard.tsx';
import Network from './pages/network/network.tsx';
import Profile from './pages/profile/profile.tsx';
import Member from './pages/member/member.tsx';
import Jobs from './pages/jobs/jobs.tsx';
import Messages from './pages/messages/messages.tsx';
import About from './pages/about/about.tsx';
import Landing from './pages/landing/landing.tsx';
import { SearchProvider } from './shared/context/SearchContext.tsx';
import AuthLayout from './shared/layouts/AuthLayout.tsx';

function App() {
  return (
    <Routes>
      <Route path='/' element={<Landing />} />
      <Route path='/about' element={<About />} />

      <Route path='/register' element={
        <LoginGuard>
          <Register />
        </LoginGuard>
      } />

      <Route path='/login' element={
        <LoginGuard>
          <Login />
        </LoginGuard>
      } />

      {/* Authenticated Persistent Layout Routes */}
      <Route element={
        <AuthGuard>
          <SearchProvider>
            <AuthLayout />
          </SearchProvider>
        </AuthGuard>
      }>
        <Route path='/home' element={<Home />} />
        <Route path='/network' element={<Network />} />
        <Route path='/profile' element={<Profile />} />
        <Route path='/jobs' element={<Jobs />} />
        <Route path='/messages' element={<Messages />} />
        <Route path='/messages/:id' element={<Messages />} />
        <Route path='/users/:id' element={<Member />} />
      </Route>

      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  );
}

export default App;
