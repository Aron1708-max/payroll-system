'use client';

import { ReactNode, useEffect, useState } from 'react';
import { Sidebar } from './sidebar';

interface DashboardLayoutProps {
  children: ReactNode;
  companyName?: string;
  userName?: string;
}

interface Company {
  id: string;
  name: string;
}

export function DashboardLayout({ children, companyName, userName }: DashboardLayoutProps) {
  const [company, setCompany] = useState<Company | null>(null);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [loading, setLoading] = useState(!companyName || !userName);

  useEffect(() => {
    async function fetchData() {
      try {
        const [companyRes, userRes] = await Promise.all([
          fetch('/api/company'),
          fetch('/api/auth/me'),
        ]);

        if (companyRes.ok) {
          const companyData = await companyRes.json();
          if (companyData.currentCompany) {
            setCompany(companyData.currentCompany);
          }
        }

        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData.user) {
            setUser(userData.user);
          }
        }
      } catch (error) {
        console.error('Failed to fetch layout data:', error);
      } finally {
        setLoading(false);
      }
    }

    if (!companyName || !userName) {
      fetchData();
    }
  }, [companyName, userName]);

  const displayCompanyName = companyName || company?.name || 'My Company';
  const displayUserName = userName || user?.name || 'User';

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar companyName="Loading..." userName="Loading..." />
        <main className="ml-64 min-h-screen">
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-surface-alt rounded w-1/3" />
              <div className="h-64 bg-surface-alt rounded" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar companyName={displayCompanyName} userName={displayUserName} />
      <main className="ml-64 min-h-screen">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
