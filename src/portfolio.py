"""Shared portfolio template: every company page is this one layout + its own portfolio/<slug>.json.

Companies fill in content only. Required parts must be present, limits are enforced,
and any optional part left empty disappears from the page.
"""
import html, re

LIMITS = {'slogan': 60, 'about': 300, 'stat_num': 8, 'stat_label': 40, 'service_title': 32, 'service_text': 70,
          'work_title': 45, 'work_text': 110, 'time_title': 40, 'time_text': 90}

VILLAGERS = [  # id on the partner page, name, logo, current portfolio page, category
    ('iagency-cnx', 'iAgency CNX', 'iagency', 'innovative-agency.html', 'Agency'),
    ('innergy-lab', 'Innergy Lab', 'innergy', 'portfolio-innergy-lab.html', 'Tech & AI'),
    ('herbal-studio', 'Herbal Studio', 'herbal', 'herbal-studio.html', 'Health'),
    ('cogniser', 'CAS Cogniser Thailand', 'cogniser', 'cogniser.html', 'Tech & AI'),
    ('recharge-health', 'Recharge Health', 'recharge', 'recharge-health.html', 'Health'),
    ('cnx-fintech', 'CNX FinTech', 'cnx', 'cnx-fintech.html', 'FinTech'),
    ('crenovative-content', 'Crenovative Content', 'crenocon', 'crenovative-content.html', 'Creative'),
    ('black-cat-agency', 'Black Cat Agency', 'blackcat', 'blackcat-agency.html', 'Agency'),
    ('minterax-studio', 'Minterax Studio', 'minterax', 'minterax-studio.html', 'Creative'),
]


def ic(d, c='pf-ic'):
    return f'<svg class="{c}" viewBox="0 0 24 24" aria-hidden="true">{d}</svg>'


ICONS = {  # companies choose from this set
    'iot': '<circle cx="12" cy="17.500" r="1.500"/><path d="M8.500 14a5 5 0 0 1 7 0M5.500 11a9.200 9.200 0 0 1 13 0M2.700 8a13.200 13.200 0 0 1 18.600 0"/>',
    'chip': '<rect x="6.500" y="6.500" width="11" height="11" rx="2"/><path d="M10 10h4v4h-4zM9.500 3v3.500M14.500 3v3.500M9.500 17.500V21M14.500 17.500V21M3 9.500h3.500M3 14.500h3.500M17.500 9.500H21M17.500 14.500H21"/>',
    'craft': '<path d="M4 20c0-9 5-15 16-16 0 10-5 15-13 15M4 20l9-9"/>',
    'code': '<path d="M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5M13.500 4.500l-3 15"/>',
    'event': '<rect x="3.500" y="5" width="17" height="15" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>',
    'camera': '<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20A1.500 1.500 0 0 1 21.500 9v9a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V9A1.500 1.500 0 0 1 4 7.500z"/><circle cx="12" cy="13" r="3.500"/>',
    'megaphone': '<path d="M4 10v4h3l9 4.500v-13L7 10zM8 14l1.500 5M19 9.500a3.500 3.500 0 0 1 0 5"/>',
    'health': '<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/>',
    'chart': '<path d="M4 4v16h16M8 16v-4M12.500 16V8M17 16v-6"/>',
    'box': '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
}
AR = ic('<path d="M5 12h14M13 6l6 6-6 6"/>')
CI = {
    'phone': '<path d="M6.500 3.500l3 .500 1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500.500 3c0 1-1 2-2 2C10 19.500 4.500 14 4.500 6c0-1 1-2.500 2-2.500z"/>',
    'email': '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3.500 7l8.500 6.500L20.500 7"/>',
    'website': '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
    'facebook': '<path d="M14 21v-8h2.800l.500-3.300H14V7.800c0-1 .400-1.700 1.800-1.700h1.600V3.200C17 3.100 16.200 3 15.200 3 12.700 3 11 4.500 11 7.300v2.400H8.200V13H11v8"/>',
    'line': '<path d="M12 4C7 4 3 7.200 3 11.200c0 3.500 3.100 6.500 7.400 7.100l-.400 2.400c-.100.500.400.800.800.500l3.300-2.600C18.400 17.800 21 14.800 21 11.200 21 7.200 17 4 12 4z"/>',
}
LABEL = {'phone': 'โทร', 'email': 'อีเมล', 'website': 'เว็บไซต์', 'facebook': 'Facebook', 'line': 'LINE'}


