'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const emptyRegister = {
  name: '',
  email: '',
  phone: '',
  password: '',
  passwordConfirm: '',
  terms: false
};

function PasswordField({
  id,
  name,
  value,
  onChange,
  autoComplete,
  placeholder,
  hintId,
  minLength,
  shown,
  onToggle
}) {
  return (
    <div className="password-wrap">
      <input
        className="form-control"
        id={id}
        name={name}
        type={shown ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        minLength={minLength}
        maxLength={72}
        required
        aria-describedby={hintId}
        value={value}
        onChange={onChange}
      />
      <button
        className="pw-toggle"
        type="button"
        aria-label={shown ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-controls={id}
        onClick={onToggle}
      >
        <i className={shown ? 'bi bi-eye-slash' : 'bi bi-eye'} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function Account() {
  const [tab, setTab] = useState('register');
  const [register, setRegister] = useState(emptyRegister);
  const [login, setLogin] = useState({ email: '', password: '' });
  const [visible, setVisible] = useState({});
  const [notice, setNotice] = useState('');
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user: session, register: registerAccount, login: loginAccount, logout: logoutAccount } = useAuth();

  function showNotice(message, isError = false) {
    setNotice(message);
    setNoticeIsError(isError);
  }

  function apiError(error, fallback) {
    return error.response?.data?.error || fallback;
  }

  function updateRegister(event) {
    const { name, type, checked, value } = event.target;
    setRegister((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  async function submitRegister(event) {
    event.preventDefault();
    if (register.password !== register.passwordConfirm) {
      showNotice('Las contraseñas no coinciden.', true);
      return;
    }

    setSubmitting(true);
    showNotice('');
    try {
      await registerAccount({
        nombre: register.name,
        email: register.email,
        telefono: register.phone,
        password: register.password,
        passwordConfirm: register.passwordConfirm,
        terms: register.terms
      });
      setLogin({ email: register.email.trim(), password: '' });
      setRegister(emptyRegister);
      setTab('login');
      showNotice('Cuenta creada. Ya puedes iniciar sesión.');
    } catch (error) {
      showNotice(apiError(error, 'No se pudo crear la cuenta.'), true);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitLogin(event) {
    event.preventDefault();
    setSubmitting(true);
    showNotice('');
    try {
      await loginAccount(login);
      setLogin({ email: '', password: '' });
      showNotice('');
    } catch (error) {
      showNotice(apiError(error, 'No se pudo iniciar sesión.'), true);
    } finally {
      setSubmitting(false);
    }
  }

  async function logout() {
    await logoutAccount();
    showNotice('Sesión cerrada.');
  }

  function togglePassword(id) {
    setVisible((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <section className="section section-account" id="cuenta">
      <div className="container">
        <div className="row g-4 g-lg-5 align-items-start">
          <div className="col-lg-5 reveal">
            <span className="eyebrow">04 · Tu cuenta</span>
            <h2 className="section-title">
              Tu acceso<br />empieza aquí.
            </h2>
            <p className="lead-muted">
              Crea tu cuenta para comprar tu plan y confirmar tu membresía. Tus datos quedan asociados a tu compra y puedes consultarla cuando quieras.
            </p>
            <ul className="check-list">
              <li><i className="bi bi-check2" aria-hidden="true" /> Compra y confirma tu plan en línea</li>
              <li><i className="bi bi-check2" aria-hidden="true" /> Consulta tus compras desde tu cuenta</li>
              <li><i className="bi bi-check2" aria-hidden="true" /> Mantén tu sesión activa en este dispositivo</li>
            </ul>
            <div className="account-aside-note">
              <i className="bi bi-lock" aria-hidden="true" />
              <p>Para confirmar el pago de tu plan necesitas una cuenta registrada y una sesión activa.</p>
            </div>
          </div>

          <div className="col-lg-7 reveal" style={{ '--d': '.1s' }}>
            <div className="auth-shell">
              <div className="auth-card" id="authCard">
                {notice ? (
                  <div className={noticeIsError ? 'auth-alert is-error' : 'auth-alert'} role="status">{notice}</div>
                ) : null}

                {session ? (
                  <div className="session-card">
                    <div className="session-head">
                      <div className="session-info">
                        <span className="status-pill"><i className="bi bi-check2-circle" aria-hidden="true" /> Sesión activa</span>
                        <h3>{session.nombre}</h3>
                        <p>{session.email}{session.telefono ? ` · ${session.telefono}` : ''}</p>
                      </div>
                    </div>
                    <div className="session-actions">
                      <button type="button" className="btn btn-ghost" onClick={logout}>
                        <i className="bi bi-box-arrow-right" aria-hidden="true" /> Cerrar sesión
                      </button>
                    </div>
                  </div>
                ) : (
                <>
                <div className="auth-tabs" role="tablist" aria-label="Crear cuenta o iniciar sesión">
                  <button
                    className={tab === 'register' ? 'auth-tab active' : 'auth-tab'}
                    id="tabRegisterBtn"
                    type="button"
                    role="tab"
                    aria-selected={tab === 'register'}
                    onClick={() => { setTab('register'); showNotice(''); }}
                  >
                    Crear cuenta
                  </button>
                  <button
                    className={tab === 'login' ? 'auth-tab active' : 'auth-tab'}
                    id="tabLoginBtn"
                    type="button"
                    role="tab"
                    aria-selected={tab === 'login'}
                    onClick={() => { setTab('login'); showNotice(''); }}
                  >
                    Iniciar sesión
                  </button>
                </div>

                {tab === 'register' ? (
                  <form id="registerForm" onSubmit={submitRegister}>
                    <div className="row g-3">
                      <div className="col-12">
                        <div className="field">
                          <label className="form-label" htmlFor="regName">Nombre completo</label>
                          <input
                            className="form-control"
                            id="regName"
                            name="name"
                            type="text"
                            autoComplete="name"
                            placeholder="Ej. Ana María Rodríguez"
                            maxLength={80}
                            required
                            value={register.name}
                            onChange={updateRegister}
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="field">
                          <label className="form-label" htmlFor="regEmail">Correo electrónico</label>
                          <input
                            className="form-control"
                            id="regEmail"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="tu@correo.com"
                            maxLength={120}
                            required
                            value={register.email}
                            onChange={updateRegister}
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="field">
                          <label className="form-label" htmlFor="regPhone">Celular</label>
                          <input
                            className="form-control"
                            id="regPhone"
                            name="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="300 123 4567"
                            maxLength={20}
                            required
                            value={register.phone}
                            onChange={updateRegister}
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="field">
                          <label className="form-label" htmlFor="regPassword">Contraseña</label>
                          <PasswordField
                            id="regPassword"
                            name="password"
                            value={register.password}
                            onChange={updateRegister}
                            autoComplete="new-password"
                            placeholder="Mínimo 8 caracteres"
                            hintId="regPasswordHint"
                            minLength={8}
                            shown={Boolean(visible.regPassword)}
                            onToggle={() => togglePassword('regPassword')}
                          />
                          <div className="field-hint" id="regPasswordHint">Al menos una letra y un número.</div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="field">
                          <label className="form-label" htmlFor="regPasswordConfirm">Confirmar contraseña</label>
                          <PasswordField
                            id="regPasswordConfirm"
                            name="passwordConfirm"
                            value={register.passwordConfirm}
                            onChange={updateRegister}
                            autoComplete="new-password"
                            placeholder="Repite tu contraseña"
                            shown={Boolean(visible.regPasswordConfirm)}
                            onToggle={() => togglePassword('regPasswordConfirm')}
                          />
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="field">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id="regTerms"
                              name="terms"
                              required
                              checked={register.terms}
                              onChange={updateRegister}
                            />
                            <label className="form-check-label" htmlFor="regTerms">
                              Acepto los términos y condiciones y la política de tratamiento de datos.
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="col-12">
                        <button className="btn btn-forge w-100 btn-auth" type="submit" disabled={submitting}>
                          {submitting ? 'Creando cuenta…' : 'Crear mi cuenta'} {!submitting && <i className="bi bi-arrow-right" aria-hidden="true" />}
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <form id="loginForm" onSubmit={submitLogin}>
                    <div className="field">
                      <label className="form-label" htmlFor="loginEmail">Correo electrónico</label>
                      <input
                        className="form-control"
                        id="loginEmail"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="tu@correo.com"
                        maxLength={120}
                        required
                        value={login.email}
                        onChange={(event) => setLogin((current) => ({ ...current, email: event.target.value }))}
                      />
                    </div>
                    <div className="field">
                      <label className="form-label" htmlFor="loginPassword">Contraseña</label>
                      <PasswordField
                        id="loginPassword"
                        name="password"
                        value={login.password}
                        onChange={(event) => setLogin((current) => ({ ...current, password: event.target.value }))}
                        autoComplete="current-password"
                        placeholder="Tu contraseña"
                        shown={Boolean(visible.loginPassword)}
                        onToggle={() => togglePassword('loginPassword')}
                      />
                    </div>
                    <button className="btn btn-forge w-100 btn-auth" type="submit" disabled={submitting}>
                      {submitting ? 'Ingresando…' : 'Iniciar sesión'} {!submitting && <i className="bi bi-arrow-right" aria-hidden="true" />}
                    </button>
                    <p className="auth-switch">
                      ¿Aún no tienes cuenta?{' '}
                      <button type="button" className="link-btn" onClick={() => { setTab('register'); showNotice(''); }}>
                        Crea una aquí
                      </button>
                    </p>
                  </form>
                )}
                </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
