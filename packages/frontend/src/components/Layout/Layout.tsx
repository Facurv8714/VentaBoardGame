import { ReactNode } from 'react';
import BackendStatus from './BackendStatus';
import DolarPrice from './DolarPrice';
import Tabs from './Tabs';
import './Layout.scss';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="layout">
      <header className="layout-header">
        <div className="layout-header-wrapper">
          <div className="layout-header-container">
            <div className="layout-header-left">
              <Tabs />

            </div>
            <div className="layout-header-right">
              <DolarPrice />
              <BackendStatus />
            </div>

          </div>
        </div>
      </header>

      <main className="layout-main">
        <div className="layout-main-content">
          {children}
        </div>
      </main>
    </div>
  );
}
