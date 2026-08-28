import type { DocPage } from "./blocks";
import { AUTHENTICATION } from "./authentication";
import { BATCH } from "./batch";
import { ERRORS } from "./errors";
import { HOME } from "./home";
import { QUICKSTART } from "./quickstart";
import { RESUME } from "./resume";
import { STREAMING } from "./streaming";

export type { Block, DocPage } from "./blocks";
export { AUTHENTICATION, BATCH, ERRORS, HOME, QUICKSTART, RESUME, STREAMING };

export const DOC_PAGES: Record<string, DocPage> = {
  "/": HOME,
  "/quickstart": QUICKSTART,
  "/authentication": AUTHENTICATION,
  "/streaming": STREAMING,
  "/resume": RESUME,
  "/batch": BATCH,
  "/errors": ERRORS,
};
