import { endpoint } from "../http/endpoint";
import { HttpMethods, type HttpMethod } from "../http/types";
import type {
    ChangePasswordRequest,
    ChangeUsernameRequest,
    ConfirmEmailChangeRequest,
    CurrentUser,
    CurrentUserDetail,
    RequestEmailChangeRequest,
    UpdateAvatarRequest,
    UpdateBasicInfoRequest,
    UpdateProfileRequest,
} from "./types";

const define = <TRequest, TResponse = void>(method: HttpMethod, path: string) =>
    endpoint<TRequest, TResponse>({ method, path });

/**
 * Endpoints of the signed-in user on the accounts service
 */
export const MeEndpoints = {
    get: define<void, CurrentUser>(HttpMethods.Get, "/me"),
    getDetail: define<void, CurrentUserDetail>(HttpMethods.Get, "/me/detail"),
    updateProfile: define<UpdateProfileRequest>(HttpMethods.Put, "/me/profile"),
    updateBasicInfo: define<UpdateBasicInfoRequest>(
        HttpMethods.Put,
        "/me/basic-info"),
    updateAvatar: define<UpdateAvatarRequest>(HttpMethods.Put, "/me/avatar"),
    removeAvatar: define<void>(HttpMethods.Delete, "/me/avatar"),
    changePassword: define<ChangePasswordRequest>(
        HttpMethods.Put,
        "/me/password"),
    changeUsername: define<ChangeUsernameRequest>(
        HttpMethods.Put,
        "/me/username"),
    requestEmailChange: define<RequestEmailChangeRequest>(
        HttpMethods.Put,
        "/me/email"),
    confirmEmailChange: define<ConfirmEmailChangeRequest>(
        HttpMethods.Post,
        "/me/email/confirm"),
} as const;
