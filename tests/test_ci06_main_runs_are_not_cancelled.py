"""Merging twice in quick succession must not block, or reorder, a deploy.

The deploy gates require a verdict for the exact commit. `11 Layout` and `14 Accessibility`
cancelled their run on `main` whenever a newer commit landed, so PR #616's merge commit could not
deploy once PR #617 merged 31 seconds later.
"""

from pathlib import Path

import pytest
import yaml

WORKFLOWS = Path(__file__).resolve().parents[1] / ".github" / "workflows"


def _concurrency(name: str) -> dict:
    return yaml.safe_load((WORKFLOWS / name).read_text(encoding="utf-8"))["concurrency"]


@pytest.mark.parametrize("name", ["11-layout.yml", "14-a11y.yml"])
def test_each_main_commit_has_its_own_group(name):
    group = _concurrency(name)["group"]
    assert "github.event_name == 'push' && github.sha || github.ref" in group


@pytest.mark.parametrize("name", ["11-layout.yml", "14-a11y.yml"])
def test_pull_requests_still_cancel_superseded_runs(name):
    assert _concurrency(name)["cancel-in-progress"] is True


def test_frontend_deploys_are_serialised_and_never_cut_short():
    concurrency = _concurrency("06-frontend-deploy.yml")
    assert "${{" not in concurrency["group"], "a per-commit group would let deploys overlap"
    assert concurrency["cancel-in-progress"] is False
