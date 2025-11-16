import { registerHandlebarsHelpersFromConfig } from "./config";

/**
 * Register Handlebars helpers for pipeline context
 * @deprecated Use registerHandlebarsHelpersFromConfig from config.ts instead
 */
export function registerHandlebarsHelpers(): void {
  registerHandlebarsHelpersFromConfig();
}
