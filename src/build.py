#!/usr/bin/env python3
"""Build the Innovative Village static site.

Each page in pages/*.html starts with a JSON comment:
  <!--{"title": "...", "active": "home", "desc": "...", "script": "booking.js"}-->
and contains only the <main> content. This script wraps it with the shared
<head>, header and footer and writes the finished pages to ../dist/.
"""
import json, re, shutil, pathlib

import interns_pages
import portfolio

SRC = pathlib.Path(__file__).resolve().parent
DIST = SRC.parent / 'dist'

NAV = [
    ('home', 'หน้าแรก', 'index.html'),
    ('spaces', 'พื้นที่', 'spaces.html'),
    ('twin', 'Digital Twin', 'digital-twin.html'),
    ('partner', 'Partner', 'partner.html'),
    ('interns', 'ฝึกงาน', 'interns.html'),
    ('activities', 'ผลงาน &amp; กิจกรรม', 'activities.html'),
    ('about', 'เกี่ยวกับเรา', 'about.html'),
    ('contact', 'ติดต่อ', 'contact.html'),
]

ROOF = '<svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true"><path d="M1 13 L3 5 L9 1.5 L15 5 L17 13" stroke="#35363a" stroke-width="2.2"></path></svg>'


def header(active):
    links = []
    for key, label, href in NAV:
        cur = ' aria-current="page"' if key == active else ''
        links.append(f'<a href="{href}"{cur}>{label}</a>')
    return f'''<a class="skip" href="#main">ข้ามไปเนื้อหาหลัก</a>
<header class="site-header">
  <div class="topbar">
    <div class="topbar-in">
      <span class="topbar-tag"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#2F3533"/></svg>SOFTWARE PARK - CO-WORKING SPACE - CAFE &amp; MEETING ROOM</span>
      <div class="topbar-links">
        <a href="tel:0947500500"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 2.8 9.4 6c.5.6.5 1.4 0 2L8 9.6a13 13 0 0 0 6.4 6.4L16 14.6c.6-.5 1.4-.5 2 0l3.2 2.8c.6.5.7 1.5.1 2.1l-1.6 1.8c-.8.8-2 1.1-3.1.7A19 19 0 0 1 3 8.4c-.4-1.1-.1-2.3.7-3.1L5.5 3.7c.6-.6 1.6-.5 2.1.1z" fill="currentColor"/></svg><span>094-750-0500</span></a>
        <a href="mailto:info@innovativevillage.com"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="2" fill="currentColor"/><path d="m3 6 9 7 9-7" fill="none" stroke="#2F3533" stroke-width="1.8"/></svg><span>info@innovativevillage.com</span></a>
        <span class="tb-div" aria-hidden="true"></span>
        <span class="lang" aria-label="ภาษา: ไทย"><b>TH</b><i aria-hidden="true">|</i><span>EN</span></span>
      </div>
    </div>
  </div>
  <div class="mainbar">
    <a class="brand" href="index.html" aria-label="Innovative Village หน้าแรก"><img src="assets/img/logo.jpg" alt="Innovative Village" width="148" height="52"></a>
    <nav id="main-nav" class="nav" aria-label="เมนูหลัก">
      {''.join(links)}<span class="nav-ink" aria-hidden="true"></span>
    </nav>
    <a class="header-cta" href="booking.html"><svg class="cta-plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2 2.5 10.2l7.3 2.8L12.6 21 22 2z" fill="currentColor"/><path d="m9.8 13 5.6-4.6" stroke="#DDEC8A" stroke-width="1.6"/></svg><span class="cta-long">จองห้อง / นัดดูออฟฟิศ</span><span class="cta-short">จอง / นัดดู</span><svg class="cta-chev" viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    <button class="menu-btn" type="button" aria-label="เปิดเมนู" aria-controls="main-nav" aria-expanded="false">
      <svg width="22" height="16" viewBox="0 0 22 16" fill="none" aria-hidden="true"><path d="M1 1h20M1 8h20M1 15h20" stroke="#35363a" stroke-width="2"></path></svg>
    </button>
  </div>
</header>'''


FOOTER_FONTS = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Noto+Sans+Thai:wght@300;400;500;600&display=swap'


def home_footer():
    raw = (SRC / 'pages' / 'index.html').read_text(encoding='utf-8')
    return raw.split('<!--/main-->', 1)[1].strip()


def page(meta, body):
    title = meta['title']
    desc = meta.get('desc', 'Innovative Village — Software Park, Co-working Space, Cafe & Meeting Room ท่ามกลางต้นไม้ในเชียงใหม่')
    scripts = '<script src="assets/js/site.js"></script>\n<script src="assets/js/footer-home.js"></script>'
    extra_head = f'\n<link rel="stylesheet" href="{FOOTER_FONTS}">\n<link rel="stylesheet" href="assets/css/footer-home.css">'
    if meta.get('fonts'):
        extra_head += f'\n<link rel="stylesheet" href="{meta["fonts"]}">'
    if meta.get('css'):
        for c in meta["css"].split(','):
            extra_head += f'\n<link rel="stylesheet" href="assets/css/{c.strip()}">'
    if meta.get('script'):
        for sc in meta["script"].split(','):
            scripts += f'\n<script src="assets/js/{sc.strip()}"></script>'
    # every page uses the home page footer (single source: pages/index.html after <!--/main-->)
    main_part, footer = body, home_footer()
    if '<!--/main-->' in body:
        main_part = body.split('<!--/main-->', 1)[0]
    return f'''<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta name="theme-color" content="#35363a">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&amp;family=Raleway:wght@300;400;600;700&amp;display=swap">
<link rel="stylesheet" href="assets/css/style.css">{extra_head}
</head>
<body>
{header(meta['active'])}
<main id="main">
{main_part.strip()}
</main>
{footer}
{scripts}
</body>
</html>
'''


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    (DIST / 'assets').mkdir(parents=True)
    shutil.copytree(SRC / 'assets', DIST / 'assets', dirs_exist_ok=True)
    for f in sorted((SRC / 'pages').glob('*.html')):
        raw = f.read_text(encoding='utf-8')
        m = re.match(r'\s*<!--(\{.*?\})-->', raw, re.S)
        meta = json.loads(m.group(1))
        (DIST / f.name).write_text(page(meta, raw[m.end():]), encoding='utf-8')
        print('built', f.name)
    for f in sorted((SRC / 'portfolio').glob('*.json')):
        name, meta, body = portfolio.render(json.loads(f.read_text(encoding='utf-8')))
        (DIST / name).write_text(page(meta, body), encoding='utf-8')
        print('built', name)
    for name, meta, body in interns_pages.render_all():
        (DIST / name).write_text(page(meta, body), encoding='utf-8')
        print('built', name)


if __name__ == '__main__':
    main()
