import { globSync, readFileSync } from "node:fs";

import { parse } from "@babel/parser";

const files = globSync([
  "apps/*/{src,app,e2e,scripts,.storybook}/**/*.{ts,tsx}",
  "apps/*/*.{ts,tsx}",
  "packages/*/src/**/*.{ts,tsx}",
  "packages/*/*.{ts,tsx}",
]).filter((file) => !file.endsWith(".d.ts"));

const forbidden = new Set([
  "TSAsExpression",
  "TSTypeAssertion",
  "TSNonNullExpression",
  "TSAnyKeyword",
]);
let failures = 0;
for (const file of files) {
  const jsx = file.endsWith(".tsx");
  const source = readFileSync(file, "utf8");
  const { program, comments } = parse(source, {
    sourceType: "module",
    plugins: jsx ? ["typescript", "jsx"] : ["typescript"],
  });
  const app = !/\.(test|spec|stories)\./.test(file);
  const componentFile = jsx && app;
  const typesFile = /(?:\/|\.)types\.ts$/.test(file);
  let component;

  function report(node, message) {
    console.error(file + ":" + node.loc.start.line + " " + message);
    failures++;
  }

  function visit(node) {
    if (!node || typeof node !== "object") {
      return;
    }
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (!node.type) {
      return;
    }
    if (forbidden.has(node.type)) {
      report(node, "Narrow or validate this value instead of using " + node.type);
    }
    if (
      app &&
      !typesFile &&
      ["TSTypeAliasDeclaration", "TSInterfaceDeclaration"].includes(node.type)
    ) {
      report(node, "Move " + node.id.name + " into an adjacent .types.ts file");
    }
    if (componentFile) {
      const fn =
        node.type === "FunctionDeclaration"
          ? node
          : node.type === "VariableDeclarator" &&
              ["ArrowFunctionExpression", "FunctionExpression"].includes(node.init?.type)
            ? node.init
            : undefined;
      if (fn && /^[A-Z]/.test(node.id?.name ?? "")) {
        if (component) {
          report(node, "Split " + node.id.name + " from " + component);
        }
        component = node.id.name;
        if (fn.params[0]?.typeAnnotation?.typeAnnotation.type === "TSTypeLiteral") {
          report(node, "Move inline props into an adjacent .types.ts file");
        }
      }
      if (
        node.type === "CallExpression" &&
        ["api", "storage", "localStorage", "sessionStorage"].includes(node.callee.object?.name)
      ) {
        report(node, "Move the data access into a hook or service");
      }
    }
    for (const child of Object.values(node)) {
      visit(child);
    }
  }
  for (const comment of comments ?? []) {
    if (/@ts-(ignore|expect-error|nocheck)/.test(comment.value)) {
      report(comment, "Remove the TypeScript suppression");
    }
  }
  visit(program);
}
if (failures) {
  process.exitCode = 1;
} else {
  console.log("Architecture checks passed for " + files.length + " TypeScript files.");
}
