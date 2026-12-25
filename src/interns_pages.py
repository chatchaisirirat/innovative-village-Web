"""Internship sub-pages: interns-data.html (statistics) and interns-works.html (student works).
All content comes from interns/data.json and interns/works.json; null = not provided yet."""
import html, json, pathlib
HERE = pathlib.Path(__file__).resolve().parent / 'interns'
e = lambda t: html.escape(str(t))
S = lambda d, c='ig-i': f'<svg class="{c}" viewBox="0 0 24 24" aria-hidden="true">{d}</svg>'
CHV = '<svg class="ig-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 4.500L16 12l-7.500 7.500"/></svg>'
I = {
 'people': '<circle cx="12" cy="7.300" r="3.600"/><path d="M5.800 20v-2.300A5.200 5.200 0 0 1 11 12.500h2a5.200 5.200 0 0 1 5.200 5.200V20z"/><circle cx="4.700" cy="9" r="2.600"/><circle cx="19.300" cy="9" r="2.600"/><path d="M.500 18v-1.700a3.900 3.900 0 0 1 5.700-3.500A7 7 0 0 0 4.300 18zM23.500 18v-1.700a3.900 3.900 0 0 0-5.700-3.500A7 7 0 0 1 19.700 18z"/>',
 'check': '<path fill-rule="evenodd" d="M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zm5.700 8.200l-6.800 7a1.300 1.300 0 0 1-1.900 0l-3-3.100 1.900-1.800 2 2.100 5.900-6z"/>',
 'cap': '<path d="M12 3L0 8.800l12 5.800 12-5.800z"/><path d="M4.800 12.600v4.700c0 1.600 3.300 3.500 7.200 3.500s7.200-1.900 7.200-3.500v-4.700L12 16.200z"/><path d="M21.300 10.500h1.400v5.200a1.500 1.500 0 1 1-1.400 0z"/>',
 'clock': '<path fill-rule="evenodd" d="M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zm1.300 4.500v5.500l3.900 2.300-1.300 2.200-5.200-3.100V6z"/>',
 'bag': '<path fill-rule="evenodd" d="M8 6V4.500A2.500 2.500 0 0 1 10.500 2h3A2.500 2.500 0 0 1 16 4.500V6h4.500A2.500 2.500 0 0 1 23 8.500v11a2.500 2.500 0 0 1-2.500 2.500h-17A2.500 2.500 0 0 1 1 19.500v-11A2.500 2.500 0 0 1 3.500 6zm2.200 0h3.600V4.500h-3.600z"/>',
 'rocket': '<path fill-rule="evenodd" d="M22.500 1.500c-6-.500-10.500 1.500-14 6.500L4 8.500 1.500 13l5 .500 4 4 .500 5 4.500-2.500.500-4.500c5-3.500 7-8 6.500-14zM15.500 6.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/><path d="M5.500 16.500c-2 .500-3 2.500-3.500 5.500 3-.500 5-1.500 5.500-3.500z"/>',
 'cup': '<path fill-rule="evenodd" d="M6 2h12v2h4.500v3.500a5 5 0 0 1-5 5A6.500 6.500 0 0 1 13.300 15v3H17v3.500H7V18h3.700v-3a6.500 6.500 0 0 1-4.200-2.500 5 5 0 0 1-5-5V4H6zm0 4H3.500v1.500A3 3 0 0 0 6 10.300zm12 0v4.300a3 3 0 0 0 2.500-2.800V6z"/>',
 'book': '<path d="M11 5.500C8.500 3.500 5 3 1 3.500V19c4-.500 7.500 0 10 2zM13 5.500c2.500-2 6-2.500 10-2V19c-4-.500-7.500 0-10 2z"/>',
 'image': '<path fill-rule="evenodd" d="M3.500 3.500h17A2.500 2.500 0 0 1 23 6v12a2.500 2.500 0 0 1-2.500 2.500h-17A2.500 2.500 0 0 1 1 18V6a2.500 2.500 0 0 1 2.500-2.500zM7 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4 17.500h16l-5.500-7-4 5-2.500-2.500z"/>',
 'quote': '<path d="M10 5v3c-2 .500-3 1.800-3 4h3v7H2.500v-7C2.500 8 5 5.500 10 5zM21.500 5v3c-2 .500-3 1.800-3 4h3v7H14v-7c0-4 2.500-6.500 7.500-7z"/>',
}
MARK = {'รางวัล': 'cup', 'ใช้งานจริง': 'rocket', 'ได้งานต่อ': 'bag', 'โปรเจกต์จบ': 'book'}

