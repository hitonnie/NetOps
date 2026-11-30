const fs = require('node:fs');
const path = require('node:path');

const MAX_SAVE_LENGTH = 50_000_000;

function validSave(json) {
  if (typeof json !== 'string' || json.length > MAX_SAVE_LENGTH) return false;
  try {
    const state = JSON.parse(json);
    return Number.isInteger(state?.version) && Number.isFinite(state.t) &&
      typeof state.net?.devices === 'object' && state.net.devices !== null &&
      Array.isArray(state.employees) && Array.isArray(state.incidents) &&
      Array.isArray(state.tasks) && !!state.tutorial?.flags;
  } catch {
    return false;
  }
}

function readValid(file) {
  try {
    const json = fs.readFileSync(file, 'utf8');
    return validSave(json) ? json : null;
  } catch {
    return null;
  }
}

function replaceFile(file, content) {
  const temp = `${file}.tmp`;
  fs.writeFileSync(temp, content, 'utf8');
  fs.renameSync(temp, file);
}

function createSaveStore(dir) {
  const file = path.join(dir, 'autosave.json');
  const backup = path.join(dir, 'autosave.backup.json');

  return {
    file,
    read(fromBackup = false) {
      return fromBackup ? readValid(backup) : readValid(file);
    },
    write(json) {
      if (!validSave(json)) return false;
      const previous = readValid(file);
      if (previous === json) return true;
      try {
        fs.mkdirSync(dir, { recursive: true });
        // Preserve the good backup if the primary file was damaged.
        if (previous !== null) replaceFile(backup, previous);
        replaceFile(file, json);
        return true;
      } catch {
        return false;
      }
    },
  };
}

module.exports = { createSaveStore };
