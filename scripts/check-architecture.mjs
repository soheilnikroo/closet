import { globSync, readFileSync } from "node:fs";

import { parse } from "@babel/parser";

const files = globSync([
  "*.{js,mjs,cjs,ts}",
  "scripts/**/*.{ts,js,mjs,cjs}",
  "apps/*/{src,app,e2e,scripts,.storybook}/**/*.{ts,tsx,js,jsx,mjs,cjs,css}",
  "apps/*/*.{ts,tsx,js,mjs,cjs}",
  "packages/*/src/**/*.{ts,tsx,js,jsx,mjs,cjs,css}",
  "packages/*/*.{ts,tsx,js,mjs,cjs}",
]).filter((file) => !file.endsWith(".d.ts"));

function componentFunction(node) {
  if (node.type === "FunctionDeclaration") {
    return node;
  }
  if (
    node.type === "VariableDeclarator" &&
    ["ArrowFunctionExpression", "FunctionExpression"].includes(node.init?.type)
  ) {
    return node.init;
  }
  return undefined;
}

function moduleSource(node) {
  switch (node.type) {
    case "ImportDeclaration":
    case "ExportNamedDeclaration":
    case "ExportAllDeclaration":
    case "ImportExpression":
      return node.source;
    case "TSImportType":
      return node.argument;
    case "TSExternalModuleReference":
      return node.expression;
    case "CallExpression":
      if (node.callee.type === "Import" || node.callee.name === "require") {
        return node.arguments[0];
      }
      break;
  }
  return undefined;
}

const userFacingAttributes = new Set([
  "accessibilityHint",
  "accessibilityLabel",
  "accessibilityValue",
  "alt",
  "aria-label",
  "aria-description",
  "aria-valuetext",
  "description",
  "hint",
  "label",
  "placeholder",
  "supportingText",
  "title",
]);

function hasLiteralText(node) {
  if (!node) {
    return false;
  }
  switch (node.type) {
    case "StringLiteral":
    case "JSXText":
      return /\p{L}/u.test(node.value);
    case "JSXExpressionContainer":
      return hasLiteralText(node.expression);
    case "TemplateLiteral":
      return node.quasis.some((part) => /\p{L}/u.test(part.value.raw));
    case "ConditionalExpression":
      return hasLiteralText(node.consequent) || hasLiteralText(node.alternate);
    case "LogicalExpression":
      return hasLiteralText(node.right);
    case "BinaryExpression":
      return node.operator === "+" && (hasLiteralText(node.left) || hasLiteralText(node.right));
    default:
      return false;
  }
}

function conditionSize(node) {
  if (node.type !== "LogicalExpression" || node.operator === "??") {
    return 1;
  }
  return conditionSize(node.left) + conditionSize(node.right);
}

const forbidden = new Set([
  "TSAsExpression",
  "TSTypeAssertion",
  "TSNonNullExpression",
  "TSAnyKeyword",
]);
let failures = 0;
for (const file of files) {
  const jsx = /\.[jt]sx$/.test(file);
  const source = readFileSync(file, "utf8");
  if (file.endsWith(".css")) {
    for (const [index, line] of source.split("\n").entries()) {
      if (/^\s*@import\s+(?:url\(\s*)?["']?\.{1,2}\//.test(line)) {
        console.error(file + ":" + (index + 1) + " Use a stylesheet alias");
        failures++;
      }
    }
    continue;
  }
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

  function visit(node, insideTernary = false) {
    if (!node || typeof node !== "object") {
      return;
    }
    if (Array.isArray(node)) {
      for (const element of node) {
        visit(element, insideTernary);
      }
      return;
    }
    if (!node.type) {
      return;
    }
    if (app && node.type === "LogicalExpression" && conditionSize(node) > 4) {
      report(node, "Give the decisions in this condition meaningful names or use early returns");
    }
    const specifier = moduleSource(node);
    const importPath = specifier?.value ?? specifier?.quasis?.[0]?.value.cooked;
    if (typeof importPath === "string" && /^\.{1,2}(?:\/|$)/.test(importPath)) {
      report(node, "Use a workspace alias for " + importPath);
    }
    const conditional = node.type === "ConditionalExpression";
    if (conditional && insideTernary) {
      report(node, "Replace nested ternaries with named values or explicit branches");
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
      if (
        node.type === "JSXAttribute" &&
        userFacingAttributes.has(node.name.name) &&
        hasLiteralText(node.value)
      ) {
        report(node, "Read " + node.name.name + " from locale resources");
      }
      if (node.type === "JSXElement" || node.type === "JSXFragment") {
        for (const child of node.children) {
          if (hasLiteralText(child)) {
            report(child, "Read visible text from locale resources");
          }
        }
      }
      const fn = componentFunction(node);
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
      visit(child, insideTernary || conditional);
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
  process.stdout.write("Architecture checks passed for " + files.length + " source files.\n");
}
