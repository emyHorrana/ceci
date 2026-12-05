// TextInput.jsx
// Campo de texto acessível do CECI.
// Suporta label, hint, mensagem de erro e atributos de acessibilidade (aria).
//
// Props:
//   label        - texto do label visível acima do campo
//   value        - valor controlado do input
//   onChange     - função chamada ao alterar o valor
//   type         - tipo do input HTML (padrão: 'text')
//   placeholder  - texto de placeholder
//   error        - mensagem de erro (exibida abaixo do campo com ícone ⚠️)
//   hint         - dica informativa (exibida se não houver erro)
//   required     - exibe asterisco no label e atributo required no input
//   disabled     - desabilita o campo
//   autoComplete - valor do atributo autocomplete do navegador

import { useId } from 'react';
import styles from './Forms.module.css';

export function TextInput({
                            label,
                            value,
                            onChange,
                            type = 'text',
                            placeholder,
                            error,
                            hint,
                            required = false,
                            disabled = false,
                            autoComplete,
                            ...props
                          }) {
  // ID estável (useId) para associar label, dica e erro ao input.
  // Antes era Math.random() a cada render: o id mudava o tempo todo e
  // leitores de tela perdiam a associação.
  const gerado = useId();
  const id = props.id || `input-${gerado}`;

  return (
      <div className={styles.formGroup}>
        {label && (
            <label htmlFor={id} className={styles.label}>
              {label}
              {required && <span className={styles.required} aria-hidden="true">*</span>}
            </label>
        )}
        <input
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            aria-required={required || undefined}
            autoComplete={autoComplete}
            className={`${styles.textInput} ${error ? styles.error : ''}`}
            aria-invalid={!!error}
            aria-describedby={error ? `error-${id}` : hint ? `hint-${id}` : undefined}
            {...props}
        />
        {/* Mensagem de erro com ID para aria-describedby */}
        {error && (
            <span id={`error-${id}`} className={styles.errorMessage} role="alert">
          <span aria-hidden="true">⚠️ </span>{error}
        </span>
        )}
        {/* Dica informativa exibida apenas quando não há erro */}
        {hint && !error && (
            <span id={`hint-${id}`} className={styles.hint}>
          {hint}
        </span>
        )}
      </div>
  );
}