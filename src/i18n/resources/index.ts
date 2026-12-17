import type { Locale } from "../locale";
import { en } from "./en";
import { vi } from "./vi";
import { zhCN } from "./zh-CN";

/** The platform's own translation resources, keyed by Locale */
export const TRANSLATION_RESOURCES: Record<Locale, typeof en> = {
    en,
    vi,
    "zh-CN": zhCN,
};

export { en, vi, zhCN };
