#!/usr/bin/env python3
"""Generates the G. Studio vertical reel (HyperFrames). Times are global seconds; B(k) = beat k."""
import os, random
OUT = os.path.join(os.path.dirname(__file__), 'reel2')
D = 26.0
BEAT = 0.5805
def B(k): return round(k * BEAT, 3)

FONTS = """
@font-face{font-family:'Inter Tight';src:url('assets/fonts/InterTight-var.woff2') format('woff2');font-weight:100 900;}
@font-face{font-family:'JetBrains Mono';src:url('assets/fonts/JetBrainsMono-var.woff2') format('woff2');font-weight:100 900;}
@font-face{font-family:'Instrument Serif';src:url('assets/fonts/InstrumentSerif-400i.woff2') format('woff2');font-style:italic;font-weight:400;}
"""
BASE = """
#root{position:absolute;inset:0;overflow:hidden;width:1080px;height:1920px;font-family:'Inter Tight',sans-serif;}
.abs{position:absolute;}
.full{position:absolute;inset:0;}
.g{font-family:'Inter Tight',sans-serif;font-weight:800;letter-spacing:-0.045em;line-height:0.92;text-transform:uppercase;}
.it{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;letter-spacing:-0.01em;}
.mono{font-family:'JetBrains Mono',monospace;font-weight:600;text-transform:uppercase;letter-spacing:0.12em;}
.ln{overflow:hidden;padding-bottom:6px;}
.ln>span{display:inline-block;}
.red{color:#DB2E29;}
.win{position:absolute;background:#111;border-radius:18px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.45);}
.win .bar{height:40px;background:#1a1a1c;display:flex;align-items:center;gap:10px;padding-left:18px;}
.win .bar i{width:12px;height:12px;border-radius:50%;background:#3a3a3e;display:block;}
.win .scr{position:absolute;left:0;right:0;top:40px;bottom:0;overflow:hidden;background:#fff;}
.win .scr video,.win .scr img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:top;}
"""
HELPERS = """
const S0 = %(s0)s;
const G = g => +(g - S0).toFixed(3);
const GL = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%%&*/<>';
function SCR(sel, text, g0, dur){
  const el = document.querySelector(sel); const o = {p:0}; el.textContent = '';
  tl.fromTo(o,{p:0},{p:1,duration:dur,ease:'none',onUpdate:()=>{
    const n = text.length, k = Math.floor(o.p*(n+6)), fr = Math.floor(o.p*dur*30); let s='';
    for(let i=0;i<n;i++){const c=text[i]; if(c===' '){s+=' ';continue;}
      if(i<k-6) s+=c; else if(o.p>0) s+=GL[(i*7+fr*13+n)%%GL.length]; }
    el.textContent = o.p>=1 ? text : s; }}, G(g0));
}
function REV(sel, g, o={}){ // masked baseline reveal of .ln>span
  tl.fromTo(sel,{yPercent:110},{yPercent:0,duration:o.d||0.42,ease:'power4.out',stagger:o.st||0},G(g)); }
function IN(sel, g, o={}){ tl.fromTo(sel,{opacity:0,y:o.y??30},{opacity:1,y:0,duration:o.d||0.35,ease:'power3.out'},G(g)); }
function OUT(sel, g, o={}){ tl.to(sel,{opacity:0,y:o.y??0,duration:o.d||0.2,ease:'power2.in'},G(g)); }
function STAMP(sel, g){ tl.fromTo(sel,{opacity:0,scale:1.35},{opacity:1,scale:1,duration:0.22,ease:'back.out(2.2)'},G(g)); }
"""

def scene(cid, s0, dur, css, html, js):
    doc = f"""<template>
<style>
{FONTS}
{BASE}
{css}
</style>
<div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920" data-layout-allow-overlap data-layout-allow-overflow>
{html}
</div>
<script>
(function(){{
const tl = gsap.timeline({{ paused: true }});
{HELPERS % {'s0': s0}}
{js}
tl.to({{}},{{duration:{dur}}},0);
window.__timelines["{cid}"] = tl;
}})();
</script>
</template>
"""
    open(os.path.join(OUT, 'compositions', f'{cid}.html'), 'w').write(doc)

os.makedirs(os.path.join(OUT, 'compositions'), exist_ok=True)

# ---------------------------------------------------------------- OPEN (light) 0 - 6.97
T_DARK = B(12)        # 6.966 (former hard flip; kept for audio cues)
T_WRITE = round(170/30, 4)   # 5.6667
T_OPS = round(350/30, 4)     # 11.6667 rejoin operational sequence
T_DROP = 18.06
T_LIGHT = B(34)       # 19.737
CF = [('mernels_cat', "Mer-Nel's Cake House"), ('batchcraft_0', 'BatchCraft'), ('pulo_0', 'Pulo Sereno'),
      ('solara_1', 'Villa Solara'), ('kp_hall', 'KP-Quest'), ('jukebox_0', 'Jukebox 2026'),
      ('laundry_0', 'LaundryLane'), ('digicitcha_0', 'DigiCitCha')]
CONV = ['mernels_cat', 'laundry_1', 'pulo_1', 'solara_3', 'digicitcha_0', 'jukebox_1', 'batchcraft_0',
        'kp_hall', 'solara_0', 'laundry_3', 'pulo_4']
