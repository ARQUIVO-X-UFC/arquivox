import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/layout/Layout.jsx';
import RotaProtegida from './components/layout/RotaProtegida.jsx';
import Login from './pages/Login.jsx';
import Levantamentos from './pages/Levantamentos.jsx';
import NovoLevantamento from './pages/NovoLevantamento.jsx';
import ResultadoLevantamento from './pages/ResultadoLevantamento.jsx';
import ItemOfertas from './pages/ItemOfertas.jsx';
import FichaCategoria from './pages/FichaCategoria.jsx';
import Painel from './pages/Painel.jsx';
import Fornecedores from './pages/Fornecedores.jsx';
import Configuracoes from './pages/Configuracoes.jsx';
import EditorEtp from './pages/EditorEtp.jsx';
import NaoEncontrada from './pages/NaoEncontrada.jsx';

export default function Rotas() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RotaProtegida />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/levantamentos" replace />} />
          <Route path="/levantamentos" element={<Levantamentos />} />
          <Route path="/levantamentos/novo" element={<NovoLevantamento />} />
          <Route path="/levantamentos/:id" element={<ResultadoLevantamento />} />
          <Route path="/levantamentos/:id/itens/:itemId" element={<ItemOfertas />} />
          <Route path="/levantamentos/:id/etp" element={<EditorEtp />} />
          <Route path="/categorias/:produtoId" element={<FichaCategoria />} />
          <Route path="/painel" element={<Painel />} />
          <Route path="/fornecedores" element={<Fornecedores />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  );
}
