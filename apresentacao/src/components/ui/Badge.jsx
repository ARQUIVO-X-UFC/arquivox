export default function Badge({ children, variant = 'default', ...props }) {
  const cls = variant === 'default' ? 'badge' : `badge badge-${variant}`;
  return (
    <span className={cls} {...props}>
      {children}
    </span>
  );
}