open_css = """
#page{position:absolute;left:0;top:0;width:1080px;height:1920px;}
#paper{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;}
#bg{background:#F1EDE5;}
#hl{left:120px;top:600px;color:#0A0A0C;font-size:132px;}
#hl .ln>span{color:#C9C3B8;}
#hl-top,#hl-bot{position:relative;}
#sub{left:120px;top:1200px;font-size:30px;color:#0A0A0C;line-height:1.5;width:860px;}
#sub div{min-height:45px;}
.tile{position:absolute;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(10,10,12,.18);}
.tile video,.tile img{width:100%;height:100%;object-fit:cover;display:block;}
#t1{left:600px;top:236px;width:380px;height:221px;}
#t2{left:560px;top:1440px;width:420px;height:262px;}
#cf{left:0;top:700px;width:1080px;height:520px;perspective:1500px;}
.card{position:absolute;left:220px;top:40px;width:640px;height:400px;border-radius:16px;overflow:hidden;box-shadow:0 26px 60px rgba(10,10,12,.28);background:#ddd;transform-style:preserve-3d;}
.card img{width:100%;height:100%;object-fit:cover;object-position:top;display:block;}
#cf-lbl{left:0;width:1080px;top:1196px;text-align:center;font-size:30px;color:#0A0A0C;}
#conv{left:48px;top:0;width:984px;}
#conv img{display:block;width:984px;height:615px;object-fit:cover;object-position:top;border-radius:18px;margin-bottom:26px;box-shadow:0 20px 40px rgba(10,10,12,.2);}
#stat{left:90px;top:700px;width:900px;height:470px;background:#0A0A0C;color:#FBF7F1;border-radius:22px;padding:56px 64px;}
#stat-n{font-size:250px;line-height:0.9;font-variant-numeric:tabular-nums;}
#stat-l{font-size:36px;margin-top:26px;color:#FBF7F1;}
#stat-s{font-size:28px;margin-top:22px;color:#9b968e;text-transform:none;letter-spacing:0.02em;}
"""
import json as _json
def F(f): return round(f / 30, 4)
SEAM = [1920,1808,1595,1405,1239,1093,962,846,741,650,565,492,426,367,316,270,228,194,162,135,112,93,78,65,55,49,44,38,34,30,25,23,19,15,13,8,6,4,2,0]
# camera keyframes (frame, cam px, ease) - one continuous upward path
CAM = [(170, 0, None), (182, 0, 'none'), (197, 900, 'power3.inOut'), (220, 960, 'none'), (226, 2210, 'expo.inOut'),
       (256, 2280, 'none'), (262, 3530, 'expo.inOut'), (303, 3620, 'none'), (350, 3700, 'none')]
HOLD = {'006': 900, '005': 2210, '001': 3530}
BLKY = {'006': 1250, '005': 2560, '001': 3860}
def ry(desired, r, blk):  # top for an element of depth ratio r, so it sits at `desired` when cam = hold
    return round(desired - HOLD[blk] * (1 - r), 1) if blk else desired
WRITE_CSS = """
#dk{position:absolute;left:0;top:1920px;width:1080px;height:7000px;background:#050505;}
#dgrid{position:absolute;left:0;top:0;width:1080px;height:7000px;background-image:linear-gradient(rgba(251,247,241,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(251,247,241,.06) 1px,transparent 1px);background-size:180px 180px;}
#ring{position:absolute;left:190px;top:350px;width:700px;height:700px;border-radius:50%;border:3px solid rgba(219,46,41,.55);box-shadow:0 0 90px 26px rgba(219,46,41,.28),inset 0 0 90px 22px rgba(219,46,41,.22);opacity:0;}
.L{position:absolute;left:0;width:1080px;}
.eb{left:86px;font-size:28px;color:rgba(251,247,241,.7);line-height:1.5;}
.ww{left:82px;font-size:118px;color:#FBF7F1;line-height:1;}
.wl{overflow:hidden;padding-bottom:0.14em;margin-bottom:-0.14em;white-space:nowrap;}
.wl>span{display:inline-block;}
.idx{left:82px;display:flex;align-items:flex-start;gap:28px;}
.cnt{display:flex;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:132px;line-height:1;color:rgba(251,247,241,.92);}
.dg{height:1em;overflow:hidden;}
.dg>div{display:flex;flex-direction:column;}
.dg>div>span{height:1em;display:block;}
.alab{font-size:28px;color:#DB2E29;margin-top:18px;line-height:1.5;}
.alab i{font-style:normal;color:rgba(251,247,241,.5);}
.hs{left:82px;font-family:'Inter Tight',sans-serif;font-weight:600;font-size:46px;letter-spacing:-0.02em;color:rgba(251,247,241,.82);line-height:1.12;}
.fx{left:82px;font-family:'Inter Tight',sans-serif;font-weight:800;letter-spacing:-0.045em;color:#FBF7F1;line-height:1.0;}
.ec{left:82px;font-family:'Instrument Serif',serif;font-style:italic;font-size:52px;color:rgba(251,247,241,.78);line-height:1.18;}
.fr{font-size:30px;color:rgba(251,247,241,.34);white-space:nowrap;}
#pfx{position:absolute;inset:0;pointer-events:none;}
.pd{position:absolute;width:16px;height:16px;border-radius:50%;background:#FBF7F1;opacity:0;}
.pd.v{background:#DB2E29;}
"""
def wl(text, cls=''):
    words = text.split(' ')
    return '<div class="wl' + cls + '">' + ' '.join(f'<span>{w}</span>' for w in words) + '</div>'
def counter(cid, strips):
    cols = ''.join('<div class="dg"><div>' + ''.join(f'<span>{d}</span>' for d in st) + '</div></div>' for st in strips)
    return f'<div class="cnt" id="{cid}">{cols}</div>'
W = []  # (html)
J = []  # js lines
def el(html, top, r, blk=None, extra=''):
    t = ry(top, r, blk)
    W.append(f'<div class="L {extra}" data-r="{r}" data-y="{t}" style="top:{t}px">{html}</div>')
