/** The signed-in user as the OS shell expects it from the auth provider's getIdentity(). */
export type OsIdentity = {
  id: string;
  name: string;
  email: string;
  role?: string;
  /** Shown in the avatar when there is no image. */
  initials?: string;
  avatarUrl?: string;
  /** Full Web3 wallet address (shown shortened). */
  wallet?: string;
};

/** "0x12ab34…9f3c" style shortening for wallet addresses. */
export const shortAddress = (address: string, head = 6, tail = 4) =>
  address.length > head + tail + 1 ? `${address.slice(0, head)}…${address.slice(-tail)}` : address;

export const initialsOf = (identity: Pick<OsIdentity, "name" | "initials">) =>
  identity.initials ||
  identity.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
