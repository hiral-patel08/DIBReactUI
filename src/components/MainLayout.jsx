import { Outlet } from "react-router-dom";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
export default function MainLayout({ user, onLogout }) {
  return <div className="app">
      <Topbar user={user} onLogout={onLogout} />
      <Sidebar user={user} />
      <main className="main">
        <Outlet />
      </main>
    </div>;
}