# title block
W.append('<div id="dgrid" data-r="1" data-y="0"></div>')
W.append('<div id="ring"></div>')
el('<div class="abs eb mono" id="eb"><div id="eb1"></div><div id="eb2"></div></div>', 185 - 28, 1)
el('<div class="abs ww g" id="ww">' + '<div class="wl"><span>Written</span> <span>Word<b class="red">.</b></span></div></div>', 300, 1)
# article blocks
ART = {
 '006': dict(strips=[['0'], ['0'], ['0','1','2','3','4','5','6','7','8','9','0','1','2','3','4','5','6']], lab='Article 006 <i>· 2 min read</i>',
             head=['The Myth of Taking the High Road'], hsz=46,
             focus=['Silence can look', 'like dignity', '— or like an', 'empty room', 'waiting to be', 'filled.'], fsz=94, echo=[]),
 '005': dict(strips=[['0'], ['0'], ['6','7','8','9','0','1','2','3','4','5']], lab='Article 005 <i>· 2 min read</i>',
             head=[], hsz=0, focus=['Ang Mahal ng Libre', 'sa Gobyerno'], fsz=100,
             echo=['Sa papel, libre ang serbisyo.', 'Sa totoong buhay, ikaw ang', 'nagbabayad ng oras mo.']),
 '001': dict(strips=[['0'], ['0'], ['5','6','7','8','9','0','1']], lab='Article 001 <i>· 1 min read</i>',
             head=['Mga Bagay na Naiiwan Kapag', 'Hindi Tayo Nakatingin'], hsz=46, focus=['Hindi biglaan,', 'hindi maingay.'], fsz=112,
             echo=["Gano'n yata talaga mawala", 'ang karamihan ng bagay.']),
}
START = {'006': 190, '005': 222, '001': 258}
for k, a in ART.items():
    b = BLKY[k]
    el(f'<div class="abs idx" id="ix{k}">' + counter(f'c{k}', a['strips']) + f'<div class="alab mono">{a["lab"]}</div></div>', b, 0.65, k, f'blk{k}')
    y = b + 170
    if a['head']:
        el(f'<div class="abs hs" id="hd{k}">' + ''.join(wl(h) for h in a['head']) + '</div>', y, 1, k, f'blk{k}')
        y += int(a['hsz'] * 1.12 * len(a['head'])) + 44
    el(f'<div class="abs fx" id="fc{k}" style="font-size:{a["fsz"]}px">' + ''.join(wl(f) for f in a['focus']) + '</div>', y, 1, k, f'blk{k}')
    y += int(a['fsz'] * len(a['focus'])) + 52
    if a['echo']:
        el(f'<div class="abs ec" id="ec{k}">' + ''.join(wl(e) for e in a['echo']) + '</div>', y, 1, k, f'blk{k}')
    f0 = START[k]
    n = len(a['strips'][2])
    J.append(f"tl.fromTo('#c{k} .dg:last-child>div',{{yPercent:0}},{{yPercent:{-100*(n-1)/n:.4f},duration:{F(10)},ease:'power3.out'}},{F(f0)});")
    J.append(f"tl.fromTo('#ix{k}',{{opacity:0}},{{opacity:1,duration:{F(3)}}},{F(f0)});")
    fr = f0 + 2
    groups = ([f'#hd{k}'] if a['head'] else []) + [f'#fc{k}'] + ([f'#ec{k}'] if a['echo'] else [])
    for gsel in groups:
        J.append(f"document.querySelectorAll('{gsel} .wl').forEach((ln,li)=>{{ tl.fromTo(ln.children,{{yPercent:110}},{{yPercent:0,duration:{F(6)},ease:'expo.out',stagger:{F(1)}}},{F(fr)}+li*{F(2)}); }});")
        fr += 2 * len([1 for _ in range(1)]) + 2 * (len(a['head']) if gsel.startswith('#hd') else len(a['focus']) if gsel.startswith('#fc') else len(a['echo']))
# peripheral fragments (depth 1.18), words from the supplied excerpts only
FRAG = [('silence', 60, 1150), ('dignity', 780, 1020), ('libre', 880, 1180), ('serbisyo', 60, 1540),
        ('oras mo', 820, 1620), ('empty room', 600, 1460), ('papel', 140, 1240), ('bagay', 900, 520), ('filled.', 380, 1380)]
for i, (w, x, yv) in enumerate(FRAG):
    W.append(f'<div class="L" data-r="1.18" data-y="{ry(BLKY["001"] - 330 + yv, 1.18, "001")}" style="top:{ry(BLKY["001"] - 330 + yv, 1.18, "001")}px"><div class="abs fr mono" id="fr{i}" style="left:{x}px">{w}</div></div>')
    J.append(f"tl.fromTo('#fr{i}',{{opacity:0,y:0}},{{opacity:1,y:{-60 - (i * 37) % 140},duration:{F(40 - i % 4)},ease:'none'}},{F(261 + i % 4)});")
    edge = x < 162 or x > 918
    if edge:
        J.append(f"tl.to('#fr{i}',{{x:{-12 if x < 540 else 12},duration:{F(20)},ease:'sine.inOut'}},{F(262)});")
WRITE_HTML = '<div id="dk">' + ''.join(W) + '</div>'
cam_js = ["const cam={v:0}; const LY=[...document.querySelectorAll('#dk [data-r]')];",
          "function camR(){ LY.forEach(e=>{ e.style.transform='translateY('+(-cam.v*parseFloat(e.dataset.r)).toFixed(2)+'px)'; }); }",
          "camR();"]
for (f0, _, _), (f1, v1, ez) in zip(CAM, CAM[1:]):
    cam_js.append(f"tl.to(cam,{{v:{v1},duration:{F(f1 - f0)},ease:'{ez}',onUpdate:camR}},{F(f0)});")
seam_js = f"""
const SEAM={SEAM};
const pg={{t:{F(170)}}}; const pageEl=document.querySelector('#page');
function darkTop(sec){{ const q=Math.max(0,Math.min(39,sec*30-170)); const i=Math.floor(q); return SEAM[i]+(((SEAM[i+1]??0))-SEAM[i])*(q-i); }}
function pgR(){{ pageEl.style.transform='translateY('+(darkTop(pg.t)-1920).toFixed(2)+'px)'; }}
pgR();
tl.fromTo(pg,{{t:{F(170)}}},{{t:{F(210)},duration:{F(40)},ease:'none',onUpdate:pgR}},{F(170)});
"""
title_js = f"""
SCR('#eb1','G. Studio',{F(171)},{F(9)}); SCR('#eb2','Writing',{F(174)},{F(9)});
tl.fromTo('#ww .wl>span',{{yPercent:110}},{{yPercent:0,duration:{F(7)},ease:'expo.out',stagger:{F(3)}}},{F(172)});
tl.fromTo('#ww b',{{color:'#FBF7F1'}},{{color:'#DB2E29',duration:{F(4)},ease:'none'}},{F(178)});
// ring: expanding glow behind Article 005, then beyond the edges during 001
tl.fromTo('#ring',{{opacity:0,scale:0.35}},{{opacity:1,scale:1,duration:{F(30)},ease:'power2.out'}},{F(226)});
tl.to('#ring',{{scale:3.4,opacity:0,duration:{F(36)},ease:'power2.in'}},{F(258)});
"""
# particle passage 303-350: outgoing letters -> sparse field -> WRITTEN WORD. dot matrix -> release upward
FONT5x7_W = {
 'W': ["10001","10001","10001","10101","10101","10101","01010"], 'R': ["11110","10001","10001","11110","10100","10010","10001"],
 'I': ["111","010","010","010","010","010","111"], 'T': ["11111","00100","00100","00100","00100","00100","00100"],
 'E': ["11111","10000","10000","11110","10000","10000","11111"], 'N': ["10001","11001","10101","10011","10001","10001","10001"],
 'O': ["01110","10001","10001","10001","10001","10001","01110"], 'D': ["11110","10001","10001","10001","10001","10001","11110"],
 '.': ["0","0","0","0","0","1","1"]}
