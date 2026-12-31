"""Run: python3 .claude/hooks/test_guard_paths.py

Feeds real payloads to the two path guards. Nothing in the commands is executed.
"""
import json
import os
import re
import subprocess
import sys
import unittest

HOOKS = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HOOKS))


def denied(hook, command):
    r = subprocess.run(
        [sys.executable, os.path.join(HOOKS, hook)],
        input=json.dumps({"tool_input": {"command": command}, "cwd": REPO}),
        capture_output=True, text=True, env={**os.environ, "CLAUDE_PROJECT_DIR": REPO},
    )
    assert r.returncode == 0, r.stderr
    return '"deny"' in r.stdout


def bash_path(path):
    """C:\\x -> /c/x, the form Git Bash uses. Unchanged on POSIX."""
    return re.sub(r"^([A-Za-z]):", lambda m: "/" + m.group(1).lower(), path.replace("\\", "/"))


class WorktreeGuard(unittest.TestCase):
    HOOK = "guard-worktree-path.py"

    def test_allows_inside(self):
        root = bash_path(REPO)
        for cmd in (
            "git worktree add .claude/worktrees/x -b x staging",
            "git worktree add %s/.claude/worktrees/x -b x" % root,
            "cd %s && git worktree add .claude/worktrees/x" % root,
            "git -C %s worktree add .claude/worktrees/x" % root,
        ):
            self.assertFalse(denied(self.HOOK, cmd), cmd)

    def test_denies_outside(self):
        root = bash_path(REPO)
        for cmd in (
            "git worktree add ../x",
            "git worktree add .claude/worktrees/../../x",
            "git worktree add .claude/worktrees-other/x",
            "git worktree add %s-other/x" % root,
            "cd %s && git worktree add ../x" % root,
        ):
            self.assertTrue(denied(self.HOOK, cmd), cmd)


class DeleteGuard(unittest.TestCase):
    HOOK = "guard-delete-outside.py"

    def test_allows_inside(self):
        root = bash_path(REPO)
        for cmd in ("rm -rf dist", "rm -rf %s/dist" % root, "cd %s; rm -rf dist" % root):
            self.assertFalse(denied(self.HOOK, cmd), cmd)

    def test_denies_outside(self):
        root = bash_path(REPO)
        for cmd in ("rm -rf ../x", "rm -rf /", "rm -rf ~", "rm -rf /c", "rm -rf /c/Windows",
                    "rm -rf %s-other" % root, "cd %s; rm -rf ../x" % root):
            self.assertTrue(denied(self.HOOK, cmd), cmd)


if __name__ == "__main__":
    unittest.main()
