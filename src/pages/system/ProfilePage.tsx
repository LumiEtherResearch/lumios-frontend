import { useGetIdentity, useTranslate } from "@refinedev/core";
import { AttributeList, Avatar, Panel, shortAddress, type OsIdentity } from "../../os";
import { SystemPage } from "./SystemPage";

export function ProfilePage() {
  const t = useTranslate();
  const { data: identity } = useGetIdentity<OsIdentity>();
  return (
    <SystemPage id="profile" labelKey="system.profile" icon="user" route="/profile">
      <h1 className="system-page__title">{t("system.profile.title")}</h1>
      {identity && (
        <div className="system-page__grid">
          <Panel title={t("system.profile.account")}>
            <div className="system-profile">
              <Avatar identity={identity} size="lg" />
              <div>
                <p className="system-profile__name">{identity.name}</p>
                <p className="system-profile__email">{identity.email}</p>
              </div>
            </div>
            <AttributeList
              columns={2}
              items={[
                { id: "name", label: t("system.profile.name"), value: identity.name },
                { id: "email", label: t("system.profile.email"), value: identity.email },
                { id: "role", label: t("system.profile.role"), value: identity.role ?? "—" },
                {
                  id: "wallet",
                  label: t("system.profile.wallet"),
                  value: identity.wallet ? <span title={identity.wallet}>{shortAddress(identity.wallet, 10, 8)}</span> : "—",
                },
              ]}
            />
          </Panel>
        </div>
      )}
    </SystemPage>
  );
}
