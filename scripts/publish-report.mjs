import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rootDir = process.cwd();
const resultsDir = path.join(rootDir, 'allure-results');
const reportDir = path.join(rootDir, 'allure-report');
const worktreeDir = path.join(os.tmpdir(), 'automationCross-gh-pages');

const run = (cmd, cwd = rootDir) => {
    execSync(cmd, { cwd, stdio: 'inherit' });
};

const tryRun = (cmd, cwd = rootDir) => {
    try {
        execSync(cmd, { cwd, stdio: 'pipe' });
        return true;
    } catch {
        return false;
    }
};

if (!fs.existsSync(resultsDir) && !fs.existsSync(reportDir)) {
    console.error('Tidak ada allure-results/ atau allure-report/. Jalankan test dulu.');
    process.exit(1);
}

if (fs.existsSync(worktreeDir)) {
    fs.rmSync(worktreeDir, { recursive: true, force: true });
}
tryRun('git worktree prune');

console.log('Fetching origin/gh-pages...');
const hasRemoteGhPages = tryRun('git fetch origin gh-pages:gh-pages');

if (hasRemoteGhPages || tryRun('git show-ref --verify --quiet refs/heads/gh-pages')) {
    run(`git worktree add "${worktreeDir}" gh-pages`);
} else {
    run(`git worktree add --orphan -b gh-pages "${worktreeDir}"`);
}

try {
    if (fs.existsSync(resultsDir)) {
        const prevHistory = path.join(worktreeDir, 'history');
        if (fs.existsSync(prevHistory)) {
            fs.cpSync(prevHistory, path.join(resultsDir, 'history'), { recursive: true, force: true });
        }
        console.log('Generating Allure report...');
        run('npx allure generate allure-results --clean -o allure-report');
    }

    for (const entry of fs.readdirSync(worktreeDir)) {
        if (entry === '.git') continue;
        fs.rmSync(path.join(worktreeDir, entry), { recursive: true, force: true });
    }

    fs.cpSync(reportDir, worktreeDir, { recursive: true });
    fs.writeFileSync(path.join(worktreeDir, '.nojekyll'), '');

    const status = execSync('git status --porcelain', { cwd: worktreeDir, encoding: 'utf8' }).trim();
    if (!status) {
        console.log('Tidak ada perubahan pada Allure report.');
    } else {
        run('git add -A', worktreeDir);
        run('git commit -m "chore: update Allure report"', worktreeDir);
        run('git push -u origin gh-pages', worktreeDir);
        console.log('Allure report berhasil dipublish ke branch gh-pages.');
    }
} finally {
    tryRun(`git worktree remove --force "${worktreeDir}"`);
    if (fs.existsSync(worktreeDir)) {
        fs.rmSync(worktreeDir, { recursive: true, force: true });
    }
}
