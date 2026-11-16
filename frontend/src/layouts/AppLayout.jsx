import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Activity, CalendarClock, ChevronDown, CircleHelp, Inbox, LayoutDashboard, LogOut, Menu, Plus, Send, Settings, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { initial } from '../utils/format';

const links = [
  { to: '/', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/scheduled', label: 'Scheduled', Icon: CalendarClock },
  { to: '/sent', label: 'Sent', Icon: Send },
  { to: '/failed', label: 'Failed', Icon: Inbox },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const currentLabel = links.find((link) => link.end ? location.pathname === link.to : location.pathname.startsWith(link.to))?.label ?? (location.pathname.startsWith('/emails/') ? 'Email details' : 'Compose email');
  const closeMenu = () => setMenuOpen(false);

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup"><span className="brand-mark">o<span>.</span></span><span className="brand-name">outbox<span>labs</span></span><button className="mobile-close" aria-label="Close navigation" onClick={closeMenu}><X size={19} /></button></div>
      <div className="workspace-switch"><span className="workspace-avatar">{initial(user?.name)}</span><span><strong>Personal workspace</strong><small>Free plan</small></span><ChevronDown size={15} /></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav">{links.map(({ to, label, Icon, end }) => <NavLink key={to} to={to} end={end} onClick={closeMenu} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Failed' && <span className="nav-count">!</span>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-tip"><span className="tip-icon"><Activity size={16} /></span><strong>Make time for good work</strong><p>Plan your outreach ahead. We’ll take care of the timing.</p><button onClick={() => navigate('/compose')}>Schedule an email <Plus size={14} /></button></div>
        <a className="help-link" href="mailto:support@outboxlabs.test"><CircleHelp size={17} />Help & support</a><div className="sidebar-version">OUTBOX MAIL ORGANIZER <span>v1.0</span></div></div>
    </aside>
    {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={closeMenu} />}
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={20} /></button><span className="breadcrumb-muted">Workspace</span><span className="breadcrumb-separator">/</span><span className="breadcrumb-current">{currentLabel}</span></div><div className="topbar-actions"><button className="button button-primary top-compose" onClick={() => navigate('/compose')}><Plus size={16} />Compose</button><div className="profile-wrap"><button className="profile-button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}><span className="profile-avatar">{initial(user?.name)}</span><span className="profile-name">{user?.name}</span><ChevronDown size={15} /></button>{profileOpen && <div className="profile-menu"><div className="profile-menu-person"><strong>{user?.name}</strong><span>{user?.email}</span>{user?.location && <span className="profile-location">{user.location}</span>}</div><button onClick={() => { logout(); navigate('/login'); }}><LogOut size={16} />Sign out</button><button onClick={() => { setProfileOpen(false); }}><Settings size={16} />Settings <small>Coming soon</small></button></div>}</div></div></header>
      <div className="page-content"><Outlet /></div>
    </main>
  </div>;
}
