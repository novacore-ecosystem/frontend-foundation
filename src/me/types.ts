export interface CurrentUser {
    /** User id */
    id: string;
    /** Sign-in name */
    username: string;
    /** Name shown in the UI */
    displayName: string;
    /** Media id of the avatar */
    avatarMediaId: string | null;
    /** Primary email */
    email: string;
    /** Whether the email is verified */
    emailConfirmed: boolean;
    /** Account status */
    status: string | number;
    /** Whether the required profile fields are filled */
    isProfileCompleted: boolean;
    /** Whether the user bypasses permission checks */
    isRoot: boolean;
    /** Role names */
    roles: readonly string[];
    /** Effective permission keys */
    permissions: readonly string[];
}

export interface CurrentUserDetail {
    /** Profile fields */
    user: Record<string, unknown>;
    /** Primary email */
    email: string;
    /** Email waiting for confirmation */
    pendingEmail: string | null;
    /** Whether the email is verified */
    emailConfirmed: boolean;
    /** Assigned roles */
    roles: readonly Record<string, unknown>[];
}

export interface UpdateProfileRequest {
    firstName: string;
    middleName?: string | null;
    lastName: string;
    birthday?: string | null;
    gender: string | number;
    biography?: string | null;
    occupation?: string | null;
    company?: string | null;
    website?: string | null;
    language?: string | null;
    timeZone?: string | null;
    countryCode?: string | null;
}

export interface UpdateBasicInfoRequest {
    displayName?: string | null;
    phoneNumber?: string | null;
}

export interface UpdateAvatarRequest {
    mediaId: string;
    thumbnailMediaId?: string | null;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

export interface ChangeUsernameRequest {
    username: string;
}

export interface RequestEmailChangeRequest {
    newEmail: string;
    password: string;
}

export interface ConfirmEmailChangeRequest {
    code: string;
}
