import { useState, type FormEvent } from "react";
import { useLogin, useTranslate } from "@refinedev/core";
import {
  Button,
  Checkbox,
  Form,
  Input,
  Label,
  Link,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
} from "react-aria-components";
import { Icon, LumiLogo, ThemeSwitcher, type IconName } from "../../os";
import { readLockHint } from "../../providers/session-hint";
import "./login.css";

type LoginVars = { email: string; password: string; remember: boolean };

const pillars: { key: string; icon: IconName }[] = [
  { key: "app.pillar.understand", icon: "layers" },
  { key: "app.pillar.analyze", icon: "share" },
  { key: "app.pillar.resolve", icon: "bolt" },
];

const methods: { id: string; labelKey: string; icon: IconName }[] = [
  { id: "enterprise", labelKey: "login.tab.enterprise", icon: "user" },
  { id: "wallet", labelKey: "login.tab.wallet", icon: "wallet" },
  { id: "passkey", labelKey: "login.tab.passkey", icon: "fingerprint" },
];

export function LoginPage() {
  const t = useTranslate();
  const { mutate: login, isPending } = useLogin<LoginVars>();
  // After "Lock", greet the user and prefill their email.
  const [lockHint] = useState(readLockHint);
  const [email, setEmail] = useState(lockHint?.email ?? "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("login.error.required");
      return;
    }
    setError(null);
    login(
      { email, password, remember },
      {
        onSuccess: (res) => {
          if (!res.success) setError(res.error?.message ?? "login.error.invalid");
        },
      },
    );
  };

  return (
    <div className="login-page">
      <h1 className="visually-hidden">{t("login.title")}</h1>
      <div className="login-card">
        <section className="login-brand">
          <LumiLogo variant="login" />
          <p className="login-brand__tagline">{t("app.tagline")}</p>
          <hr className="login-brand__rule" />
          <ul className="login-brand__pillars">
            {pillars.map((p) => (
              <li key={p.key}>
                <Icon name={p.icon} size={38} strokeWidth={1.4} />
                <span>{t(p.key)}</span>
              </li>
            ))}
          </ul>
        </section>

        <span className="login-card__divider" aria-hidden="true" />

        <Tabs className="login-methods" defaultSelectedKey="enterprise">
          <TabList aria-label={t("login.tabs.label")} className="login-methods__list">
            {methods.map((m) => (
              <Tab key={m.id} id={m.id} className="login-tab">
                <Icon name={m.icon} size={30} strokeWidth={1.4} />
                <span>{t(m.labelKey)}</span>
              </Tab>
            ))}
          </TabList>

          <TabPanel id="enterprise" className="login-panel">
            <Form className="login-form" onSubmit={onSubmit} validationBehavior="aria">
              {lockHint && (
                <p className="login-locked" role="status">
                  <Icon name="lock" size={22} strokeWidth={1.6} />
                  <span>{t("login.locked", { name: lockHint.name })}</span>
                </p>
              )}
              <TextField className="login-field" type="email" name="email" value={email} onChange={setEmail} autoComplete="username">
                <Label className="login-field__label">{t("login.email.label")}</Label>
                <div className="login-input">
                  <Icon name="mail" size={30} strokeWidth={1.4} className="login-input__icon" />
                  <Input className="login-input__control" placeholder={t("login.email.placeholder")} />
                </div>
              </TextField>

              <TextField
                className="login-field"
                type={showPassword ? "text" : "password"}
                name="password"
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
              >
                <Label className="login-field__label">{t("login.password.label")}</Label>
                <div className="login-input">
                  <Icon name="lock" size={28} strokeWidth={1.5} className="login-input__icon" />
                  <Input className="login-input__control login-input__control--password" placeholder={t("login.password.placeholder")} />
                  <Button
                    className="login-input__toggle"
                    aria-label={t(showPassword ? "login.password.hide" : "login.password.show")}
                    aria-pressed={showPassword}
                    onPress={() => setShowPassword((v) => !v)}
                  >
                    <Icon name={showPassword ? "eye-off" : "eye"} size={32} strokeWidth={1.5} />
                  </Button>
                </div>
              </TextField>

              <div className="login-form__row">
                <Checkbox className="login-check" isSelected={remember} onChange={setRemember}>
                  <span className="login-check__box" aria-hidden="true">
                    <Icon name="check" size={18} strokeWidth={2.4} />
                  </span>
                  <span>{t("login.remember")}</span>
                </Checkbox>
                <Link className="login-link">{t("login.forgot")}</Link>
              </div>

              {error && (
                <p className="login-error" role="alert">
                  {t(error)}
                </p>
              )}

              <div className="login-form__actions">
                <Button type="submit" className="login-btn login-btn--primary" isPending={isPending}>
                  <span>{t(isPending ? "login.submitting" : "login.submit")}</span>
                  <Icon name="arrow-right" size={30} strokeWidth={1.6} />
                </Button>
                <span className="login-form__sep" aria-hidden="true" />
                <Button className="login-btn login-btn--secondary">
                  <Icon name="building" size={36} strokeWidth={1.4} />
                  <span>{t("login.sso")}</span>
                </Button>
              </div>
            </Form>
          </TabPanel>

          <TabPanel id="wallet" className="login-panel login-panel--placeholder">
            <p className="login-panel__hint">{t("login.wallet.hint")}</p>
            <Button className="login-btn login-btn--primary">
              <Icon name="wallet" size={28} strokeWidth={1.5} />
              <span>{t("login.wallet.connect")}</span>
            </Button>
          </TabPanel>

          <TabPanel id="passkey" className="login-panel login-panel--placeholder">
            <p className="login-panel__hint">{t("login.passkey.hint")}</p>
            <Button className="login-btn login-btn--primary">
              <Icon name="fingerprint" size={28} strokeWidth={1.5} />
              <span>{t("login.passkey.use")}</span>
            </Button>
          </TabPanel>
        </Tabs>
      </div>

      <div className="login-appearance">
        <ThemeSwitcher />
      </div>
    </div>
  );
}
