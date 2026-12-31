import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = resolve(appDir, "../..");
const BASELINE_PATH = join(appDir, "locales", "untranslated-baseline.json");
const PLUGIN_DICTIONARY_DIRS = [
  "plugins/thread-list/app",
  "plugins/navigation/app",
  "plugins/composer/src",
];
const VISIBLE_ATTRIBUTES = new Set([
  "aria-label",
  "alt",
  "confirmLabel",
  "description",
  "emptyMessage",
  "heading",
  "label",
  "message",
  "mobileTitle",
  "placeholder",
  "title",
  "tooltip",
]);
const SKIPPED_FILE =
  /\.(?:test|stories|fixtures)\.tsx?$|\.d\.ts$|fixtures|story-|harness/u;

function sourceFiles(dir, extension) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && extension.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter(
      (path) => !SKIPPED_FILE.test(path) && !path.includes("node_modules"),
    );
}

function parse(path, text) {
  return ts.createSourceFile(
    path,
    text,
    ts.ScriptTarget.Latest,
    true,
    path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
}

function isVisibleText(text) {
  return /[A-Za-z]{2,}/u.test(text) && /^[^a-z]|\s/u.test(text);
}

export function findHardcodedStrings(path, text) {
  const found = [];
  const add = (value) => {
    const normalized = value.replace(/\s+/gu, " ").trim();
    if (isVisibleText(normalized)) found.push(normalized);
  };
  const addExpression = (node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      add(node.text);
    } else if (ts.isTemplateExpression(node)) {
      add(
        node.head.text +
          node.templateSpans.map((span) => `{}${span.literal.text}`).join(""),
      );
    } else if (ts.isConditionalExpression(node)) {
      addExpression(node.whenTrue);
      addExpression(node.whenFalse);
    } else if (ts.isParenthesizedExpression(node)) {
      addExpression(node.expression);
    } else if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind !== ts.SyntaxKind.EqualsEqualsEqualsToken
    ) {
      addExpression(node.right);
    }
  };
  const visit = (node) => {
    if (ts.isJsxText(node)) {
      add(node.text);
    } else if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent)) {
      if (node.expression) addExpression(node.expression);
    } else if (
      ts.isJsxAttribute(node) &&
      VISIBLE_ATTRIBUTES.has(node.name.getText()) &&
      node.initializer
    ) {
      if (ts.isStringLiteral(node.initializer)) add(node.initializer.text);
      else if (node.initializer.expression) {
        addExpression(node.initializer.expression);
      }
    } else if (
      ts.isCallExpression(node) &&
      /^(?:appToast|toast)(?:\.|$)/u.test(node.expression.getText()) &&
      node.arguments[0]
    ) {
      addExpression(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(path, text));
  return found.sort();
}

export function findMissingDictionaryKeys(dictionaryText, files) {
  const keys = new Set();
  const visitDictionary = (node) => {
    if (ts.isPropertyAssignment(node)) {
      keys.add(node.name.text ?? node.name.getText());
    }
    ts.forEachChild(node, visitDictionary);
  };
  visitDictionary(parse("language.ts", dictionaryText));
  const missing = new Set();
  for (const { path, text } of files) {
    const visit = (node) => {
      if (
        ts.isCallExpression(node) &&
        /^(?:t|translateMessage)$/u.test(node.expression.getText()) &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0]) &&
        !keys.has(node.arguments[0].text)
      ) {
        missing.add(node.arguments[0].text);
      }
      ts.forEachChild(node, visit);
    };
    visit(parse(path, text));
  }
  return [...missing].sort();
}

function scanApp() {
  const byFile = {};
  for (const path of sourceFiles(join(appDir, "src"), /\.tsx$/u).sort()) {
    const strings = findHardcodedStrings(path, readFileSync(path, "utf8"));
    if (strings.length > 0) {
      byFile[relative(appDir, path).replaceAll("\\", "/")] = strings;
    }
  }
  return byFile;
}

export function diffStrings(baseline, current) {
  const remaining = [...baseline];
  return current.filter((value) => {
    const index = remaining.indexOf(value);
    if (index === -1) return true;
    remaining.splice(index, 1);
    return false;
  });
}

export function checkUntranslatedStrings() {
  const problems = [];
  const baseline = existsSync(BASELINE_PATH)
    ? JSON.parse(readFileSync(BASELINE_PATH, "utf8"))
    : {};
  const added = Object.entries(scanApp()).flatMap(([file, strings]) =>
    diffStrings(baseline[file] ?? [], strings).map(
      (value) => `  - ${file}: ${value}`,
    ),
  );
  if (added.length > 0) {
    problems.push(
      `Hardcoded interface text that bypasses translation (${added.length}). Wrap it with useLingui, or record it with "pnpm --filter @bb/app i18n:baseline" to translate later:\n${added.join("\n")}`,
    );
  }
  for (const dir of PLUGIN_DICTIONARY_DIRS) {
    const absolute = join(repoDir, dir);
    const files = sourceFiles(absolute, /\.tsx?$/u).map((path) => ({
      path,
      text: readFileSync(path, "utf8"),
    }));
    const missing = findMissingDictionaryKeys(
      readFileSync(join(absolute, "language.ts"), "utf8"),
      files,
    );
    if (missing.length > 0) {
      problems.push(
        `${dir}/language.ts has no Russian text for:\n${missing.map((key) => `  - ${key}`).join("\n")}`,
      );
    }
  }
  return problems;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  if (process.argv.includes("--update")) {
    writeFileSync(BASELINE_PATH, `${JSON.stringify(scanApp(), null, 2)}\n`);
  } else {
    const problems = checkUntranslatedStrings();
    if (problems.length > 0) {
      console.error(problems.join("\n\n"));
      process.exit(1);
    }
  }
}