def tabs(cur):
    L = (('interns.html', 'โครงการและสมัคร'), ('interns-data.html', 'Data'), ('interns-works.html', 'ผลงานและความสำเร็จ'))
    return '<nav class="ig-tabs" aria-label="เมนูหน้าฝึกงาน">' + ''.join(f'<a href="{h}"{" aria-current=page" if h == cur else ""}>{t}</a>' for h, t in L) + '</nav>'

BG = '''<div class="ig-bgd" aria-hidden="true"><svg class="w1" viewBox="0 0 700 520" preserveAspectRatio="none"><path d="M0 520C130 250 290 200 420 215S610 130 700 0V520z" fill="url(#igw)"/><defs><linearGradient id="igw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4E86A" stop-opacity=".34"/><stop offset="1" stop-color="#D4E86A" stop-opacity="0"/></linearGradient></defs></svg></div>'''

def hero(eb, a, b, th, de):
    return f'''<header class="ig-hero" data-rv><div class="ig-tx"><p class="ig-eb"><span>{eb}</span><i aria-hidden="true"></i></p><h1><span class="m"><span>{a}</span></span> <span class="m"><span class="g">{b}</span></span></h1><p class="ig-th">{{ {th} }}</p><p class="ig-de">{de}</p></div>
      <div class="ig-ct"><a class="ig-go" href="interns.html#apply">{S(I["bag"])}<span>สมัครฝึกงาน</span>{CHV}</a></div></header>'''

def band(label, items):
    li = ''.join(f'<li style="--i:{i}"><span class="ig-ti">{S(I[ic])}</span><span><strong{"" if v is not None else " class=na"}{f" data-n={v}" if v is not None else ""}>{f"{v:,}" if v is not None else "—"}</strong><small>{t}</small></span></li>' for i, (ic, v, t) in enumerate(items))
    return f'<section class="ig-band ix-band" aria-label="{label}" data-rv><i class="ig-sheen" aria-hidden="true"></i><i class="ig-spot" aria-hidden="true"></i><ul>{li}</ul></section>'

def head(i, en, th):
    return f'<div class="ig-hh" data-rv><div><h2 class="ig-tt en" id="{i}"><i aria-hidden="true"></i>{en}</h2><p>{{ {th} }}</p></div><span class="ig-dc" aria-hidden="true"><i></i><b></b><b></b><b></b></span></div>'

def cta(t, p):
    return f'<section class="ix-cta" data-rv><div><h2>{t}</h2><p>{p}</p></div><a class="ix-btn" href="interns.html#apply"><span>สมัครฝึกงาน</span>{CHV}</a></section>'

SHAPE = {'years': [62, 46, 78, 70, 100], 'funnel': [100, 78, 52, 44], 'list': [100, 76, 58, 42, 28]}
def ready(rows): return all(r['value'] is not None for r in rows)
def pct(rows, shape):
    if not ready(rows): return shape[:len(rows)]
    m = max(r['value'] for r in rows) or 1
    return [round(r['value'] / m * 100, 1) for r in rows]
def val(r): return f'{r["value"]:,}' if r['value'] is not None else '—'

def card(cls, title, sub, rows, inner):
    wait = '' if ready(rows) else '<span class="ix-wait">รอข้อมูล</span>'
    return f'<article class="ix-c {cls}{"" if ready(rows) else " na"}" data-rv><header><div><h3>{title}</h3><p>{sub}</p></div>{wait}</header>{inner}</article>'

def hbars(rows, shape):
    return '<ul class="ix-h">' + ''.join(f'<li style="--v:{p}%;--i:{i}"><span>{e(r["label"])}</span><em>{val(r)}</em><i aria-hidden="true"><b></b></i></li>' for i, (r, p) in enumerate(zip(rows, pct(rows, shape)))) + '</ul>'

