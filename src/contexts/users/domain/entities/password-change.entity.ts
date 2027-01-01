export type PasswordChange = {
  currentPassword: string;
  newPassword: string;
  // Says which session stays open
  refreshToken: string;
};
