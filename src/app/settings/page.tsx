'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Avatar } from '@/components/ui';

interface CompanyState {
  name: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
}

interface UserState {
  name: string;
  email: string;
}

export default function SettingsPage() {
  const [company, setCompany] = useState<CompanyState | null>(null);
  const [user, setUser] = useState<UserState | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingCompany, setSavingCompany] = useState(false);
  const [savingUser, setSavingUser] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const [meRes, companyRes] = await Promise.all([
          fetch('/api/auth/me'),
          fetch('/api/company'),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData.user) {
            setUser({
              name: meData.user.name,
              email: meData.user.email,
            });
          }
        }

        if (companyRes.ok) {
          const companyData = await companyRes.json();
          if (companyData.company) {
            setCompany({
              name: companyData.company.name || '',
              address: companyData.company.address || '',
              phone: companyData.company.phone || '',
              email: companyData.company.email || '',
              taxId: companyData.company.taxId || '',
            });
          } else {
            setCompany({
              name: '',
              address: '',
              phone: '',
              email: '',
              taxId: '',
            });
          }
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
        setError('Failed to load settings');
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  const handleSaveCompany = async () => {
    if (!company) return;
    setSavingCompany(true);
    setError(null);

    try {
      const res = await fetch('/api/company', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(company),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save company');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save company');
    } finally {
      setSavingCompany(false);
    }
  };

  const handleSaveUser = async () => {
    if (!user) return;
    setSavingUser(true);
    setError(null);

    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSavingUser(false);
    }
  };

  if (loading || !company || !user) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="h-8 w-40 bg-surface-alt rounded animate-pulse" />
          <div className="h-40 bg-surface-alt rounded animate-pulse" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout companyName={company.name} userName={user.name}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="animate-slideUp">
          <h1 className="font-display text-3xl font-semibold text-text-primary">Settings</h1>
          <p className="text-text-secondary mt-1">Manage your account and company settings</p>
        </div>

        {error && (
          <div className="p-3 bg-error/10 border border-error/20 rounded-lg text-error text-sm">
            {error}
          </div>
        )}

        <Card className="animate-slideUp stagger-1">
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <Input
                id="companyName"
                label="Company Name"
                value={company.name}
                onChange={(e) => setCompany(prev => prev ? ({ ...prev, name: e.target.value }) : prev)}
              />
              <Input
                id="address"
                label="Address"
                value={company.address}
                onChange={(e) => setCompany(prev => prev ? ({ ...prev, address: e.target.value }) : prev)}
              />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  id="phone"
                  label="Phone"
                  value={company.phone}
                  onChange={(e) => setCompany(prev => prev ? ({ ...prev, phone: e.target.value }) : prev)}
                />
                <Input
                  id="email"
                  label="Email"
                  type="email"
                  value={company.email}
                  onChange={(e) => setCompany(prev => prev ? ({ ...prev, email: e.target.value }) : prev)}
                />
              </div>
              <Input
                id="taxId"
                label="Tax ID / GST Number"
                value={company.taxId}
                onChange={(e) => setCompany(prev => prev ? ({ ...prev, taxId: e.target.value }) : prev)}
              />
              <div className="pt-4">
                <Button type="button" onClick={handleSaveCompany} loading={savingCompany}>
                  Save Company
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="animate-slideUp stagger-2">
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <Avatar name={user.name} size="xl" />
                <Button variant="outline" size="sm">Change Avatar</Button>
              </div>
              <Input
                id="userName"
                label="Full Name"
                value={user.name}
                onChange={(e) => setUser(prev => prev ? ({ ...prev, name: e.target.value }) : prev)}
              />
              <Input
                id="userEmail"
                label="Email"
                type="email"
                value={user.email}
                onChange={(e) => setUser(prev => prev ? ({ ...prev, email: e.target.value }) : prev)}
              />
              <div className="pt-4">
                <Button type="button" onClick={handleSaveUser} loading={savingUser}>
                  Update Profile
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="animate-slideUp stagger-3">
          <CardHeader>
            <CardTitle>Security</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div>
                  <p className="font-medium text-text-primary">Password</p>
                  <p className="text-sm text-text-muted">Last changed 30 days ago</p>
                </div>
                <Button variant="outline">Change Password</Button>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div>
                  <p className="font-medium text-text-primary">Two-Factor Authentication</p>
                  <p className="text-sm text-text-muted">Add an extra layer of security</p>
                </div>
                <Button variant="outline">Enable</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-error/20 animate-slideUp stagger-4">
          <CardHeader>
            <CardTitle className="text-error">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 border border-error/20 rounded-lg">
              <div>
                <p className="font-medium text-text-primary">Delete Company</p>
                <p className="text-sm text-text-muted">Permanently delete this company and all data</p>
              </div>
              <Button variant="danger">Delete</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
