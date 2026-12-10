'use client';

import { useEffect, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { SideNav } from '@/components/SideNav';
import { HeaderBreadcrumb } from '@/components/layout/HeaderBreadcrumb';
import { displayProjectName, resolveAudienceProject } from '@/data/audience-project-store';
import { getMambaTicket } from '@/data/mock-mamba';
import { useWorkspaceSession } from '@/components/workspace/useWorkspaceSession';
import { getInitials } from '@/data/mock-workspace';

const WuAppHeader = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuAppHeader })),
  { ssr: false }
);
const WuSidebar = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSidebar })),
  { ssr: false }
);
const WuToast = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuToast })),
  { ssr: false }
);

function useHeaderBreadcrumb(): { parentHref: string; parentLabel: string; currentName: string } | null {
  const pathname = usePathname();
  const [ticketName, setTicketName] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string | null>(null);

  useEffect(() => {
    const ticketMatch = pathname.match(/^\/mamba\/([^/]+)$/);
    if (
      ticketMatch &&
      ticketMatch[1] !== 'create' &&
      ticketMatch[1] !== 'dashboard' &&
      ticketMatch[1] !== 'router' &&
      ticketMatch[1] !== 'role'
    ) {
      const ticket = getMambaTicket(ticketMatch[1]);
      setTicketName(ticket?.projectName ?? 'Ticket');
    } else {
      setTicketName(null);
    }

    const projectMatch = pathname.match(/^\/projects\/([^/]+)$/);
    if (!projectMatch || projectMatch[1] === 'create') {
      setProjectName(null);
      return;
    }
    const project = resolveAudienceProject(projectMatch[1]);
    setProjectName(displayProjectName(project.name));
  }, [pathname]);

  if (pathname === '/mamba/create') {
    return { parentHref: '/mamba', parentLabel: 'Mamba', currentName: 'Create Mamba' };
  }
  if (pathname.startsWith('/mamba/create/pm-direct')) {
    return { parentHref: '/mamba', parentLabel: 'Mamba', currentName: 'Create Mamba' };
  }
  if (pathname.startsWith('/mamba/dashboard')) {
    return { parentHref: '/mamba', parentLabel: 'Mamba', currentName: 'Dashboard' };
  }
  if (pathname.startsWith('/mamba/router')) {
    return { parentHref: '/mamba', parentLabel: 'Mamba', currentName: 'Router' };
  }
  if (pathname.startsWith('/mamba/role')) {
    return { parentHref: '/mamba', parentLabel: 'Mamba', currentName: 'Role' };
  }
  if (pathname === '/settings' || pathname.startsWith('/settings/')) {
    return { parentHref: '/home', parentLabel: 'Audience', currentName: 'Settings' };
  }
  if (ticketName) {
    return { parentHref: '/mamba', parentLabel: 'Mamba', currentName: ticketName };
  }
  if (pathname === '/projects/create' || pathname.startsWith('/projects/create/')) {
    return { parentHref: '/projects', parentLabel: 'Specialized sample', currentName: 'Create project' };
  }
  if (projectName) {
    return { parentHref: '/projects', parentLabel: 'Specialized sample', currentName: projectName };
  }
  return null;
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const breadcrumb = useHeaderBreadcrumb();
  const { currentUser } = useWorkspaceSession();

  return (
    <div className="flex min-h-screen flex-col">
      <WuToast />
      <WuAppHeader
        productName="Audience"
        categories={[]}
        user={{
          profile: {
            initials: getInitials(currentUser.name),
            title: currentUser.name,
            companyName: 'Northstar Insights',
          },
        }}
      >
        {breadcrumb ? (
          <HeaderBreadcrumb
            parentHref={breadcrumb.parentHref}
            parentLabel={breadcrumb.parentLabel}
            currentName={breadcrumb.currentName}
          />
        ) : null}
      </WuAppHeader>
      <WuSidebar Sidebar={<SideNav />}>
        <main className="flex flex-1 flex-col bg-white">{children}</main>
      </WuSidebar>
    </div>
  );
}
