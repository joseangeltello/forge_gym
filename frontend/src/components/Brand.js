export default function Brand({ className = '' }) {
  const classes = ['navbar-brand', className].filter(Boolean).join(' ');

  return (
    <a className={classes} href="#inicio" aria-label="Forge Gym, ir al inicio">
      <span className="brand-mark" aria-hidden="true">F</span>
      <span className="brand-type">
        Forge<span className="brand-gym">Gym</span>
      </span>
    </a>
  );
}
