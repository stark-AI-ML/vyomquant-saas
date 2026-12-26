"""`16 Publish Article` can write to main, so what it may write and what it starts are pinned."""

import importlib.util
import re
import subprocess
from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parents[1]
WORKFLOWS = REPO / ".github" / "workflows"


def _workflow(name):
    return yaml.safe_load((WORKFLOWS / name).read_text(encoding="utf-8"))


def _script(name):
    spec = importlib.util.spec_from_file_location(name, REPO / "scripts" / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


PUBLISH = _workflow("16-publish-article.yml")
RUNS = "\n".join(s.get("run", "") for s in PUBLISH["jobs"]["publish"]["steps"])
#: The gates by the name `require_tests_passed.py` looks up.
FILES = {_workflow(p.name)["name"]: p.name for p in WORKFLOWS.glob("*.yml")}


def test_it_starts_every_gate_the_deploy_requires_and_each_can_be_started():
    deploy = _workflow("06-frontend-deploy.yml")
    required = next(s["env"]["GATE_WORKFLOW_NAMES"] for s in deploy["jobs"]["deploy-frontend"]["steps"]
                    if "GATE_WORKFLOW_NAMES" in s.get("env", {})).split(",")
    started = re.search(r'GATES="([^"]+)"', RUNS)[1].split()
    assert sorted(f"{gate}.yml" for gate in started) == sorted(FILES[name] for name in required)
    for name in [*started, "06-frontend-deploy"]:
        # PyYAML reads the bare `on:` key as True.
        assert "workflow_dispatch" in _workflow(f"{name}.yml")[True], name


def test_a_dispatched_frontend_gate_is_not_skipped():
    step = next(s for s in _workflow("01-pr-check.yml")["jobs"]["frontend-tests"]["steps"]
                if s.get("id") == "changes")
    assert '"${{ github.event_name }}" != "pull_request"' in step["run"]


def test_only_the_job_that_runs_no_package_code_can_write():
    assert PUBLISH["permissions"] == {"contents": "read"}
    assert "permissions" not in PUBLISH["jobs"]["prepare"]
    assert not re.search(r"\b(npm|npx|node|pip|python)\b", RUNS)
    assert "--force" not in RUNS


def test_it_is_off_without_the_feed_address_and_runs_on_main_only():
    condition = PUBLISH["jobs"]["prepare"]["if"]
    assert "vars.BLOG_FEED_URL != ''" in condition and "refs/heads/main" in condition


def test_nothing_from_the_feed_is_pasted_into_a_script():
    for job in PUBLISH["jobs"].values():
        for step in job["steps"]:
            assert "${{" not in step.get("run", ""), step["name"]


def test_the_freshness_check_ignores_exactly_what_is_committed():
    committed = re.search(r'for f in "\$ARTICLE" (.+?); do', RUNS)[1].split()
    assert set(_script("check_deploy_freshness").ARTICLE_PATHS) == {
        "algo22-terminal/src/content/blog", *(f"algo22-terminal/{path}" for path in committed)}


def test_an_article_commit_does_not_make_the_backend_look_stale(tmp_path, monkeypatch):
    freshness = _script("check_deploy_freshness")

    def git(*args):
        return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *args],
                              cwd=tmp_path, check=True, capture_output=True, text=True).stdout.strip()

    def commit(path):
        file = tmp_path / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(file.read_text() + "x" if file.exists() else "x")
        git("add", ".")
        git("commit", "-m", path)
        return git("rev-parse", "HEAD")

    git("init", "-b", "main")
    monkeypatch.chdir(tmp_path)
    commit("backend_app/main.py")
    site = commit("algo22-terminal/src/App.jsx")
    commit("algo22-terminal/src/content/blog/a.md")
    commit("algo22-terminal/public/sitemap.xml")
    assert freshness.latest_backend_commit("main") == site
    backend = commit("backend_app/main.py")
    assert freshness.latest_backend_commit("main") == backend


def test_only_an_article_that_came_from_the_feed_is_replaced():
    assert "was not published from Growth OS" in RUNS and '^revision: "[0-9]+"$' in RUNS