def data_page():
    d = json.loads((HERE / 'data.json').read_text(encoding='utf-8')); t = d['totals']; y = d['years']
    allok = all(ready(d[k]) for k in ('years', 'funnel', 'fields', 'universities', 'teams')) and all(v is not None for v in t.values())
    note = '' if allok else '<p class="ix-note" data-rv><b>ตัวอย่างดีไซน์</b><span>แท่งกราฟเป็นรูปทรงตัวอย่าง ไม่ใช่ตัวเลขจริง รอข้อมูลจาก Innovative Village</span></p>'
    cols = '<ol class="ix-v">' + ''.join(f'<li style="--v:{p}%;--i:{i}"><i><em>{val(r)}</em><b aria-hidden="true"></b></i><span>{e(r["label"])}</span></li>' for i, (r, p) in enumerate(zip(y, pct(y, SHAPE['years'])))) + '</ol>'
    F = d['funnel']; fun = '<ol class="ix-f">' + ''.join(f'<li style="--v:{p}%;--i:{i}"><i aria-hidden="true"></i><span><u>{i + 1}</u>{e(r["label"])}</span><em>{val(r)}</em></li>' for i, (r, p) in enumerate(zip(F, pct(F, SHAPE['funnel'])))) + '</ol>'
    upd = f'<p class="ix-upd">อัปเดตล่าสุด {e(d["updated"])}</p>' if d['updated'] else ''
    body = f'''<div class="bk ig ix rh" id="ix" data-own-reveal>{BG}<div class="ig-w">{tabs("interns-data.html")}
    {hero("INTERNSHIP DATA", "INTERNS", "IN NUMBERS", "ข้อมูลน้องฝึกงาน", "ดูภาพรวมว่าใครเคยมาฝึกงาน มาจากไหน<br>และได้ทำงานกับทีมไหนใน Innovative Village")}
    {band("ตัวเลขรวม", (("people", t["applied"], "คนที่สมัครเข้ามา"), ("check", t["interned"], "คนที่เคยฝึกงานกับเรา"), ("cap", t["universities"], "มหาวิทยาลัย"), ("clock", t["current"], "กำลังฝึกงานอยู่ตอนนี้")))}
    {note}
    <section class="ix-s" aria-labelledby="ix-1">{head("ix-1", "YEAR BY YEAR", "จำนวนและเส้นทางการสมัคร")}
      <div class="ix-g two">{card("", "น้องฝึกงานในแต่ละปี", "จำนวนคนที่เข้าฝึกงาน", y, cols)}{card("", "จากใบสมัครถึงฝึกจบ", "จำนวนคนในแต่ละขั้น", F, fun)}</div></section>
    <section class="ix-s" aria-labelledby="ix-2">{head("ix-2", "WHO JOINS US", "น้องๆ มาจากไหน และทำงานกับใคร")}
      <div class="ix-g three">{card("", "สาขาที่เรียน", "จำนวนคนตามสาขา", d["fields"], hbars(d["fields"], SHAPE["list"]))}{card("", "มหาวิทยาลัย", "จำนวนคนตามสถาบัน", d["universities"], hbars(d["universities"], SHAPE["list"]))}{card("", "ทีมที่ไปฝึก", "จำนวนคนตามทีมใน Village", d["teams"], hbars(d["teams"], SHAPE["list"]))}</div></section>
    {upd}<a class="ix-next" href="interns-works.html" data-rv><span><small>ดูต่อ</small><b>ผลงานและความสำเร็จของน้องฝึกงาน</b></span>{CHV}</a>
    {cta("มาเป็นส่วนหนึ่งของตัวเลขรุ่นต่อไป", "เลือกช่วงเวลาและทีมที่สนใจ แล้วส่งใบสมัครได้เลย")}</div></div>'''
    return 'interns-data.html', M('Data น้องฝึกงาน — Interns in Numbers', 'สถิติโครงการฝึกงานของ Innovative Village เชียงใหม่'), body

def M(title, desc):
    return {'title': f'{title} | Innovative Village', 'desc': desc, 'active': 'interns', 'css': 'booking.css,interns.css,interns-more.css', 'script': 'interns-more.js',
            'fonts': 'https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Noto+Sans+Thai:wght@400;500;600;700&family=Prompt:wght@400;500;600;700&display=swap'}

