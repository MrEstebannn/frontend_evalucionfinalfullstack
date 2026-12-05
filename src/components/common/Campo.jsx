export default function Campo({ id, label, as: Etiqueta = 'input', error = false, validado = false, feedback = '', claseContenedor = 'mb-3', children, ...resto }) {
  const claseBase = Etiqueta === 'select' ? 'form-select' : 'form-control';
  const estado = error ? 'is-invalid' : validado ? 'is-valid' : '';

  return (
    <div className={claseContenedor}>
      <label htmlFor={id} className="form-label fw-semibold">{label}</label>
      <Etiqueta id={id} aria-invalid={error || undefined} aria-describedby={error && feedback ? id + "-error" : undefined} className={`${claseBase} ${estado}`} {...resto}>
        {children}
      </Etiqueta>
      {feedback && <div id={id + "-error"} className="invalid-feedback">{feedback}</div>}
    </div>
  );
}
