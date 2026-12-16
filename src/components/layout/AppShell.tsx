import { Outlet } from 'react-router-dom';
import { DemoScenarioController } from '@/src/components/demo/DemoScenarioController';
import { AppSidebar } from './AppSidebar';
import { TopNavbar } from './TopNavbar';

export function AppShell() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopNavbar />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px]">
            <DemoScenarioController />
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
