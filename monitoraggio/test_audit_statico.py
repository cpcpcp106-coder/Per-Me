"""Prove con risorse realmente mancanti: un rapporto con errori deve fermare la CI."""
import contextlib
import io
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import audit_statico


class StaticAuditFailures(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.write("index.html", '<html><head><title>Prova</title></head>'
                   '<body><main id="contenuto"><h1>Prova</h1>'
                   '<a href="#contenuto">Vai al contenuto</a></main></body></html>')
        self.write("dati/ricette-mediterranee.json", '{"ricette":[]}')
        self.write("app/manifest.webmanifest", '{"icons":[{"src":"icon.png"}]}')
        self.write("app/icon.png", "icon fixture")
        self.write("app/sw.js", "const SHELL=['./main.js'];")
        self.write("app/main.js", "// fixture")
        self.write("sitemap.xml", '<urlset><url><loc>https://cpcpcp106-coder.github.io/Per-Me/</loc></url></urlset>')

    def write(self, name, content):
        target = self.root / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")

    def run_audit(self):
        output = self.root / "report.json"
        with patch.object(audit_statico, "ROOT", self.root), \
             patch.object(audit_statico, "source_state", return_value={"commit": "fixture"}), \
             contextlib.redirect_stdout(io.StringIO()):
            code = audit_statico.main(output)
        return code, json.loads(output.read_text(encoding="utf-8"))

    def test_valid_site_succeeds(self):
        code, report = self.run_audit()
        self.assertEqual(code, 0)
        self.assertEqual(report["status"], "PASS")
        self.assertEqual(report["errors"], {})

    def test_missing_image_fails_and_keeps_details(self):
        self.write("index.html", '<img src="foto-inesistente.webp" alt="Prova">')
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertEqual(report["errors"]["broken_files"], 1)
        self.assertEqual(report["links"]["broken_local"][0]["target"], "foto-inesistente.webp")

    def test_control_character_in_html_fails(self):
        self.write("index.html", '<h1>Prova</h1>\x02')
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertEqual(report["errors"]["invalid_html_controls"], 1)
        self.assertEqual(report["html_structure"]["invalid_controls"][0]["codepoint"], "U+0002")

    def test_unclosed_figure_fails(self):
        self.write("index.html", '<figure><figcaption>Prova</figcaption>')
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertEqual(report["errors"]["figure_structure"], 1)

    def test_missing_anchor_in_subdirectory_fails(self):
        self.write("index.html", '<a href="strumenti/prova.html#assente">Prova</a>')
        self.write("strumenti/prova.html", '<h1 id="presente">Prova</h1>')
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertEqual(report["errors"]["broken_anchors"], 1)
        self.assertEqual(report["links"]["broken_anchors"][0]["target"], "strumenti/prova.html")

    def test_sitemap_omission_fails(self):
        self.write("nuova-guida.html", '<h1>Guida nuova</h1>')
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertIn("nuova-guida.html", report["seo"]["missing_from_sitemap"])

    def test_sitemap_nonexistent_page_fails(self):
        self.write("sitemap.xml", '<urlset><url><loc>https://cpcpcp106-coder.github.io/Per-Me/assente.html</loc></url></urlset>')
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertIn("assente.html", report["seo"]["sitemap_not_indexable"])

    def test_missing_manifest_icon_fails(self):
        (self.root / "app/icon.png").unlink()
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertEqual(report["errors"]["manifest_icons_missing"], 1)

    def test_missing_service_worker_resource_fails(self):
        (self.root / "app/main.js").unlink()
        code, report = self.run_audit()
        self.assertEqual(code, 1)
        self.assertEqual(report["errors"]["sw_shell_missing"], 1)

    def test_dependencies_and_build_output_are_excluded(self):
        for folder in ("node_modules", "_site", ".git"):
            self.write(folder + '/broken.html', '<img src="assente.png">')
        code, report = self.run_audit()
        self.assertEqual(code, 0)
        self.assertEqual(report["scope"]["html_total"], 1)

    def test_new_untracked_guides_mark_the_source_as_modified(self):
        subprocess.run(["git", "init", "-q", str(self.root)], check=True,
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        with patch.object(audit_statico, "ROOT", self.root):
            state = audit_statico.source_state()
        self.assertTrue(state["working_tree_modified"])

    def test_cli_failure_writes_a_fresh_report_and_preserves_old_snapshot(self):
        self.write("index.html", '<img src="assente.webp" alt="Prova">')
        old_snapshot = '{"status":"PASS","snapshot":"precedente"}'
        self.write("monitoraggio/ultimo-audit-statico.json", old_snapshot)
        script = self.root / "monitoraggio/audit_statico.py"
        shutil.copyfile(Path(audit_statico.__file__), script)
        output = self.root / "runner-temp/ultimo-audit-statico.json"
        output.parent.mkdir()
        result = subprocess.run([sys.executable, str(script), "--output", str(output)],
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        self.assertEqual(result.returncode, 1, result.stderr)
        fresh = json.loads(output.read_text(encoding="utf-8"))
        self.assertEqual(fresh["status"], "FAIL")
        self.assertEqual(fresh["errors"]["broken_files"], 1)
        self.assertEqual((self.root / "monitoraggio/ultimo-audit-statico.json")
                         .read_text(encoding="utf-8"), old_snapshot)


if __name__ == "__main__":
    unittest.main()