def dots_for(word, pitch, y0):
    cols = sum(len(FONT5x7_W[c][0]) + 1 for c in word) - 1
    x0 = (1080 - cols * pitch) // 2
    out = []; cx = 0
    for c in word:
        bm = FONT5x7_W[c]
        for r_, row in enumerate(bm):
            for q, v in enumerate(row):
                if v == '1': out.append((x0 + (cx + q) * pitch, y0 + r_ * pitch, c == '.'))
        cx += len(bm[0]) + 1
    return out
TGT = dots_for('WRITTEN', 21, 780) + dots_for('WORD.', 21, 980)
try:
    SAMP = _json.load(open(os.path.join(os.path.dirname(__file__), 'samp001.json')))
except Exception:
    SAMP = []
random.seed(303)
NEXTRA = 140
if SAMP:
    pool = SAMP[:]; random.shuffle(pool)
    starts = [pool[i % len(pool)] for i in range(len(TGT) + NEXTRA)]
else:
    starts = [(random.randint(100, 980), random.randint(700, 1300)) for _ in range(len(TGT) + NEXTRA)]
pd = []
pj = [f"tl.to('#fc001,#ec001,#hd001,#ix001,.fr',{{opacity:0,duration:{F(2)},ease:'none'}},{F(303)});"]
for i, (sx, sy) in enumerate(starts):
    isT = i < len(TGT)
    v = isT and TGT[i][2]
    pd.append(f'<i class="pd{" v" if v else ""}" id="pd{i}" style="left:{sx - 8}px;top:{sy - 8}px;width:{10 if not isT else 16}px;height:{10 if not isT else 16}px"></i>')
    dx = random.randint(-70, 70); dy = random.randint(-170, -30)
    pj.append(f"tl.set('#pd{i}',{{opacity:{0.9 if isT else 0.7}}},{F(303)});")
    pj.append(f"tl.to('#pd{i}',{{x:{dx},y:{dy},duration:{F(10)},ease:'power2.out'}},{F(303)});")
    if isT:
        tx, ty, _ = TGT[i]
        pj.append(f"tl.to('#pd{i}',{{x:{tx - sx},y:{ty - sy},opacity:1,duration:{F(15)},ease:'power3.inOut'}},{F(313 + (i % 5) * 0.4)});")
        pj.append(f"tl.to('#pd{i}',{{y:'-=1100',opacity:0,duration:{F(8)},ease:'power2.in'}},{F(342 + (i * 7 % 10) * 0.2)});")
    else:
        pj.append(f"tl.to('#pd{i}',{{opacity:0,duration:{F(6)},ease:'none'}},{F(307 + i % 6)});")
PFX_HTML = '<div id="pfx">' + ''.join(pd) + '</div>'
WRITE_JS = seam_js + '\n'.join(cam_js) + title_js + '\n'.join(J) + '\n' + '\n'.join(pj) + '\n'

cards = ''.join(f'<div class="card" id="cf{i}"><img src="assets/img/{f}.jpg"></div>' for i, (f, _) in enumerate(CF))
conv = ''.join(f'<img src="assets/img/{f}.jpg">' for f in CONV)
open_html = f"""
<div id="page"><div id="paper">
<div id="bg" class="full"></div>
<div id="conv" class="abs">{conv}</div>
<div id="t1" class="tile"><video id="t1v" class="clip" src="assets/clips/portfolio.mp4" data-start="0" data-duration="3.2" data-media-start="2.5" muted playsinline></video></div>
<div id="t2" class="tile"><img src="assets/img/laundry_0.jpg"></div>
<div id="cf" class="abs">{cards}</div>
<div id="cf-lbl" class="abs mono"></div>
<div id="hl" class="abs g">
  <div id="hl-top"><div class="ln"><span>We build</span></div><div class="ln"><span>web apps</span></div></div>
  <div id="hl-bot"><div class="ln"><span>that stand</span></div><div class="ln"><span>out<b class="red">.</b></span></div></div>
</div>
<div id="sub" class="abs mono"><div id="sub1"></div><div id="sub2"></div></div>
<div id="stat" class="abs">
  <div id="stat-n" class="g">0M</div>
  <div id="stat-l" class="mono">Filipinos are online</div>
  <div id="stat-s" class="mono">Source: DataReportal, Digital 2026</div>
</div>
</div>
{WRITE_HTML}
</div>
{PFX_HTML}
"""
labels = [l for _, l in CF]
open_js = f"""
// headline lines land on beats, grey then ink a beat later
const lines = document.querySelectorAll('#hl .ln>span');
lines.forEach((el,i)=>{{
  tl.fromTo(el,{{yPercent:110}},{{yPercent:0,duration:0.42,ease:'power4.out'}}, {B(0)}+i*{BEAT}+0.04);
  tl.to(el,{{color:'#0A0A0C',duration:0.12,ease:'none'}}, {B(1)}+i*{BEAT});
}});
SCR('#sub1','Custom websites, booking + civic apps',0.55,0.7);
SCR('#sub2','built to convert.',0.95,0.5);
tl.fromTo('#t1',{{x:460,opacity:0}},{{x:0,opacity:1,duration:0.5,ease:'power4.out'}},0.3);
tl.fromTo('#t2',{{x:480,opacity:0}},{{x:0,opacity:1,duration:0.5,ease:'power4.out'}},{B(2)});
// split: headline parts part ways, tiles leave, coverflow fans out
tl.to('#t1',{{y:-700,duration:0.36,ease:'power3.in'}},{B(5)-0.2});
tl.to('#t2',{{y:520,duration:0.36,ease:'power3.in'}},{B(5)-0.2});
tl.to('#sub',{{opacity:0,duration:0.16}},{B(5)-0.2});
tl.to('#hl-top',{{y:-390,duration:0.5,ease:'power4.inOut'}},{B(5)-0.12});
tl.to('#hl-bot',{{y:640,duration:0.5,ease:'power4.inOut'}},{B(5)-0.12});
const cs=[...document.querySelectorAll('.card')]; const LB={labels!r};
const st={{p:-2.5,a:0}}; const lbl=document.querySelector('#cf-lbl');
function render(){{
  cs.forEach((c,i)=>{{ const d=i-st.p, ad=Math.abs(d), sg=Math.sign(d);
    const x = sg*Math.min(ad,1)*250 + d*95, ry = -Math.max(-1,Math.min(1,d))*48, z = -Math.min(ad,4)*230;
    c.style.transform=`translate3d(${{x}}px,0,${{z}}px) rotateY(${{ry}}deg)`;
    c.style.zIndex = String(100-Math.round(ad*10)); c.style.opacity = String(st.a*Math.max(0,1-Math.max(0,ad-3)));
  }});
  const k=Math.round(st.p); lbl.textContent = st.a>0.5 && k>=0 && k<LB.length ? LB[k] : '';
}}
render();
tl.fromTo(st,{{p:-2.5,a:0}},{{p:6,a:1,duration:1.62,ease:'power3.out',onUpdate:render}},{B(5)-0.1});
// conveyor: everything clears, captures race upward
tl.to('#hl-top',{{y:-900,duration:0.3,ease:'power3.in'}},{B(8)-0.18});
tl.to('#hl-bot',{{y:1300,duration:0.3,ease:'power3.in'}},{B(8)-0.18});
tl.to('#cf',{{scale:1.6,opacity:0,duration:0.28,ease:'power3.in'}},{B(8)-0.12});
tl.to('#cf-lbl',{{opacity:0,duration:0.1}},{B(8)-0.12});
tl.fromTo('#conv',{{y:1950}},{{y:-6000,duration:{T_DARK-B(8)+0.1},ease:'power1.in'}},{B(8)-0.12});
tl.fromTo('#stat',{{clipPath:'inset(50% 0 50% 0 round 22px)'}},{{clipPath:'inset(0% 0 0% 0 round 22px)',duration:0.3,ease:'power4.out'}},4.62);
const sn={{v:0}}; const sne=document.querySelector('#stat-n');
tl.fromTo(sn,{{v:0}},{{v:98,duration:0.8,ease:'power2.out',onUpdate:()=>{{sne.textContent=Math.round(sn.v)+'M'}}}},4.66);
"""
scene('open', 0, T_OPS, open_css + WRITE_CSS, open_html, open_js + WRITE_JS)

