import { useState } from 'react';
import { CadastrarLeadsSection } from './components/CadastrarLeadsSection';
import { ListarLeadsSection } from './components/ListarLeadsSection';
import { Sidebar, type ActiveSection } from './components/Sidebar';
import './App.css';

export function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('listar');

  return (
    <div className="app-shell">
      <Sidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      <main className="main-content">
        {activeSection === 'listar' ? <ListarLeadsSection /> : <CadastrarLeadsSection />}
      </main>
    </div>
  );
}

export default App;
