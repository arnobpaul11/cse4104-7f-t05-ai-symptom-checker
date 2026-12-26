import { Outlet } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import LangToggle from '../components/LangToggle.jsx';

// Split layout from design/02_register.png and 03_login.png: teal brand panel (hidden on small screens) + form.
export default function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      <aside className="hidden lg:flex flex-col justify-between bg-teal-700 text-white p-12">
        <Logo light />
        <div><h2 className="text-4xl font-bold">Describe how you feel.<br />Know what to do next.</h2><p className="mt-4 text-teal-100 max-w-sm">Chat in Bangla or English. Your history stays private to your account.</p></div>
        <p className="text-sm text-teal-100">Information and guidance only. Not a medical diagnosis.</p>
      </aside>
      <div className="flex flex-col min-h-screen">
        <div className="flex items-center justify-between p-4"><div className="lg:hidden"><Logo /></div><div className="ml-auto"><LangToggle /></div></div>
        <div className="flex-1 flex items-center justify-center px-4 pb-10"><div className="w-full max-w-md"><Outlet /></div></div>
      </div>
    </div>
  );
}