# ---------------------------------------------------------------- DARK 6.97 - 18.06
random.seed(7)
DOTS = [(random.randint(80, 1000), random.randint(260, 1700)) for _ in range(0)]  # dot field lives in drop scene
TAGS = [('Direct Checkout', 120, 330), ('QR Pickup Pass', 560, 420), ('Zero OTA Fees', 150, 560),
        ('Owner Dashboard', 560, 1180), ('Live Margin Math', 130, 1350), ('Civic Transparency', 440, 1420),
        ('Interactive RPG', 600, 640), ('Scrollytelling', 140, 1250)]
dark_css = """
#bg{background:#050505;}
#grid{background-image:linear-gradient(rgba(251,247,241,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(251,247,241,.06) 1px,transparent 1px);background-size:180px 180px;background-position:0 0;}
.c{color:#FBF7F1;}
#k1{left:120px;top:250px;font-size:30px;color:#C9B48C;}
#h1{left:112px;top:300px;font-size:140px;line-height:1;color:#FBF7F1;}
#w1{left:60px;top:620px;width:960px;height:640px;}
#pm{left:120px;top:1330px;font-size:108px;color:#FBF7F1;}
#pm-strike{position:absolute;left:-6px;top:52%;height:12px;width:0;background:#DB2E29;}
#h2{left:112px;top:300px;font-size:118px;line-height:1;color:#FBF7F1;}
#chips{left:120px;top:1340px;display:flex;gap:22px;}
.chip{font-size:64px;font-weight:700;letter-spacing:-0.02em;color:#FBF7F1;border:3px solid #FBF7F1;border-radius:999px;padding:18px 40px;text-transform:none;}
.chip.gold{border-color:#C9B48C;color:#050505;background:#C9B48C;}
#every{left:120px;top:250px;font-size:86px;color:#FBF7F1;line-height:1.02;}
#every div{opacity:0;}
#w2{left:60px;top:600px;width:960px;height:640px;}
.s16{position:absolute;left:147px;width:786px;height:442px;border-radius:14px;overflow:hidden;box-shadow:0 26px 60px rgba(0,0,0,.5);background:#111;}
.s16 img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}
#dc{top:530px;} #dv{top:998px;}
#one{left:120px;top:1460px;font-size:104px;color:#FBF7F1;}
#pills{left:120px;top:640px;}
.pill{font-size:120px;margin-bottom:34px;padding:20px 44px;border-radius:999px;display:inline-block;letter-spacing:-0.04em;}
.p1{border:4px solid #C9B48C;color:#C9B48C;} .p2{border:4px solid #FBF7F1;color:#FBF7F1;} .p3{background:#DB2E29;color:#FBF7F1;border:4px solid #DB2E29;}
.tag{position:absolute;font-size:30px;color:rgba(251,247,241,.78);border:2px solid rgba(251,247,241,.3);padding:10px 18px;border-radius:8px;white-space:nowrap;}
"""
tags = ''.join(f'<div class="tag mono" id="tg{i}" style="left:{x}px;top:{y}px"></div>' for i, (_, x, y) in enumerate(TAGS))
D_DARK = round(T_DROP - T_OPS, 3)
dark_html = f"""
<div id="bg" class="full"></div>
<div id="grid" class="full"></div>
<div id="every" class="abs g"><div id="e1">Every order.</div><div id="e2">Every branch.</div><div id="e3">Every pickup time.</div></div>
<div id="w2" class="win"><div class="bar"><i></i><i></i><i></i></div><div class="scr">
  <video id="v-dash" class="clip" src="assets/clips/S6-S7-dashboard.mp4" data-start="0" data-duration="{round(14.1-T_OPS,3)}" data-media-start="4.0" muted playsinline></video>
</div></div>
<div id="dc" class="s16"><img src="assets/img/mn_redbox.jpg"></div>
<div id="dv" class="s16"><img id="dv-hall" src="assets/img/kp_hall.jpg"><img id="dv-lupon" src="assets/img/kp_lupon.jpg"></div>
<div id="one" class="abs it">— on one screen.</div>
{tags}
<div id="pills" class="abs g"><div class="pill p1" id="pl1">Confirmed</div><br><div class="pill p2" id="pl2">Preparing</div><br><div class="pill p3" id="pl3">Ready</div></div>
"""
tag_js = '\n'.join(f"SCR('#tg{i}', {t!r}, {round(15.70 + i*0.29, 3)}, 0.4); tl.fromTo('#tg{i}',{{opacity:0}},{{opacity:1,duration:0.05}},G({round(15.70 + i*0.29, 3)}));" for i, (t, _, _) in enumerate(TAGS))
dark_js = f"""
// rejoin: operational screen rises from the released dots
tl.fromTo('#w2',{{y:300,opacity:0}},{{y:0,opacity:1,duration:0.45,ease:'power4.out'}},G({T_OPS}));
tl.fromTo('#e1',{{opacity:0,x:-40}},{{opacity:1,x:0,duration:0.26,ease:'power3.out'}},G({T_OPS}));
tl.fromTo('#e2',{{opacity:0,x:-40}},{{opacity:1,x:0,duration:0.26,ease:'power3.out'}},G(12.80));
tl.fromTo('#e3',{{opacity:0,x:-40}},{{opacity:1,x:0,duration:0.26,ease:'power3.out'}},G(13.77));
tl.to('#w2',{{y:-200,opacity:0,duration:0.3,ease:'power3.in'}},G(13.95));
tl.fromTo('#dc',{{x:-1100}},{{x:0,duration:0.45,ease:'power4.out'}},G(14.05));
tl.fromTo('#dv',{{x:1100}},{{x:0,duration:0.45,ease:'power4.out'}},G(14.15));
IN('#one',14.88,{{y:30}});
tl.set('#dv-lupon',{{opacity:0}},0); tl.set('#dv-lupon',{{opacity:1}},G(448/30));
// S7: confirmed / preparing / ready + capability tags
tl.to('#every,#dc,#dv,#one',{{opacity:0,duration:0.14}},G(15.68));
STAMP('#pl1',16.18); STAMP('#pl2',16.70); STAMP('#pl3',17.56);
{tag_js}
tl.to('#pills,.tag',{{opacity:0,scale:0.6,duration:0.2,ease:'power2.in'}},G(17.86));
"""
for s in ['#dc', '#dv']: pass
scene('dark', T_OPS, D_DARK, dark_css, dark_html, dark_js)

