import type { DocPage } from "./blocks";
import { AUTHENTICATION } from "./authentication";
import { ERRORS } from "./errors";
import { HOME } from "./home";
import { QUICKSTART } from "./quickstart";
import { STREAMING } from "./streaming";

export type { Block, DocPage } from "./blocks";
export { AUTHENTICATION, ERRORS, HOME, QUICKSTART, STREAMING };

export const DOC_PAGES: Record<string, DocPage> = {
  "/": HOME,
  "/quickstart": QUICKSTART,
  "/authentication": AUTHENTICATION,
  "/streaming": STREAMING,
  "/errors": ERRORS,
};
