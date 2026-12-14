#!/usr/bin/env python3
"""Build a review candidate with synthetic research content, never the private draft.

Copies an allowlist of site files. No deployment and no institutional approval implied.
Usage: python3 scripts/export_public.py
"""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'public-candidate'
if DEST.exists():
    raise SystemExit('public-candidate already exists. Move it aside before exporting again.')
DEST.mkdir()
(DEST/'assets/images').mkdir(parents=True)
for name in ['index.html','project.html','about.html','contact.html','supply-hub.html','grimvale.html','journal-database.html']:
    shutil.copy2(ROOT/name,DEST/name)
shutil.copy2(ROOT/'Jim_Castellvi_Resume.pdf', DEST/'Jim_Castellvi_Resume.pdf')
documents = Path('assets/supply-hub-documents')
(DEST/documents).mkdir()
for name in [
    'supply-hub-user-manual.pdf', 'problem-statement.pdf', 'stakeholder-analysis.pdf',
    'as-is-supply-fulfillment.pdf', 'as-is-process-model.pdf', 'requirements-document.pdf',
    'to-be-process-document.pdf', 'to-be-process-model.pdf', 'gap-analysis.pdf',
]:
    shutil.copy2(ROOT/documents/name, DEST/documents/name)
for name in ['site.css','site.js','supply-hub.js','resume-download.js']:
    shutil.copy2(ROOT/'assets'/name,DEST/'assets'/name)
for name in ['1788324295054.jpg','DBMS_ERD.png','mm_moblie.png','MM_feedback.png','Moonlit City Lo-Fi Focus.png','MM_email.png','MM_to_be.png','MM_Request.png','MM_desktop.png','MM_Priority_dash.png','MM_As_is.png','MM_fulfilment.png','MM_email_closure.png','MM_calc.png','supply-calculator-original.png']:
    shutil.copy2(ROOT/'assets/images'/name,DEST/'assets/images'/name)
(DEST/'assets/grimvale').mkdir()
for name in ['dungeon-class-diagram.png', 'combat-screenshot.png', 'replay.js']:
    shutil.copy2(ROOT/'assets/grimvale'/name, DEST/'assets/grimvale'/name)
# Reuse only the common shell, never the private research body or script tags.
shell=(ROOT/'index.html').read_text(encoding='utf-8')
head=shell.split('<main id="main">')[0]
head=head.replace('Business &amp; Systems Analysis | Jim Castellvi','Research methods demo | Jim Castellvi').replace('Business & Systems Analysis | Jim Castellvi','Research methods demo | Jim Castellvi')
head=head.replace('href="index.html" aria-current="page"','href="index.html"').replace('href="project.html">Work','href="project.html" aria-current="page">Work')
foot=shell.split('</main>')[1]
body='''<div class="breadcrumbs"><a href="project.html">← All work</a><span>/</span><span>Research methods demo</span></div><section class="case-hero"><p class="eyebrow">Synthetic teaching example</p><h1>Same data.<br>A different <em>question.</em></h1><p class="case-lead">Why the denominator belongs beside the finding.</p><p class="measure">This fictional example demonstrates an analytical method. All values are invented for this demo; they are not institutional research or graduate-outcomes findings.</p><div class="actions"><a class="button primary" href="#synthetic-demo">Explore the example ↓</a></div></section><section class="section" id="synthetic-demo"><div class="section-heading"><p class="eyebrow">Compare / synthetic source answers</p><h2>Reach and fit<br>answer different questions.</h2><p class="lead">Imagine 100 fictional survey answers, with 20 naming Career Portal A. Of those 20, 12 report work related to their degree.</p></div><div class="panel"><div class="segmented" role="group" aria-label="Synthetic measure"><button data-demo="share" aria-pressed="true">Source share</button><button data-demo="fit" aria-pressed="false">Alignment within source</button></div><div aria-live="polite" aria-atomic="true"><h3 id="demo-number">20 / 100 = 20%</h3><p id="demo-reading">20 of the 100 fictional source answers named Career Portal A.</p></div><p class="small">Synthetic values only. A reported source does not measure all platform use or establish causality.</p></div><div class="two-grid"><article class="panel"><h3>Define the population.</h3><p>Specify who can answer, which records are included, and where information is missing before interpreting a percentage.</p></article><article class="panel"><h3>Ask what is missing.</h3><p>Usage, applications, offers, and later follow-up are different measures. A source answer alone cannot establish platform effectiveness.</p></article></div><details><summary>About this public candidate</summary><p>The private institutional case study is withheld here. Its actual aggregates, screenshots, draft narrative, and analysis scripts are excluded from this export. This synthetic demonstration illustrates the method without presenting those findings.</p></details></section>'''
(DEST/'graduate-outcomes.html').write_text(head+'<main id="main">'+body+'</main><script src="assets/synthetic-demo.js" defer></script>'+foot, encoding='utf-8')
(DEST/'assets/synthetic-demo.js').write_text('''"use strict";
document.querySelectorAll('[data-demo]').forEach(button=>button.addEventListener('click',()=>{
const fit=button.dataset.demo==='fit';
document.getElementById('demo-number').textContent=fit?'12 / 20 = 60%':'20 / 100 = 20%';
document.getElementById('demo-reading').textContent=fit?'12 of the 20 fictional answers naming Career Portal A reported degree-related work.':'20 of the 100 fictional source answers named Career Portal A.';
document.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
}));''', encoding='utf-8')
for name in ['index.html','project.html']:
    path=DEST/name
    text=path.read_text(encoding='utf-8').replace('Private case study · Approval pending','Synthetic research methods demo').replace('Internal draft','Synthetic demo').replace('Explore Graduate Outcomes private preview','Explore synthetic research methods demo').replace('Graduate Outcomes','Research Methods').replace('Turning complex survey data into a readable investigation of graduate pathways and career support.','A synthetic example of how changing the denominator changes the question.').replace('Power BI exploration, validation &amp; narrative','Question framing &amp; interpretation').replace('Explore the investigation','Explore the methods demo')
    path.write_text(text, encoding='utf-8')
(DEST/'README.md').write_text('''# Public candidate — review before publication

Open index.html locally. This folder was produced using an allowlist. The real Graduate Outcomes narrative, aggregates, screenshots, private scripts, and private verification documents were omitted. The research page is an explicitly synthetic teaching example.

Before publishing, review the Supply Hub screenshots and downloadable PDFs for staff/student names, contact information, and organizational permission. Review personal contact details in the downloadable résumé. This candidate does not grant institutional or organizational permission. Nothing was deployed.
''', encoding='utf-8')
# Guard against accidental inclusion of institutional aggregate scripts/assets.
assert not (DEST/'assets/graduate-study.js').exists()
assert not (DEST/'assets/handshake.js').exists()
assert not list((DEST/'assets/images').glob('graduate-*'))
for file in DEST.glob('*.html'):
    text=file.read_text(encoding='utf-8')
    assert '731' not in text and '81.8%' not in text and '91.7%' not in text, file
print(f'Created {DEST}')
