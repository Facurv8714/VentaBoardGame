import { NavLink } from 'react-router-dom';
import './Tabs.scss';

interface NavItem {
  label: string;
  show: boolean;
  to: string;
}

const items: NavItem[] = [
  { label: 'Dashboard', show: true, to: '/' },
  { label: 'Productos', show: true, to: '/products' },
  { label: 'Clientes', show: true, to: '/customers' },
  { label: 'Ventas', show: true, to: '/sales' },
];

export default function Tabs() {
  return (
    <nav className="tabs-navigation">
      {items.map(({ label, show, to }) => show && (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `tab ${isActive ? 'tab--active' : 'tab--inactive'}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