PHOTO = {'cover': ('รูปปก', 'แนวนอน 3:2 · กว้าง 1600px ขึ้นไป', 1600), 'about': ('รูปทีมหรือสำนักงาน', 'แนวนอน 4:3 · กว้าง 1200px ขึ้นไป', 1200), 'work': ('รูปผลงาน', 'แนวนอน 2:1 · กว้าง 1200px ขึ้นไป', 1200)}


def photo(kind, key, src, alt, style=''):
    """The company's photo, or an empty slot it can fill while the page is a draft."""
    if src:
        return f'<img src="{src}" alt="{html.escape(alt)}"{style}{"" if kind == "cover" else " loading=lazy"}>'
    t, spec, w = PHOTO[kind]
    return (f'<div class="pf-slot" data-slot="{key}" data-min="{w}"><label><input type="file" accept="image/jpeg,image/png,image/webp" aria-label="เพิ่ม{t}">'
            + ic('<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="10" r="1.700"/><path d="M3.500 17l5-4.500 3.500 3 4-4.500 4.500 5"/>')
            + f'<b>เพิ่ม{t}</b><span>คลิก หรือลากรูปมาวาง</span><small>{spec}</small></label><img alt="{html.escape(alt or t)}" hidden>'
            + '<div class="pf-sa" hidden><button type="button" data-change>เปลี่ยนรูป</button><button type="button" data-remove>ลบรูป</button></div><p class="pf-sm" role="status" aria-live="polite"></p></div>')


def check(d):
    bad = []

    def lim(k, t, where):
        if len(t) > LIMITS[k]:
            bad.append(f'{where}: {len(t)}/{LIMITS[k]} ตัวอักษร')
    for k in ('name', 'logo', 'category', 'slogan', 'cover', 'about', 'services', 'works', 'contact'):
        if not d.get(k):
            bad.append(f'ขาดข้อมูลบังคับ: {k}')
    if not bad:
        lim('slogan', d['slogan'], 'สโลแกน')
        lim('about', d['about']['text'], 'เกี่ยวกับเรา')
        for k, lo, hi in (('services', 3, 6), ('works', 3, 6), ('timeline', 3, 5), ('stats', 3, 3), ('clients', 1, 12)):
            n = len(d.get(k) or [])
            if n and not lo <= n <= hi:
                bad.append(f'{k}: ต้องมี {lo}-{hi} รายการ (มี {n})')
        for s in d.get('stats') or []:
            lim('stat_num', s['num'], 'ตัวเลข'); lim('stat_label', s['label'], s['label'])
        for s in d['services']:
            lim('service_title', s['title'], s['title']); lim('service_text', s['text'], s['title'])
            if s['icon'] not in ICONS:
                bad.append(f'ไม่มีไอคอน {s["icon"]}')
        for w in d['works']:
            lim('work_title', w['title'], w['title']); lim('work_text', w['text'], w['title'])
        for t in d.get('timeline') or []:
            lim('time_title', t['title'], t['title']); lim('time_text', t['text'], t['title'])
        if not any(d['contact'].values()):
            bad.append('ต้องมีช่องทางติดต่ออย่างน้อย 1 ช่อง')
    if bad:
        raise SystemExit(f'portfolio/{d.get("slug")}.json\n  - ' + '\n  - '.join(bad))


def contact_rows(c):
    out = ''
    for k in ('phone', 'email', 'website', 'facebook', 'line'):
        v = c.get(k)
        if not v:
            continue
        if k == 'phone':
            a, t = f'href="tel:{re.sub("[^0-9+]", "", v)}" data-copy="{v}"', v
        elif k == 'email':
            a, t = f'href="mailto:{v}" data-copy="{v}"', v
        else:
            a, t = f'href="{v}" target="_blank" rel="noopener"', re.sub(r'^https?://(www\.)?(facebook\.com/)?', '', v).rstrip('/')
        out += f'<li><a {a}><span class="pf-ci">{ic(CI[k])}</span><span><small>{LABEL[k]}</small><b>{t}</b></span></a></li>'
    return out


