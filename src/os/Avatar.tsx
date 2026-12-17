import { initialsOf, type OsIdentity } from "./identity";

type AvatarProps = { identity: Pick<OsIdentity, "name" | "initials" | "avatarUrl">; size?: "sm" | "md" | "lg" };

/** User avatar: the image when there is one, otherwise the user's initials. */
export function Avatar({ identity, size = "md" }: AvatarProps) {
  return (
    <span className={`os-avatar os-avatar--${size}`} aria-hidden="true">
      {identity.avatarUrl ? <img src={identity.avatarUrl} alt="" className="os-avatar__img" /> : initialsOf(identity)}
    </span>
  );
}
