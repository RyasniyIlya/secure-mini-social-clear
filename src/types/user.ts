export type UserRole = "admin" | "moderator" | "manager" | "guest";

export type User = {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  avatarUrl?: string;
  isOnline: boolean;
};
