import type { en } from "../en";
import { admin } from "./admin";
import { auth } from "./auth";
import { common } from "./common";
import { errors } from "./errors";
import { navigation } from "./navigation";
import { validation } from "./validation";

/** The Vietnamese translation resource. Shape-checked against `typeof en` — see `../en/index.ts`. */
export const vi = {
    common,
    navigation,
    admin,
    auth,
    validation,
    errors,
} as const satisfies typeof en;
