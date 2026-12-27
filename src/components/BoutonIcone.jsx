export default function BoutonIcone({
  icone: Icone,
  titre,
  onClick,
  variant = 'secondary',
  type = 'button',
  disabled = false
}) {
  const classes =
    variant === 'danger'
      ? 'btn btn-icon btn-icone-danger'
      : variant === 'primary'
        ? 'btn btn-icon btn-primary'
        : 'btn btn-icon btn-secondary'

  return (
    <button
      type={type}
      title={titre}
      aria-label={titre}
      disabled={disabled}
      onClick={onClick}
      className={classes}
    >
      <Icone size={18} strokeWidth={2} />
    </button>
  )
}
