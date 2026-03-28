'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Modal, ModalFooter, Input, Badge } from '@/components/ui';

interface Company {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  taxId: string | null;
  role: string;
}

export default function CompaniesPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    taxId: '',
  });
  const [creating, setCreating] = useState(false);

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

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/company');
      if (res.ok) {
        const data = await res.json();
        setCompanies(data.companies || []);
        setCurrentCompany(data.currentCompany || null);
      }
    } catch (error) {
      console.error('Failed to fetch companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchCompany = async (companyId: string) => {
    try {
      const res = await fetch('/api/company', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'switch', companyId }),
      });

      if (res.ok) {
        window.location.reload();
      }
    } catch (error) {
      console.error('Failed to switch company:', error);
    }
  };

  const handleCreateCompany = async () => {
    if (!newCompany.name) return;
    setCreating(true);

    try {
      const res = await fetch('/api/company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCompany),
      });

      if (res.ok) {
        setShowModal(false);
        setNewCompany({ name: '', address: '', phone: '', email: '', taxId: '' });
        fetchCompanies();
      }
    } catch (error) {
      console.error('Failed to create company:', error);
    } finally {
      setCreating(false);
    }
  };

  const roleColors: Record<string, 'success' | 'warning' | 'info'> = {
    owner: 'success',
    admin: 'warning',
    manager: 'info',
  };

  return (
    <DashboardLayout companyName={currentCompany?.name} userName="">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slideUp">
          <div>
            <h1 className="font-display text-3xl font-semibold text-text-primary">Companies</h1>
            <p className="text-text-secondary mt-1">Manage your companies and switch between them</p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Company
          </Button>
        </div>

        {currentCompany && (
          <Card className="animate-slideUp stagger-1 border-primary/20">
            <CardHeader>
              <CardTitle>Current Active Company</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-text-primary">{currentCompany.name}</p>
                  <p className="text-sm text-text-muted">
                    {currentCompany.address || 'No address'} • {currentCompany.email || 'No email'}
                  </p>
                </div>
                <Badge variant={roleColors[currentCompany.role] || 'info'}>
                  {currentCompany.role}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="animate-slideUp stagger-2">
          <CardHeader>
            <CardTitle>All Companies</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 animate-pulse bg-surface-alt rounded-lg" />
                ))}
              </div>
            ) : companies.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-text-secondary">No companies yet</p>
                <Button variant="outline" className="mt-4" onClick={() => setShowModal(true)}>
                  Create your first company
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {companies.map((company) => (
                  <div 
                    key={company.id} 
                    className={`flex items-center justify-between p-4 border rounded-lg ${
                      company.id === currentCompany?.id 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:bg-surface-alt/50'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-text-primary">{company.name}</p>
                        {company.id === currentCompany?.id && (
                          <Badge variant="primary">Active</Badge>
                        )}
                      </div>
                      <p className="text-sm text-text-muted">
                        {company.address || 'No address'} • {company.email || 'No email'}
                      </p>
                      <p className="text-xs text-text-muted mt-1">
                        Role: <span className="capitalize">{company.role}</span>
                      </p>
                    </div>
                    {company.id !== currentCompany?.id && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleSwitchCompany(company.id)}
                      >
                        Switch
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Company">
        <div className="space-y-4">
          <Input
            id="companyName"
            label="Company Name"
            value={newCompany.name}
            onChange={(e) => setNewCompany(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Enter company name"
          />
          <Input
            id="address"
            label="Address"
            value={newCompany.address}
            onChange={(e) => setNewCompany(prev => ({ ...prev, address: e.target.value }))}
            placeholder="Enter address"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="phone"
              label="Phone"
              value={newCompany.phone}
              onChange={(e) => setNewCompany(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="Phone number"
            />
            <Input
              id="email"
              label="Email"
              type="email"
              value={newCompany.email}
              onChange={(e) => setNewCompany(prev => ({ ...prev, email: e.target.value }))}
              placeholder="company@email.com"
            />
          </div>
          <Input
            id="taxId"
            label="Tax ID / GST Number"
            value={newCompany.taxId}
            onChange={(e) => setNewCompany(prev => ({ ...prev, taxId: e.target.value }))}
            placeholder="Tax ID"
          />
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button onClick={handleCreateCompany} loading={creating}>Create Company</Button>
        </ModalFooter>
      </Modal>
    </DashboardLayout>
  );
}
