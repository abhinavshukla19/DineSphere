// Admin Module Component

import React, { useState, useEffect } from 'react';
import { useDineSphere } from '../context/DineSphereContext';
import type { User } from '../mock/demoData';
import { ApiService } from '../services/api';
import { 
  ShieldCheck, Users, AlertTriangle, Check, X, RefreshCw
} from 'lucide-react';

interface Dispute {
  id: string;
  orderId?: string;
  reporterName: string;
  targetName: string;
  issue: string;
  status: 'Open' | 'Resolved';
}

export const AdminModule: React.FC = () => {
  const {
    restaurants,
    verifyRestaurant,
    toggleUserSuspension,
    addToast
  } = useDineSphere();

  // Subtabs: 'verify' | 'users' | 'disputes'
  const [activeTab, setActiveTab] = useState<'verify' | 'users' | 'disputes'>('verify');
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  // Mock Dispute Records
  const [disputes, setDisputes] = useState<Dispute[]>([
    {
      id: 'DISP-781',
      orderId: 'ORD-1082',
      reporterName: 'Alex Johnson (Customer)',
      targetName: 'Luigi’s Artisanal Pizza',
      issue: 'Food arrived cold and box was smashed. Driver Sam Swift did not respond to calls.',
      status: 'Open'
    },
    {
      id: 'DISP-892',
      orderId: 'ORD-3045',
      reporterName: 'Master Chef Kenji (Merchant)',
      targetName: 'Sam Swift (Delivery)',
      issue: 'Rider took 35 minutes to arrive at restaurant after dispatch notification.',
      status: 'Open'
    }
  ]);

  // Load and refresh user list
  const fetchUsersList = async () => {
    setLoadingUsers(true);
    try {
      const list = await ApiService.getUsers();
      setSystemUsers(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsersList();
    }
  }, [activeTab]);

  const handleToggleSuspension = async (userId: string) => {
    try {
      await toggleUserSuspension(userId);
      fetchUsersList(); // refresh
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolveDispute = (id: string) => {
    setDisputes((prev) => 
      prev.map((d) => d.id === id ? { ...d, status: 'Resolved' } : d)
    );
    addToast('Dispute Resolved', `Dispute ${id} marked as resolved.`, 'success');
  };

  // Filter unverified restaurants
  const pendingVerification = restaurants.filter((r) => !r.verified);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
      
      {/* Sub tabs navigation */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        <button className={`dev-btn ${activeTab === 'verify' ? 'active' : ''}`} onClick={() => setActiveTab('verify')}>
          <ShieldCheck size={16} /> Restaurant Verifications ({pendingVerification.length})
        </button>
        <button className={`dev-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          <Users size={16} /> Accounts Registry
        </button>
        <button className={`dev-btn ${activeTab === 'disputes' ? 'active' : ''}`} onClick={() => setActiveTab('disputes')}>
          <AlertTriangle size={16} /> Dispute Arbitrations ({disputes.filter(d => d.status === 'Open').length})
        </button>
      </div>

      {/* VERIFICATION PANEL */}
      {activeTab === 'verify' && (
        <div className="glass-card">
          <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>
            Merchant Verification Requests
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {pendingVerification.map((rest) => (
              <div 
                key={rest.id} 
                style={{ 
                  border: '1px solid var(--border-color)', 
                  padding: '16px', 
                  borderRadius: '12px', 
                  background: 'rgba(255,255,255,0.01)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <img src={rest.image} alt={rest.name} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px' }} />
                  <div>
                    <strong style={{ fontSize: '16px' }}>{rest.name}</strong>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Cuisines: {rest.cuisines.join(', ')} <br />
                      Address: {rest.address}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '12px', background: '#10b981' }} onClick={() => verifyRestaurant(rest.id, true)}>
                    <Check size={14} /> Approve Store
                  </button>
                  <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '12px' }} onClick={() => verifyRestaurant(rest.id, false)}>
                    <X size={14} /> Reject Store
                  </button>
                </div>
              </div>
            ))}

            {pendingVerification.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                All merchant partners are verified. No pending verification requests.
              </div>
            )}
          </div>
        </div>
      )}

      {/* USER ACCOUNTS PANEL */}
      {activeTab === 'users' && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px' }}>
              System Registered Accounts
            </h3>
            <button className="dev-btn" onClick={fetchUsersList} disabled={loadingUsers} style={{ padding: '6px 12px' }}>
              <RefreshCw size={14} style={{ animation: loadingUsers ? 'spin 1s linear infinite' : 'none' }} /> Sync
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px 8px' }}>User Details</th>
                  <th style={{ padding: '12px 8px' }}>Assigned Role</th>
                  <th style={{ padding: '12px 8px' }}>Registry ID</th>
                  <th style={{ padding: '12px 8px' }}>Activity Status</th>
                  <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {systemUsers.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)', height: '56px' }}>
                    <td style={{ padding: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                        ) : (
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyItems: 'center', fontWeight: 'bold', fontSize: '12px' }}>
                            <span style={{ margin: 'auto' }}>{user.name.charAt(0)}</span>
                          </div>
                        )}
                        <div>
                          <strong>{user.name}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '8px', textTransform: 'capitalize' }}>
                      <span style={{ 
                        background: user.role === 'admin' ? 'rgba(168,85,247,0.15)' : user.role === 'merchant' ? 'rgba(59,130,246,0.15)' : user.role === 'delivery' ? 'rgba(250, 184, 46,0.15)' : 'rgba(255,255,255,0.06)',
                        color: user.role === 'admin' ? '#c084fc' : user.role === 'merchant' ? '#60a5fa' : user.role === 'delivery' ? '#fbc85a' : 'var(--text-main)',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 500
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '8px', fontFamily: 'monospace', fontSize: '12px', color: 'var(--text-muted)' }}>
                      {user.id}
                    </td>
                    <td style={{ padding: '8px' }}>
                      <span style={{ 
                        color: user.status === 'active' ? '#34d399' : '#f87171',
                        fontWeight: 600,
                        fontSize: '13px'
                      }}>
                        ● {user.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '8px', textAlign: 'right' }}>
                      {user.role !== 'admin' && (
                        <button 
                          className="btn-secondary" 
                          style={{ 
                            padding: '6px 12px', 
                            fontSize: '11px',
                            background: user.status === 'active' ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
                            color: user.status === 'active' ? '#f87171' : '#34d399',
                            borderColor: 'transparent'
                          }} 
                          onClick={() => handleToggleSuspension(user.id)}
                        >
                          {user.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DISPUTES RESOLUTIONS PANEL */}
      {activeTab === 'disputes' && (
        <div className="glass-card">
          <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>
            Open Platform Disputes
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {disputes.map((disp) => (
              <div 
                key={disp.id} 
                style={{ 
                  border: '1px solid var(--border-color)', 
                  padding: '16px', 
                  borderRadius: '12px', 
                  background: 'rgba(255,255,255,0.01)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '15px', color: '#f87171' }}>{disp.id}</strong>
                    {disp.orderId && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Ticket Order: {disp.orderId}</span>}
                    <span style={{ 
                      fontSize: '11px', 
                      background: disp.status === 'Resolved' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                      color: disp.status === 'Resolved' ? '#34d399' : '#f87171',
                      padding: '3px 8px',
                      borderRadius: '50px',
                      fontWeight: 600
                    }}>
                      {disp.status}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    Reporter: <strong>{disp.reporterName}</strong> | Accused Target: <strong>{disp.targetName}</strong>
                  </div>
                  
                  <p style={{ fontSize: '13px', margin: 0, fontStyle: 'italic', color: 'var(--text-main)', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '8px' }}>
                    "{disp.issue}"
                  </p>
                </div>

                {disp.status === 'Open' && (
                  <button className="btn-primary" style={{ padding: '8px 14px', fontSize: '12px' }} onClick={() => handleResolveDispute(disp.id)}>
                    Resolve Case
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