def render(d):
    check(d)
    e = html.escape
    first, _, last = d['name'].rpartition(' ')
    h1 = (f'<span class="bk-m"><span>{e(first)}</span></span> ' if first else '') + f'<span class="bk-m"><span class="bk-acc">{e(last)}</span></span>'

    def head(eb, th, i):
        return f'<header class="pf-hd" data-rv><p class="bk-eb"><i class="bk-ebl" aria-hidden="true"></i><span>{eb}</span></p><h2 id="{i}">{th}</h2></header>'

    stats = ''.join(f'<li><b data-n="{e(s["num"])}">{e(s["num"])}</b><span>{e(s["label"])}</span></li>' for s in d.get('stats') or [])
    stats = f'<ul class="pf-stats" data-rv>{stats}</ul>' if stats else ''
    serv = ''.join(f'<li class="pf-sv" data-rv style="--i:{i%3}"><span class="pf-si">{ic(ICONS[s["icon"]])}</span><h3>{e(s["title"])}</h3><p>{e(s["text"])}</p></li>' for i, s in enumerate(d['services']))

    def work(i, w):
        yr = f'<span class="pf-yr">{e(w["year"])}</span>' if w.get('year') else ''
        t = f'<a href="{w["url"]}" target="_blank" rel="noopener">{e(w["title"])}</a>' if w.get('url') else e(w['title'])
        return f'<li class="pf-wk" data-rv style="--i:{i%2}"><div class="pf-wp">{photo("work", f"work-{i + 1}", w.get("src"), w["title"])}{yr}</div><div class="pf-wt"><h3>{t}</h3><p>{e(w["text"])}</p></div></li>'
    works = ''.join(work(i, w) for i, w in enumerate(d['works']))
    tl = ''.join(f'<li data-rv style="--i:{i}"><i aria-hidden="true"></i><b>{e(t["year"])}</b><h3>{e(t["title"])}</h3><p>{e(t["text"])}</p></li>' for i, t in enumerate(d.get('timeline') or []))
    tl = f'<section class="pf-sec" aria-labelledby="pf-h-time">{head("OUR JOURNEY", "เส้นทางของบริษัท", "pf-h-time")}<ol class="pf-tl" style="--n:{len(d["timeline"])}">{tl}</ol></section>' if tl else ''
    cl = ''.join(f'<li>{"<img src=%r alt=%r loading=%r>" % (c["logo"], "", "lazy") if c.get("logo") else ""}<span>{e(c["name"])}</span></li>' for c in d.get('clients') or []).replace("'", '"')
    cl = f'<section class="pf-sec" aria-labelledby="pf-h-cl">{head("WORKING WITH", "ลูกค้า พาร์ทเนอร์ และมาตรฐาน", "pf-h-cl")}<ul class="pf-cl" data-rv>{cl}</ul></section>' if cl else ''
    vid = ''
    m = re.search(r'(?:v=|youtu\.be/|embed/)([\w-]{11})', d.get('video') or '')
    if m:
        vid = f'<section class="pf-sec" aria-labelledby="pf-h-v">{head("VIDEO", "วิดีโอแนะนำ", "pf-h-v")}<div class="pf-vd" data-rv><iframe src="https://www.youtube-nocookie.com/embed/{m.group(1)}" title="วิดีโอแนะนำ {e(d["name"])}" loading="lazy" allowfullscreen></iframe></div></section>'
    me = [v[0] for v in VILLAGERS].index(d['slug'])
    oth = ''.join(f'<li data-rv style="--i:{i}"><a href="{v[3]}"><img src="assets/img/partner/{v[2]}.png" alt="" width="56" height="56" loading="lazy"><span><b>{e(v[1])}</b><small>{e(v[4])}</small></span>{AR}</a></li>'
                  for i, v in enumerate((VILLAGERS[me + 1:] + VILLAGERS[:me])[:4]))
    old = f'<a class="pf-old" href="{d["old_page"]}">ดูหน้าแบบเดิม</a>' if d.get('old_page') else ''
    a = d['about']
    pos = f' style="object-position:{d["cover"]["pos"]}"' if d['cover'].get('pos') else ''
    meta = {'title': f'{d["name"]} — {d["slogan"]} | Innovative Village', 'desc': a['text'], 'active': 'partner', 'css': 'booking.css,portfolio.css', 'script': 'portfolio.js',
            'fonts': 'https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap'}
    body = f'''<div class="bk pf" id="pf" data-own-reveal data-company="{d["slug"]}">
  <svg class="pf-wave" viewBox="0 0 900 700" preserveAspectRatio="none" aria-hidden="true"><path d="M260 0C340 220 560 300 700 420S860 620 900 700V0z" fill="rgba(212,232,106,.28)"/><path d="M520 0C570 170 720 230 900 330V0z" fill="rgba(188,215,50,.24)"/></svg>
  <div class="pf-wrap">
    <nav class="pf-crumb" aria-label="ตำแหน่งในเว็บ"><a href="partner.html">Villagers &amp; Partners</a><span aria-hidden="true">/</span><span aria-current="page">{e(d["name"])}</span>{old}</nav>
    <section class="pf-hero" aria-labelledby="pf-h1">
      <div class="pf-ht">
        <div class="pf-id"><span class="pf-logo"><img src="{d["logo"]}" alt="โลโก้ {e(d["name"])}" width="92" height="92"></span><p class="pf-cat"><b>VILLAGER</b><span>{e(d["category"])}</span></p></div>
        <h1 class="bk-h1" id="pf-h1">{h1}</h1>
        <p class="bk-sub"><span class="bk-br" aria-hidden="true">{{</span><span class="bk-subt">{e(d["slogan"])}</span><span class="bk-br r" aria-hidden="true">}}</span></p>
        <div class="pf-cta"><a class="pf-btn lime" href="#contact"><span>ติดต่อบริษัท</span>{AR}</a><a class="pf-btn" href="#works"><span>ดูผลงาน</span></a></div>
      </div>
      <figure class="pf-cover">{photo("cover", "cover", d["cover"]["src"], d["cover"]["alt"], pos)}</figure>
    </section>

    <section class="pf-about" aria-labelledby="pf-h-ab">
      <figure data-rv>{photo("about", "about", a["photo"]["src"], a["photo"]["alt"])}<figcaption><small>ก่อตั้ง</small><b>{a["founded"]}</b></figcaption></figure>
      <div>{head("ABOUT US", "เกี่ยวกับเรา", "pf-h-ab")}<p class="pf-lead" data-rv>{e(a["text"])}</p>{stats}</div>
    </section>

    <section class="pf-sec" aria-labelledby="pf-h-sv">{head("OUR SERVICES", "บริการของเรา", "pf-h-sv")}<ul class="pf-svs n{len(d["services"])}">{serv}</ul></section>
    <section class="pf-sec" id="works" aria-labelledby="pf-h-wk">{head("OUR WORK", "ผลงานเด่น", "pf-h-wk")}<ul class="pf-wks n{len(d["works"])}">{works}</ul></section>
    {tl}
    {cl}
    {vid}
    <section class="pf-con" id="contact" aria-labelledby="pf-h-ct" data-rv>
      <div><p class="pf-ce">CONTACT</p><h2 id="pf-h-ct">คุยกับ {e(d["name"])}</h2><p>สำนักงานอยู่ใน Innovative Village เชียงใหม่ ติดต่อโดยตรง หรือแวะมาเจอกันที่หมู่บ้านได้</p><a class="pf-btn dark" href="digital-twin.html"><span>ดูผังหมู่บ้านใน Digital Twin</span>{AR}</a></div>
      <ul>{contact_rows(d["contact"])}</ul>
    </section>
    <section class="pf-sec" aria-labelledby="pf-h-ot">{head("MORE VILLAGERS", "บริษัทอื่นใน Village", "pf-h-ot")}<ul class="pf-ot">{oth}</ul></section>
  </div>
  <p class="bk-toast" id="pf-toast" role="status" aria-live="polite"></p>
</div>'''
    return f'portfolio-{d["slug"]}.html', meta, body
