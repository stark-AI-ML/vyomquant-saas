"""The frontend deploy's bundle checks must survive code splitting.

They used to read `ls dist/assets/index-*.js | head -1`. Once the build emitted several
`index-*.js` files and moved the Supabase client to its own chunk, that picked the wrong file: a
correct build was refused, and the "no service role key" and "no localhost" checks were reading
one file out of dozens. These tests run the real step scripts against a split build.
"""

import subprocess
from pathlib import Path

import pytest
import yaml

WORKFLOW = Path(__file__).resolve().parents[1] / ".github" / "workflows" / "06-frontend-deploy.yml"
SUPABASE = "Verify Supabase configuration embedded in build"
API = "Verify production API configuration embedded in build"
METADATA = "Record build artifact metadata"

URL = "https://exampleproject.supabase.co"
KEY = "eyJexample.anon.key"


def _script(name: str) -> str:
    jobs = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))["jobs"]
    return next(s["run"] for s in jobs["deploy-frontend"]["steps"] if s.get("name") == name)


@pytest.fixture
def dist(tmp_path):
    assets = tmp_path / "dist" / "assets"
    assets.mkdir(parents=True)
    (assets / "index-AAA.js").write_text("export const unrelated = 1", encoding="utf-8")
    (assets / "index-ZZZ.js").write_text(
        'const api="https://app.vyomquant.in",ws="wss://app.vyomquant.in"', encoding="utf-8")
    (assets / "supabase-BBB.js").write_text(
        f'createClient("{URL}","{KEY}");host.endsWith(".supabase.co")', encoding="utf-8")
    (tmp_path / "dist" / "index.html").write_text(
        '<script type="module" src="/assets/index-ZZZ.js"></script>', encoding="utf-8")
    return tmp_path


def _run(name, cwd, **env):
    output = cwd / "github_output"
    result = subprocess.run(
        ["bash", "-e", "-c", _script(name)], cwd=cwd, capture_output=True, text=True,
        env={"PATH": "/usr/bin:/bin", "GITHUB_OUTPUT": str(output), **env})
    return result, output.read_text(encoding="utf-8") if output.exists() else ""


def _supabase(cwd, url=URL, key=KEY):
    return _run(SUPABASE, cwd, EXPECTED_SUPABASE_URL=url, EXPECTED_SUPABASE_ANON_KEY=key)[0]


def test_a_correct_split_build_passes(dist):
    for result in (_supabase(dist), _supabase(dist, url=URL + "\n"), _run(API, dist)[0]):
        assert result.returncode == 0, result.stdout + result.stderr


@pytest.mark.parametrize("missing", [URL, KEY])
def test_a_missing_value_is_refused(dist, missing):
    chunk = dist / "dist" / "assets" / "supabase-BBB.js"
    chunk.write_text(chunk.read_text(encoding="utf-8").replace(missing, "undefined"), encoding="utf-8")
    assert _supabase(dist).returncode == 1


@pytest.mark.parametrize("values", [{"url": ""}, {"key": "\n"}])
def test_an_unset_secret_is_refused(dist, values):
    assert _supabase(dist, **values).returncode == 1


def test_a_service_role_key_in_any_chunk_is_refused(dist):
    (dist / "dist" / "assets" / "Admin-CCC.js").write_text('role="service_role"', encoding="utf-8")
    assert _supabase(dist).returncode == 1


def test_a_localhost_fallback_in_any_chunk_is_refused(dist):
    (dist / "dist" / "assets" / "Admin-CCC.js").write_text('u="http://localhost:8000"', encoding="utf-8")
    assert _run(API, dist)[0].returncode == 1


def test_a_build_without_the_production_api_host_is_refused(dist):
    (dist / "dist" / "assets" / "index-ZZZ.js").write_text("const api=undefined", encoding="utf-8")
    assert _run(API, dist)[0].returncode == 1


def test_the_recorded_bundle_is_the_one_the_page_loads(dist):
    result, output = _run(METADATA, dist)
    assert result.returncode == 0, result.stderr
    assert "BUNDLE_NAME=index-ZZZ.js" in output


def test_no_step_picks_a_bundle_by_hash_order():
    assert "ls dist/assets/index-*.js" not in WORKFLOW.read_text(encoding="utf-8")
