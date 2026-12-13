export default function Skeleton({ largura = '100%', altura = '20px' }) {
  return <div className="skeleton" style={{ width: largura, height: altura }} aria-hidden="true" />;
}
