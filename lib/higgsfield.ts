import "server-only";

// App code imports this file, so the Higgsfield key can never reach the browser.
// Scripts import ./higgsfield-core directly, because "server-only" throws outside Next.js.
export * from "./higgsfield-core";
