import { FiAlertCircle } from 'react-icons/fi';

export default function NaoInformado({ criterio }) {
  return (
    <span
      data-testid="criterio-valor"
      data-criterio={criterio}
      data-informado="false"
      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--cor-alerta)', fontWeight: 600 }}
    >
      <FiAlertCircle aria-hidden="true" />
      <span>Não informado</span>
    </span>
  );
}
