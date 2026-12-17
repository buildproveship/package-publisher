/* Workflow contracts run under Node. The shell gate also checks YAML with actionlint. */
import { defineConfig } from "eslint/config";

export default defineConfig([{ ignores: [".claude/**", "node_modules/**"] }]);
