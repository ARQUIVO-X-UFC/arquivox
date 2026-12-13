import { BrowserRouter } from 'react-router';
import { ToastProvider } from './state/useToast.jsx';
import { SessaoProvider } from './state/SessaoContext.jsx';
import { PreferenciasProvider } from './state/PreferenciasContext.jsx';
import Rotas from './rotas.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SessaoProvider>
          <PreferenciasProvider>
            <Rotas />
          </PreferenciasProvider>
        </SessaoProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