# ---------------------------------------------------------------- DROP 18.06 - 19.74
FONT5x7 = {
 'G': ["01110","10001","10000","10111","10001","10001","01110"],
 '.': ["0","0","0","0","0","1","1"],
 'S': ["01111","10000","10000","01110","00001","00001","11110"],
 'T': ["11111","00100","00100","00100","00100","00100","00100"],
 'U': ["10001","10001","10001","10001","10001","10001","01110"],
 'D': ["11110","10001","10001","10001","10001","10001","11110"],
 'I': ["111","010","010","010","010","010","111"],
 'O': ["01110","10001","10001","10001","10001","10001","01110"],
 ' ': ["00","00","00","00","00","00","00"],
}
word = "G. STUDIO"
pitch, dsz = 21, 16
cols = sum(len(FONT5x7[c][0]) + 1 for c in word) - 1
x0 = (1080 - cols * pitch) // 2
y0 = 860
targets = []
cx = 0
for c in word:
    bm = FONT5x7[c]
    for r, row in enumerate(bm):
        for q, v in enumerate(row):
            if v == '1':
                targets.append((x0 + (cx + q) * pitch, y0 + r * pitch, c == '.'))
    cx += len(bm[0]) + 1
random.seed(11)
starts = [(random.randint(60, 1020), random.randint(200, 1720)) for _ in targets]
CARDS = [('#014B86', '#FBF7F1', 'Civic · 2026', 'Project BANTAY', '1st Place, Barangay Legislative Awards'),
         ('#C30303', '#FBF7F1', 'Commerce', "Mer-Nel's", '21 cakes · QR pickup · live dashboard'),
         ('#F17816', '#0A0A0C', 'F&B margins', 'BatchCraft', 'Plate costing you can see'),
         ('#0E6E62', '#FBF7F1', 'Civic tech', 'DigiCitCha + KP-Quest', "Citizen's Charter · civic RPG"),
         ('#CFAA62', '#0A0A0C', 'Hospitality', 'Pulo Sereno + Villa Solara', 'Direct booking, zero OTA fees'),
         ('#E2577F', '#FBF7F1', 'Services', 'LaundryLane', 'Pickup windows, booked online'),
         ('#141414', '#C9B48C', 'Culture', 'Jukebox 2026', 'Radyo barangay song requests')]
drop_css = """
#bg{background:#050505;}
.d{position:absolute;width:16px;height:16px;border-radius:50%;background:#FBF7F1;}
.d.v{background:#DB2E29;}
#row{left:0;top:0;width:1080px;height:1920px;perspective:1600px;}
.pi{position:absolute;top:753px;width:736px;height:414px;transform-style:preserve-3d;}
.pin{width:100%;height:100%;border-radius:16px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.55);background:#111;}
.pin img{width:100%;height:100%;object-fit:cover;display:block;}
.pc_old{width:440px;height:640px;border-radius:24px;padding:40px 36px;display:flex;flex-direction:column;justify-content:space-between;flex:none;}
.pc .mono{font-size:28px;opacity:.85;}
.pc .t{font-size:66px;line-height:0.95;}
.pc .m{font-size:32px;line-height:1.3;font-weight:600;letter-spacing:-0.01em;}
#tq{left:0;width:1080px;top:1400px;text-align:center;font-size:66px;color:#FBF7F1;}
"""
dots = ''.join(f'<i class="d{" v" if v else ""}" style="left:{sx}px;top:{sy}px"></i>' for (sx, sy), (_, _, v) in zip(starts, targets))
STRIP = ['mn_redbox', 'bc_supplied', 'pulo_dining']
pcs = ''.join(f'<div class="pi" style="left:{172 + i * 776}px"><div class="pin"><img src="assets/img/{f}.jpg"></div></div>' for i, f in enumerate(STRIP))
drop_html = f"""
<div id="bg" class="full"></div>
<div id="dots" class="full">{dots}</div>
<div id="row" class="abs">{pcs}</div>
"""
tx = [t[0] - s[0] for t, s in zip(targets, starts)]
ty = [t[1] - s[1] for t, s in zip(targets, starts)]
D_DROP = round(T_LIGHT - T_DROP, 3)
drop_js = f"""
const ds=[...document.querySelectorAll('.d')]; const TX={tx}; const TY={ty};
ds.forEach((d,i)=>{{ tl.fromTo(d,{{x:0,y:0,opacity:0.0}},{{x:TX[i],y:TY[i],opacity:1,duration:0.36,ease:'power3.out'}},0.0+(i%9)*0.01); }});
tl.to('#dots',{{scale:1.06,duration:0.4,ease:'power2.out'}},0.42);
tl.to('#dots',{{opacity:0,duration:0.08}},0.83);
const PI=[...document.querySelectorAll('.pi')]; const rw={{x:0}};
function piR(){{ PI.forEach((e,i)=>{{ const cx=172+368+i*776+rw.x, d=(cx-540)/776, cd=Math.max(-1.4,Math.min(1.4,d));
  e.style.transform='translate3d('+rw.x.toFixed(1)+'px,0,'+(-Math.abs(cd)*170).toFixed(1)+'px) rotateY('+(-cd*34).toFixed(2)+'deg)'; }}); }}
piR();
tl.fromTo('.pin',{{scaleY:0.05,opacity:0}},{{scaleY:1,opacity:1,duration:0.2,ease:'power4.out',stagger:0.03}},{round(569/30 - 18.06, 3)});
tl.fromTo(rw,{{x:0}},{{x:-2350,duration:{round(D_DROP-0.94,3)},ease:'power2.in',onUpdate:piR}},0.94);
tl.fromTo('#row',{{scale:1}},{{scale:1.06,duration:{round(D_DROP-0.94,3)},ease:'power2.in'}},0.94);
"""
scene('drop', T_DROP, D_DROP, drop_css, drop_html, drop_js)

