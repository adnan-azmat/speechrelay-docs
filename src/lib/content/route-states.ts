// Copy for the route-level not-found and error pages (#167). Like all of this
// site's prose it lives under src/lib/content, so the wording is reviewed and
// tested in one place rather than inside a route module.
export const NOT_FOUND = {
  title: "That page does not exist",
  body: "The address you followed is not one of this documentation's pages. It may have been mistyped, or the page may have moved.",
  back: "Back to the documentation home",
} as const;

export const ROUTE_ERROR = {
  title: "This page could not be shown",
  body: "The page stopped before it finished loading. Trying again often works.",
  retry: "Try again",
  back: "Back to the documentation home",
} as const;