def works_page():
    d = json.loads((HERE / 'works.json').read_text(encoding='utf-8')); t = d['totals']
    g = lambda o, k, ph: e(o[k]) if o.get(k) else f'[{ph}]'
    for w in d['works']: assert w['type'] in d['types'], w['type']
    pic = lambda w: f'<img src="{e(w["image"])}" alt="{g(w, "title", "ผลงาน")}" loading="lazy">' if w['image'] else f'<span class="ix-ph">{S(I["image"])}<small>รูปผลงาน</small></span>'
    who = lambda o: f'{g(o, "major", "สาขา")} · {g(o, "university", "มหาวิทยาลัย")}'
    def det(w): return f'<dl><div><dt>โจทย์</dt><dd>{g(w, "problem", "ปัญหาที่ต้องแก้ 1–2 บรรทัด")}</dd></div><div><dt>สิ่งที่น้องทำ</dt><dd>{g(w, "role", "หน้าที่และเครื่องมือที่ใช้")}</dd></div><div><dt>ผลลัพธ์</dt><dd>{g(w, "result", "ใครนำไปใช้ และเกิดอะไรขึ้น")}</dd></div></dl>'
    a, rest = d['works'][0], d['works'][1:]
    feat = f'<article class="ix-feat" data-rv><figure>{pic(a)}<figcaption>ผลงานเด่น</figcaption></figure><div><span class="ix-tag">{e(a["type"])}</span><h3>{g(a, "title", "ชื่อผลงานเด่น")}</h3>{det(a)}<p class="ix-who">{S(I["cap"])}<span>{who(a)}<small>ฝึกกับ {g(a, "team", "ชื่อทีม")} · {g(a, "year", "ปี")}</small></span></p></div></article>'
    fl = '<div class="ix-fl" role="group" aria-label="กรองตามประเภทผลงาน" data-rv><button type="button" aria-pressed="true" data-f="">ทั้งหมด</button>' + ''.join(f'<button type="button" aria-pressed="false" data-f="{e(x)}">{e(x)}</button>' for x in d['types'] if any(w['type'] == x for w in rest)) + '</div>'
    cards = ''.join(f'<li data-t="{e(w["type"])}" style="--i:{i % 3}"><article><figure>{pic(w)}</figure><div><span class="ix-tag">{e(w["type"])}</span><h3>{g(w, "title", "ชื่อผลงาน")}</h3><p>{who(w)}</p><button type="button" class="ix-btn" data-open><span>ดูรายละเอียด</span>{CHV}</button></div><template><span class="ix-tag">{e(w["type"])}</span><h3 id="ix-dt">{g(w, "title", "ชื่อผลงาน")}</h3>{det(w)}<p class="ix-who">{S(I["cap"])}<span>{who(w)}<small>ฝึกกับ {g(w, "team", "ชื่อทีม")} · {g(w, "year", "ปี")}</small></span></p></template></article></li>' for i, w in enumerate(rest))
    ms = ''.join(f'<li style="--i:{i}"><span class="ix-dot">{S(I[MARK[m["kind"]]])}</span><article><p><b>{g(m, "year", "ปี")}</b><span class="ix-tag">{e(m["kind"])}</span></p><h3>{g(m, "title", "ชื่อความสำเร็จ")}</h3><p>{g(m, "text", "เล่าสั้นๆ 1–2 บรรทัด")}</p></article></li>' for i, m in enumerate(d['milestones']))
    vo = ''.join(f'<li style="--i:{i}"><figure>{S(I["quote"], "ig-i q")}<blockquote>{g(v, "quote", "ความรู้สึกหลังฝึกงาน 2–3 บรรทัด ว่าได้เรียนรู้อะไร และเอาไปใช้ต่ออย่างไร")}</blockquote><figcaption>{S(I["cap"])}<span><b>{g(v, "major", "สาขา")}</b><small>{g(v, "university", "มหาวิทยาลัย")} · {g(v, "year", "ปี")}</small></span></figcaption></figure></li>' for i, v in enumerate(d['voices']))
    body = f'''<div class="bk ig ix rh" id="ix" data-own-reveal>{BG}<div class="ig-w">{tabs("interns-works.html")}
    {hero("INTERN SHOWCASE", "MADE BY", "OUR INTERNS", "ผลงานและความสำเร็จของนักศึกษา", "งานจริงที่น้องๆ ทำระหว่างฝึกงาน<br>และสิ่งที่ต่อยอดได้หลังจากนั้น")}
    {band("ความสำเร็จรวม", (("rocket", t["used"], "ผลงานถูกนำไปใช้จริง"), ("bag", t["hired"], "ได้งานต่อหลังฝึก"), ("cup", t["awards"], "รางวัลที่ได้รับ"), ("book", t["thesis"], "ต่อยอดเป็นโปรเจกต์จบ")))}
    <section class="ix-s" aria-labelledby="ix-1">{head("ix-1", "STUDENT WORKS", "ผลงานนักศึกษา")}{feat}{fl}<ul class="ix-w" data-rv>{cards}</ul><p class="ix-live" role="status" aria-live="polite"></p></section>
    <section class="ix-s" aria-labelledby="ix-2">{head("ix-2", "ACHIEVEMENTS", "ความสำเร็จหลังฝึกงาน")}<ol class="ix-m" data-rv>{ms}</ol></section>
    <section class="ix-s" aria-labelledby="ix-3">{head("ix-3", "INTERN VOICES", "เสียงจากรุ่นพี่ฝึกงาน")}<ul class="ix-q" data-rv>{vo}</ul></section>
    {cta("ผลงานชิ้นต่อไปอาจเป็นของคุณ", "เลือกช่วงเวลาและทีมที่สนใจ แล้วส่งใบสมัครได้เลย")}</div>
    <dialog class="ix-dlg" id="ix-dlg" aria-labelledby="ix-dt"><button type="button" class="ix-x" aria-label="ปิด"><svg class="ig-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><figure></figure><div class="ix-db"></div></dialog></div>'''
    return 'interns-works.html', M('ผลงานและความสำเร็จของนักศึกษาฝึกงาน', 'ผลงานจริงและความสำเร็จของนักศึกษาฝึกงาน Innovative Village เชียงใหม่'), body

def render_all(): return data_page(), works_page()