# ---------------------------------------------------------------- LIGHT 19.74 - 25.5
FONT5x7.update({
 'W': ["10001","10001","10001","10101","10101","10101","01010"],
 'E': ["11111","10000","10000","11110","10000","10000","11111"],
 'B': ["11110","10001","10001","11110","10001","10001","11110"],
 'L': ["10000","10000","10000","10000","10000","10000","11111"]})
def dotword(w, pitch):
    out=[]; cx=0
    for ch in w:
        bm=FONT5x7[ch]
        for r,row in enumerate(bm):
            for q,v in enumerate(row):
                if v=='1': out.append(f'<i style="left:{(cx+q)*pitch}px;top:{r*pitch}px"></i>')
        cx+=len(bm[0])+1
    return ''.join(out)
WB = dotword('WE BUILD', 15)
SLOT = ['Websites', 'Web apps', 'Booking', 'Civic tech', 'Systems']
API = [('mn_redbox', "Mer-Nel's Cake House"), ('bc_supplied', 'BatchCraft'), ('solara_estate', 'Villa Solara'), ('kp_hall', 'KP Quest'), ('gabay_charter', 'Project GABAY')]
AP = ''.join(f'<img id="ap{i}" src="assets/img/{f}.jpg">' for i, (f, _) in enumerate(API))
CP = ''.join(f'<span id="cp{i}" style="position:absolute;left:0;top:0;white-space:nowrap"></span>' for i in range(5))
light_css = """
#bg{background:#F1EDE5;}
#wb{left:120px;top:262px;width:700px;height:110px;}
#wb i{position:absolute;width:13px;height:13px;border-radius:50%;background:#0A0A0C;}
#slot{left:120px;top:400px;height:136px;overflow:hidden;width:880px;}
#slot-in{font-size:136px;color:#0A0A0C;line-height:1;}
#slot-in div{height:136px;}
#card{left:60px;top:700px;width:960px;height:540px;border-radius:18px;overflow:hidden;background:#111;box-shadow:0 30px 70px rgba(10,10,12,.22);}
#card img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}
#bons{position:absolute;left:10px;bottom:0;width:760px;}
#focus{position:absolute;left:262px;top:212px;width:212px;height:206px;}
#focus i{position:absolute;width:30px;height:30px;border-color:#FBF7F1;border-style:solid;}
#cap{left:60px;top:1268px;font-size:28px;color:#0A0A0C;}
#cap b{color:#DB2E29;font-weight:700;}
#lock{left:0;width:1080px;top:700px;text-align:center;font-size:178px;color:#0A0A0C;text-transform:none;letter-spacing:-0.055em;}
#tag{left:0;width:1080px;top:910px;text-align:center;font-size:56px;color:#0A0A0C;}
#cta{left:0;width:1080px;top:1140px;text-align:center;}
#cta1{font-size:36px;color:#0A0A0C;min-height:50px;}
#cta2{font-size:30px;color:#DB2E29;margin-top:24px;min-height:44px;letter-spacing:0.06em;}
.bar{position:absolute;height:52px;background:#0A0A0C;left:50%;}
"""
slots = ''.join(f'<div>{s}</div>' for s in SLOT)
light_html = f"""
<div id="bg" class="full"></div>
<div id="wb" class="abs">{WB}</div>
<div id="slot" class="abs g"><div id="slot-in">{slots}</div></div>
<div id="card" class="abs">{AP}</div>
<div id="cap" class="abs mono">{CP}</div>
<div id="lock" class="abs g">G. Studio<span class="red">.</span></div>
<div id="tag" class="abs it">Templates are everywhere. Taste isn’t.</div>
<div id="cta" class="abs mono"><div id="cta1"></div><div id="cta2"></div></div>
<i id="bar1" class="bar" style="top:1138px;width:560px;margin-left:-280px"></i>
<i id="bar2" class="bar" style="top:1210px;width:820px;margin-left:-410px"></i>
"""
D_LIGHT = round(D - T_LIGHT, 3)
light_js = f"""
tl.fromTo('#wb i',{{opacity:0,scale:0}},{{opacity:1,scale:1,duration:0.12,ease:'back.out(3)',stagger:{{each:0.004,from:'random'}}}},0.02);
tl.fromTo('#slot-in',{{yPercent:30,opacity:0}},{{yPercent:0,opacity:1,duration:0.3,ease:'power4.out'}},0.05);
[{B(35)},{B(36)},{B(37)},{B(38)}].forEach((g,i)=>{{ tl.to('#slot-in',{{y:-(i+1)*136,duration:0.24,ease:'power4.out'}},G(g)); }});
tl.fromTo('#card',{{clipPath:'inset(100% 0 0 0 round 18px)'}},{{clipPath:'inset(0% 0 0 0 round 18px)',duration:0.55,ease:'power4.out'}},G(19.98));
tl.fromTo('#card img',{{scale:1.06}},{{scale:1,duration:2.4,ease:'power2.out'}},G(19.98));
const APN={[n for _, n in API]!r};
const SW=[0,{B(35)},{B(36)},{B(37)},{B(38)}];
SW.forEach((g,i)=>{{ for(let j=0;j<5;j++) tl.set(['#ap'+j,'#cp'+j],{{opacity:j===i?1:0}}, i===0?0:G(g)); }});
SCR('#cp0',APN[0],20.16,0.4);
[1,2,3,4].forEach(i=>{{ SCR('#cp'+i,APN[i],SW[i],0.24); }});
// lockup on "All it needs is your yes."
tl.to('#wb,#slot,#cap',{{opacity:0,duration:0.14}},G(22.26));
tl.to('#card',{{y:1400,duration:0.4,ease:'power3.in'}},G(22.18));
tl.fromTo('#lock',{{opacity:0,y:60,scale:0.96}},{{opacity:1,y:0,scale:1,duration:0.5,ease:'power4.out'}},G(22.32));
tl.fromTo('#tag',{{opacity:0,y:30}},{{opacity:1,y:0,duration:0.45,ease:'power3.out'}},G(22.75));
// CTA: redaction bars decode
tl.fromTo('#bar1,#bar2',{{scaleX:0}},{{scaleX:1,duration:0.18,ease:'power3.out',stagger:0.05}},G(23.55));
SCR('#cta1','Explore the portfolio',23.7,0.45);
SCR('#cta2','g-studio-gold-motion-preview.vercel.app',23.8,0.65);
tl.to('#bar1,#bar2',{{scaleX:0,transformOrigin:'100% 50%',duration:0.4,ease:'power3.inOut',stagger:0.1}},G(23.75));
"""
scene('light', T_LIGHT, D_LIGHT, light_css, light_html, light_js)

