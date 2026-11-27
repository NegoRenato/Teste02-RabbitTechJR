export type ActiveSection = 'listar' | 'cadastrar';

interface SidebarProps {
  activeSection: ActiveSection;
  onSelectSection: (section: ActiveSection) => void;
}

export function Sidebar({ activeSection, onSelectSection }: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Menu principal">
      <div className="sidebar-brand">
        <span className="sidebar-logo-mark" aria-hidden="true">
          RT
        </span>
        <div>
          <h1 className="sidebar-title">RabbITech</h1>
          <p className="sidebar-subtitle">Painel de Leads</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        <button
          type="button"
          className={`sidebar-nav-item ${activeSection === 'listar' ? 'is-active' : ''}`}
          onClick={() => onSelectSection('listar')}
          aria-current={activeSection === 'listar' ? 'page' : undefined}
        >
          Listar Leads
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${activeSection === 'cadastrar' ? 'is-active' : ''}`}
          onClick={() => onSelectSection('cadastrar')}
          aria-current={activeSection === 'cadastrar' ? 'page' : undefined}
        >
          Cadastrar Leads
        </button>
      </nav>
    </aside>
  );
}
