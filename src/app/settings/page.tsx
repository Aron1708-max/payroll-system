'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Avatar, Modal, ModalFooter } from '@/components/ui';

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
  const router = useRouter();
  const [company, setCompany] = useState<CompanyState | null>(null);
  const [user, setUser] = useState<UserState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          router.push('/');
        }
      } catch {
        router.push('/');
      }
    }
    checkAuth();
  }, [router]);

  const [savingCompany, setSavingCompany] = useState(false);
  const [savingUser, setSavingUser] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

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

  const handleChangePassword = async () => {
    setPasswordError(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }

    setChangingPassword(true);

    try {
      const res = await fetch('/api/auth/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to change password');
      }

      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Password changed successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setChangingPassword(false);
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

        {success && (
          <div className="p-3 bg-success/10 border border-success/20 rounded-lg text-success text-sm">
            {success}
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
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <p className="font-medium text-text-primary">Password</p>
                <p className="text-sm text-text-muted">Change your account password</p>
              </div>
              <Button variant="outline" onClick={() => setShowPasswordModal(true)}>Change Password</Button>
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

      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Change Password">
        <div className="space-y-4">
          {passwordError && (
            <div className="p-3 bg-error/10 border border-error/20 rounded-lg text-error text-sm">
              {passwordError}
            </div>
          )}
          <Input
            id="currentPassword"
            type="password"
            label="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            id="newPassword"
            type="password"
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            id="confirmPassword"
            type="password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowPasswordModal(false)}>Cancel</Button>
          <Button onClick={handleChangePassword} loading={changingPassword}>Change Password</Button>
        </ModalFooter>
      </Modal>
    </DashboardLayout>
  );
}
