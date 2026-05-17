import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const AppShell = () => {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Fixed sidebar */}
      <Sidebar />

      {/* Main content area — offset by sidebar width */}
      <main className="flex-1 ml-[260px] min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
