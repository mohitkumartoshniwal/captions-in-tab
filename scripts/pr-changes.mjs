import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const registryPath = 'src/shared/transcription/models.ts';
const registryTestPath = 'src/shared/transcription/models.test.ts';
const localePath = /^src\/shared\/i18n\/locales\/[^/]+\.json$/;
const documentationPath = /^(?:[^/]+|(?:docs|skills|\.github)\/.+)\.md$/i;
const isPullRequest = process.env.GITHUB_EVENT_NAME === 'pull_request';
// GitHub checks out the proposed merge commit for pull_request events.
const base = 'HEAD^1';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

function output(name, value) {
  appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${JSON.stringify(value)}\n`);
}

function readBase(path) {
  const object = `${base}:${path}`;
  return git('ls-tree', base, '--', path) ? git('show', object) : undefined;
}

async function readRegistry(source) {
  const { default: ts } = await import('typescript');
  const file = ts.createSourceFile(registryPath, source, ts.ScriptTarget.Latest);
  const registry = file.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .find((declaration) => declaration.name.getText(file) === 'MODELS')?.initializer;

  if (!registry || !ts.isArrayLiteralExpression(registry)) {
    throw new Error('Expected MODELS to be an array of model entries.');
  }

  const models = new Map();
  for (const entry of registry.elements) {
    if (!ts.isObjectLiteralExpression(entry)) {
      throw new Error('Expected a model entry with literal ID and name fields.');
    }
    const fields = entry.properties.filter(ts.isPropertyAssignment);
    const id = fields.find((field) => field.name.getText(file) === 'id')?.initializer;
    const name = fields.find((field) => field.name.getText(file) === 'name')?.initializer;
    if (!id || !ts.isStringLiteral(id) || !name || !ts.isStringLiteral(name)) {
      throw new Error('Expected a model entry with literal ID and name fields.');
    }
    if (models.has(id.text)) throw new Error(`Duplicate model ID: ${id.text}`);
    models.set(id.text, name.text);
  }
  return models;
}

function onlyModelLabelsChanged(path, modelLabels) {
  const previous = readBase(path);
  if (previous === undefined || !existsSync(path)) return false;
  const before = JSON.parse(previous);
  const after = JSON.parse(readFileSync(path, 'utf8'));
  return Object.keys({ ...before, ...after }).every(
    (key) => before[key] === after[key] || modelLabels.has(key)
  );
}

const changed = isPullRequest
  ? git('diff', '--name-only', '--no-renames', '-z', base, 'HEAD', '--').split('\0').filter(Boolean)
  : [];
const includesOnlyDocs =
  changed.length > 0 && changed.every((path) => documentationPath.test(path));

if (process.argv[2] === 'docs') {
  output('docs_only', includesOnlyDocs);
} else if (process.argv[2] === 'browser') {
  let modelOnly = false;
  let addedModels = [];
  if (changed.includes(registryPath)) {
    const previous = readBase(registryPath);
    const before = previous === undefined ? new Map() : await readRegistry(previous);
    const after = await readRegistry(readFileSync(registryPath, 'utf8'));
    addedModels = [...after.keys()].filter((id) => !before.has(id));
    const modelLabels = new Set([...before.values(), ...after.values()]);
    modelOnly = changed.every(
      (path) =>
        documentationPath.test(path) ||
        path === registryPath ||
        path === registryTestPath ||
        (localePath.test(path) && onlyModelLabelsChanged(path, modelLabels))
    );
  }
  output('model_only', modelOnly);
  output('added_models', addedModels);
} else {
  throw new Error('Expected docs or browser.');
}