# ---------------------------------------------------------------- HUD (all frames)
hud_css = """
.br{position:absolute;width:64px;height:64px;border-style:solid;border-color:currentColor;}
#hud-top,#hud-bot{color:#0A0A0C;}
#brand{left:92px;top:92px;font-size:28px;}
#cd{right:92px;top:92px;font-size:28px;font-variant-numeric:tabular-nums;}
"""
hud_html = """
<div id="hud" class="full">
<div id="hud-top" class="full">
<i class="br" style="left:54px;top:54px;border-width:2px 0 0 2px"></i>
<i class="br" style="right:54px;top:54px;border-width:2px 2px 0 0"></i>
<div id="brand" class="abs mono">______ G. Studio</div>
<div id="cd" class="abs mono">0:26</div>
</div>
<div id="hud-bot" class="full">
<i class="br" style="left:54px;bottom:54px;border-width:0 0 2px 2px"></i>
<i class="br" style="right:54px;bottom:54px;border-width:0 2px 2px 0"></i>
</div>
</div>
"""
hud_js = f"""
tl.set('#hud',{{color:'#0A0A0C'}},0);
tl.set('#hud-bot',{{color:'#FBF7F1'}},{round(171/30,4)});
tl.set('#hud-top',{{textShadow:'0 0 6px rgba(251,247,241,.95),0 0 2px rgba(251,247,241,.95)'}},{round(170/30,4)});
tl.set('#hud-top',{{color:'#FBF7F1'}},{round(191/30,4)});
tl.set('#hud-top',{{textShadow:'none'}},{round(191/30,4)});
tl.set('#hud-top,#hud-bot',{{color:'#0A0A0C'}},{T_LIGHT});
const cd=document.querySelector('#cd'); const c={{t:0}};
tl.fromTo(c,{{t:0}},{{t:{D},duration:{D},ease:'none',onUpdate:()=>{{const v=Math.max(0,Math.ceil(25.0-c.t)); cd.textContent='0:'+String(v).padStart(2,'0');}}}},0);
tl.fromTo('#hud .br',{{scale:1.5,opacity:0}},{{scale:1,opacity:1,duration:0.3,ease:'power3.out'}},0);
"""
scene('hud', 0, D, hud_css, hud_html, hud_js)

# ---------------------------------------------------------------- ROOT
SFX = [('whoosh2', B(5) - 0.15, 0.26), ('whoosh1', B(8) - 0.15, 0.24), ('click', 4.66, 0.3),
       ('whoosh2', T_DARK - 0.12, 0.3), ('click', 8.48, 0.32), ('pop', 9.67, 0.3), ('pop', 10.39, 0.3), ('pop', 11.08, 0.3),
       ('click', 11.62, 0.25), ('click', 12.80, 0.25), ('click', 13.77, 0.25), ('whoosh1', 14.0, 0.22),
       ('pop', 16.18, 0.3), ('pop', 16.70, 0.3), ('pop', 17.56, 0.34), ('whoosh2', 18.8, 0.26),
       ('click', B(35), 0.22), ('click', B(36), 0.22), ('click', B(37), 0.22), ('click', B(38), 0.22), ('pop', 22.32, 0.3)]
sfx = '\n'.join(f'      <audio id="sfx{i}" class="clip" src="assets/audio/{n}.mp3" data-start="{round(t,3)}" data-duration="0.48" data-volume="{v}" data-track-index="4"></audio>' for i, (n, t, v) in enumerate(SFX))
def host(cid, s, d, z):
    return f'      <div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{s}" data-duration="{d}" data-track-index="{1 if cid!="hud" else 2}" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
root = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>G. Studio · Reel</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #F1EDE5; }}
      #main {{ position: relative; width: 100%; height: 100%; overflow: hidden; }}
      #main > div {{ position: absolute; inset: 0; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{D}" data-width="1080" data-height="1920">
{host('open', 0, T_OPS, 1)}
{host('dark', T_OPS, D_DARK, 1)}
{host('drop', T_DROP, D_DROP, 1)}
{host('light', T_LIGHT, D_LIGHT, 1)}
{host('hud', 0, D, 10)}
      <audio id="vo" class="clip" src="assets/audio/vo.wav" data-start="0" data-duration="{D}" data-volume="1" data-track-index="5"></audio>
      <audio id="music" class="clip" src="assets/audio/music.wav" data-start="0" data-duration="{D}" data-volume="1" data-track-index="6"></audio>
{sfx}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      tl.to({{}}, {{ duration: {D} }}, 0);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
open(os.path.join(OUT, 'index.html'), 'w').write(root)
print('ok', T_DARK, T_DROP, T_LIGHT, len(targets), 'dots')
