import type { DocPage } from "./blocks";
import { AUTHENTICATION } from "./authentication";
import { BATCH } from "./batch";
import { ENDPOINTS } from "./endpoints";
import { ERRORS } from "./errors";
import { HOME } from "./home";
import { LIMITS } from "./limits";
import { PRICING } from "./pricing";
import { QUICKSTART } from "./quickstart";
import { RESUME } from "./resume";
import { RETENTION } from "./retention";
import { STREAMING } from "./streaming";

export type { Block, DocPage } from "./blocks";
export {
  AUTHENTICATION,
  BATCH,
  ENDPOINTS,
  ERRORS,
  HOME,
  LIMITS,
  PRICING,
  QUICKSTART,
  RESUME,
  RETENTION,
  STREAMING,
};

export const DOC_PAGES: Record<string, DocPage> = {
  "/": HOME,
  "/quickstart": QUICKSTART,
  "/authentication": AUTHENTICATION,
  "/streaming": STREAMING,
  "/resume": RESUME,
  "/batch": BATCH,
  "/errors": ERRORS,
  "/limits": LIMITS,
  "/endpoints": ENDPOINTS,
  "/pricing": PRICING,
  "/retention": RETENTION,
};
