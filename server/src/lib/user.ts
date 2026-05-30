export type SafeUser = {
  id: string;
  name: string;
  username: string;
  role: "admin" | "moderator" | "manager" | "guest";
  avatarUrl?: string | null;
  isOnline: boolean;
};

export function toSafeUser(user: {
  id: string;
  name: string;
  username: string;
  role: SafeUser["role"];
  avatarUrl?: string | null;
  isOnline: boolean;
}): SafeUser {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isOnline: user.isOnline,
  };
}
