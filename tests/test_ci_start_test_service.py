"""``scripts/ci/start_test_service.sh`` survives a registry that refuses, and nothing else.

A stand-in ``docker`` on PATH plays the registries, so no network or daemon is needed.
"""

from __future__ import annotations

import os
import shutil
import subprocess
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "ci" / "start_test_service.sh"

pytestmark = pytest.mark.skipif(
    os.name == "nt" or shutil.which("bash") is None, reason="a bash script for Linux runners"
)

DOCKER = """#!/usr/bin/env bash
echo "$*" >> "$CALLS"
case "$1" in
  pull) for bad in $REFUSING; do [[ "$3" == "$bad"/* ]] && exit 1; done; exit 0 ;;
  inspect) echo "$HEALTH" ;;
esac
"""


@pytest.fixture
def run(tmp_path):
    for name, body in {"docker": DOCKER, "sleep": "#!/usr/bin/env bash\n"}.items():
        stub = tmp_path / name
        stub.write_text(body, encoding="utf-8")
        stub.chmod(0o755)
    calls = tmp_path / "calls"
    calls.touch()

    def _run(service, refusing="", script=SCRIPT, health="healthy"):
        env = {
            **os.environ,
            "PATH": f"{tmp_path}{os.pathsep}{os.environ['PATH']}",
            "CALLS": str(calls),
            "REFUSING": refusing,
            "HEALTH": health,
        }
        done = subprocess.run(
            ["bash", str(script), service], env=env, capture_output=True, text=True, timeout=60
        )
        return done, calls.read_text(encoding="utf-8").splitlines()

    return _run


def _pulls(calls):
    return [c.split()[-1] for c in calls if c.startswith("pull ")]


def test_it_is_executable():
    assert os.access(SCRIPT, os.X_OK)


@pytest.mark.parametrize("service", ["postgres", "redis"])
def test_a_refusing_registry_is_replaced_by_the_next_with_the_same_image(run, service):
    done, calls = run(service, refusing="public.ecr.aws")
    assert done.returncode == 0, done.stdout + done.stderr
    first, second = _pulls(calls)
    assert first.startswith("public.ecr.aws/") and second.startswith("mirror.gcr.io/")
    assert first.split("/")[-1] == second.split("/")[-1]
    started = [c for c in calls if c.startswith("run ")]
    assert len(started) == 1 and started[0].endswith(second)


def test_it_fails_and_starts_nothing_when_every_registry_refuses(run):
    done, calls = run("postgres", refusing="public.ecr.aws mirror.gcr.io docker.io")
    assert done.returncode == 1
    assert "::error::No registry served postgres" in done.stdout
    assert len(_pulls(calls)) == 6
    assert not [c for c in calls if c.startswith("run ")]


def test_it_fails_when_the_service_never_becomes_healthy(run, tmp_path):
    quick = tmp_path / "quick.sh"
    source = SCRIPT.read_text(encoding="utf-8")
    assert "HEALTH_TIMEOUT=90" in source
    quick.write_text(source.replace("HEALTH_TIMEOUT=90", "HEALTH_TIMEOUT=1"), encoding="utf-8")
    done, _ = run("redis", script=quick, health="starting")
    assert done.returncode == 1
    assert "was not healthy" in done.stdout


def test_an_unknown_service_is_refused(run):
    done, calls = run("mysql")
    assert done.returncode == 2
    assert calls == []
