import { FiCheckCircle, FiCheck, FiAlertTriangle, FiXCircle } from 'react-icons/fi';
import Tooltip from './Tooltip.jsx';

const ICONES = {
  A: FiCheckCircle,
  B: FiCheck,
  C: FiAlertTriangle,
  D: FiXCircle,
};

const DESCRICOES = {
  A: 'Selo A (IS ≥ 80): Excelente desempenho ambiental',
  B: 'Selo B (IS 60–79): Bom desempenho ambiental',
  C: 'Selo C (IS 40–59): Desempenho ambiental moderado',
  D: 'Selo D (IS < 40): Baixo desempenho ambiental',
};

/**
 * Exibe o Selo de Sustentabilidade (A/B/C/D) com letra, cor, ícone e texto explicativo (REQ-IS-04).
 */
export default function SeloIS({ selo, ...props }) {
  const Icone = ICONES[selo] ?? FiAlertTriangle;
  const descricao = DESCRICOES[selo] ?? `Selo ${selo}`;
  return (
    <Tooltip texto={descricao}>
      <span
        className={`selo-is selo-${selo}`}
        aria-label={descricao}
        title={descricao}
        tabIndex={0}
        {...props}
      >
        <Icone aria-hidden="true" />
        <span>{selo}</span>
      </span>
    </Tooltip>
  );
}
