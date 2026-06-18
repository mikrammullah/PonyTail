// opencode-ponytail — root-level entry point for npm install.
//
// OpenCode loads this as a server plugin — add to your opencode.json:
//   { "plugin": ["opencode-ponytail"] }
//
// The real plugin lives in .opencode/plugins/ponytail.mjs; this file re-exports
// it so the package can be consumed by name from node_modules.

export { default } from './.opencode/plugins/ponytail.mjs';
