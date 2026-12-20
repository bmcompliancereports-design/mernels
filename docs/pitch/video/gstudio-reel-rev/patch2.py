#!/usr/bin/env python3
"""Revision patch: edits gen2.py in place (the original gen.py / reel stays intact)."""
p = '/tmp/claude-0/s/687850096913/scratchpad/greel/gen2.py'
s = open(p).read()

def R(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:80], c)
    s = s.replace(a, b)

# ---------- timing constants: writing passage 170-350 (30p frames)
R("T_DARK = B(12)        # 6.966 hard flip",
  "T_DARK = B(12)        # 6.966 (former hard flip; kept for audio cues)\nT_WRITE = round(170/30, 4)   # 5.6667\nT_OPS = round(350/30, 4)     # 11.6667 rejoin operational sequence")

# ---------- KP Quest textures (intro fan + conveyor): real barangay hall, not the setup form
R("('kpquest_0', 'KP-Quest')", "('kp_hall', 'KP-Quest')")
R("'kpquest_0', 'solara_0'", "'kp_hall', 'solara_0'")

# ---------- open scene: paper + dark section share one vertical parent
R("#bg{background:#F1EDE5;}\n#hl{", """#page{position:absolute;left:0;top:0;width:1080px;height:1920px;}
#paper{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;}
#bg{background:#F1EDE5;}
#hl{""")
R('''open_html = f"""
<div id="bg" class="full"></div>''', '''open_html = f"""
<div id="page"><div id="paper">
<div id="bg" class="full"></div>''')
R('''  <div id="stat-s" class="mono">Source: DataReportal, Digital 2026</div>
</div>
"""''', '''  <div id="stat-s" class="mono">Source: DataReportal, Digital 2026</div>
</div>
</div>
{WRITE_HTML}
</div>
{PFX_HTML}
"""''')
R("scene('open', 0, T_DARK, open_css, open_html, open_js)",
  "scene('open', 0, T_OPS, open_css + WRITE_CSS, open_html, open_js + WRITE_JS)")

# ---------- writing passage generator (inserted before the open scene html)
R("cards = ''.join(f'<div class=\"card\"", r'''import json as _json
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

cards = ''.join(f'<div class="card"''')

# the original stack exit to the hard cut is replaced by the paper travelling up with the dark field; conveyor unchanged

# ---------- DARK: remove former cake/pricing/checkout passage, rejoin at 11.667
for a in ['<div id="k1" class="abs mono">From story</div>\n', '<div id="h1" class="abs it">to live system.</div>\n',
          '<div id="h2" class="abs it">Checkout, built in.</div>\n',
          '<div id="pm" class="abs g">No more<br><span style="position:relative;display:inline-block">“PM for price.”<i id="pm-strike"></i></span></div>\n',
          '<div id="chips" class="abs"><div class="chip" id="ch1">GCash</div><div class="chip" id="ch2">Maya</div><div class="chip gold" id="ch3">Card</div></div>\n']:
    R(a, '')
R('''<div id="w1" class="win"><div class="bar"><i></i><i></i><i></i></div><div class="scr">
  <video id="v-order" class="clip" src="assets/clips/S4-S5-order-pay.mp4" data-start="0" data-duration="{round(9.2-T_DARK,3)}" data-media-start="4.2" muted playsinline></video>
  <video id="v-pay" class="clip" src="assets/clips/S4-S5-order-pay.mp4" data-start="{round(9.2-T_DARK,3)}" data-duration="2.3" data-media-start="9.7" muted playsinline></video>
</div></div>
''', '')
R('data-start="{round(11.5-T_DARK,3)}" data-duration="2.6" data-media-start="4.0"', 'data-start="0" data-duration="{round(14.1-T_OPS,3)}" data-media-start="4.0"')
R('''// S4: story to live system + no more PM for price
tl.fromTo('#k1,#h1',{{opacity:0,y:50}},{{opacity:1,y:0,duration:0.4,ease:'power4.out',stagger:0.06}},G({T_DARK}+0.02));
tl.fromTo('#w1',{{y:260,opacity:0}},{{y:0,opacity:1,duration:0.5,ease:'power4.out'}},G({T_DARK}+0.05));
IN('#pm',7.30,{{y:40}});
tl.to('#pm-strike',{{width:'104%',duration:0.28,ease:'power3.inOut'}},G(8.48));
// S5: checkout
OUT('#pm',9.15); tl.to('#k1,#h1',{{opacity:0,duration:0.12}},G(9.15));
IN('#h2',9.22,{{y:40}});
tl.set('#chips',{{opacity:1}},0);
STAMP('#ch1',9.67); STAMP('#ch2',10.39); STAMP('#ch3',11.08);
// S6: one screen
tl.to('#w1,#h2,#chips',{{opacity:0,duration:0.14}},G(11.46));
tl.fromTo('#w2',{{y:300,opacity:0}},{{y:0,opacity:1,duration:0.45,ease:'power4.out'}},G(11.5));''',
'''// rejoin: operational screen rises from the released dots
tl.fromTo('#w2',{{y:300,opacity:0}},{{y:0,opacity:1,duration:0.45,ease:'power4.out'}},G({T_OPS}));''')
R("G(11.62));", "G({T_OPS}));")
# overview 14.10-15.80: two real 16:9 screens, stacked, equal scale
R('''<div id="dc" class="dual"><div class="mono">Commercial + direct booking</div><div class="th"><img src="assets/img/mernels_cat.jpg"><img src="assets/img/solara_1.jpg"><img src="assets/img/laundry_0.jpg"></div></div>
<div id="dv" class="dual"><div class="mono">Civic + LGU transparency</div><div class="th"><img src="assets/img/digicitcha_0.jpg"><img src="assets/img/kpquest_0.jpg"><img src="assets/img/port_gov.jpg"></div></div>''',
'''<div id="dc" class="s16"><img src="assets/img/mn_redbox.jpg"></div>
<div id="dv" class="s16"><img id="dv-hall" src="assets/img/kp_hall.jpg"><img id="dv-lupon" src="assets/img/kp_lupon.jpg"></div>''')
R('''.dual{position:absolute;left:60px;width:960px;height:420px;border:2px solid rgba(251,247,241,.18);border-radius:22px;padding:30px;background:rgba(251,247,241,.03);}
.dual .mono{font-size:30px;color:#C9B48C;}
.dual .th{display:flex;gap:18px;margin-top:26px;}
.dual .th img{width:288px;height:300px;object-fit:cover;object-position:top left;border-radius:12px;}
#dc{top:560px;} #dv{top:1010px;}''',
'''.s16{position:absolute;left:147px;width:786px;height:442px;border-radius:14px;overflow:hidden;box-shadow:0 26px 60px rgba(0,0,0,.5);background:#111;}
.s16 img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}
#dc{top:530px;} #dv{top:998px;}''')
R("IN('#one',14.88,{{y:30}});", "IN('#one',14.88,{{y:30}});\ntl.set('#dv-lupon',{{opacity:0}},0); tl.set('#dv-lupon',{{opacity:1}},G(448/30));")
R("scene('dark', T_DARK, D_DARK, dark_css, dark_html, dark_js)", "scene('dark', T_OPS, D_DARK, dark_css, dark_html, dark_js)")
R("D_DARK = round(T_DROP - T_DARK, 3)", "D_DARK = round(T_DROP - T_OPS, 3)")
R("{host('dark', T_DARK, D_DARK, 1)}", "{host('dark', T_OPS, D_DARK, 1)}")
R("{host('open', 0, T_DARK, 1)}", "{host('open', 0, T_OPS, 1)}")

# ---------- DROP 18.967-19.767: flat coloured strip -> real wide product planes, same track
R(".pc{width:440px;", ".pc_old{width:440px;")
R("#row{left:0;top:620px;height:680px;display:flex;gap:26px;padding-left:90px;}",
  "#row{left:0;top:0;width:1080px;height:1920px;perspective:1600px;}\n.pi{position:absolute;top:753px;width:736px;height:414px;transform-style:preserve-3d;}\n.pin{width:100%;height:100%;border-radius:16px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.55);background:#111;}\n.pin img{width:100%;height:100%;object-fit:cover;display:block;}")
R('''pcs = ''.join(f'<div class="pc" style="background:{bg};color:{fg}"><div class="mono">{k}</div><div class="g t">{t}</div><div class="m">{m}</div></div>' for bg, fg, k, t, m in CARDS)''',
  '''STRIP = ['mn_redbox', 'bc_supplied', 'pulo_dining']
pcs = ''.join(f'<div class="pi" style="left:{172 + i * 776}px"><div class="pin"><img src="assets/img/{f}.jpg"></div></div>' for i, f in enumerate(STRIP))''')
R("tl.to('#dots',{{opacity:0,duration:0.08}},0.86);", "tl.to('#dots',{{opacity:0,duration:0.08}},0.83);")
R("tl.fromTo('.pc',{{scaleY:0.05,opacity:0}},{{scaleY:1,opacity:1,duration:0.26,ease:'power4.out',stagger:0.03}},0.84);",
  """const PI=[...document.querySelectorAll('.pi')]; const rw={{x:0}};
function piR(){{ PI.forEach((e,i)=>{{ const cx=172+368+i*776+rw.x, d=(cx-540)/776, cd=Math.max(-1.4,Math.min(1.4,d));
  e.style.transform='translate3d('+rw.x.toFixed(1)+'px,0,'+(-Math.abs(cd)*170).toFixed(1)+'px) rotateY('+(-cd*34).toFixed(2)+'deg)'; }}); }}
piR();
tl.fromTo('.pin',{{scaleY:0.05,opacity:0}},{{scaleY:1,opacity:1,duration:0.2,ease:'power4.out',stagger:0.03}},{round(569/30 - 18.06, 3)});""")
R("tl.fromTo('#row',{{x:0,scale:1}},{{x:-2350,scale:1.06,duration:{round(D_DROP-0.94,3)},ease:'power2.in'}},0.94);",
  "tl.fromTo(rw,{{x:0}},{{x:-2350,duration:{round(D_DROP-0.94,3)},ease:'power2.in',onUpdate:piR}},0.94);\ntl.fromTo('#row',{{scale:1}},{{scale:1.06,duration:{round(D_DROP-0.94,3)},ease:'power2.in'}},0.94);")

# ---------- LIGHT 19.767-22.4: wide product evidence bound to the active service word
R('''<div id="card" class="abs"><img id="bons" src="assets/img/bons.png">
  <div id="focus"><i style="left:0;top:0;border-width:3px 0 0 3px"></i><i style="right:0;top:0;border-width:3px 3px 0 0"></i><i style="left:0;bottom:0;border-width:0 0 3px 3px"></i><i style="right:0;bottom:0;border-width:0 3px 3px 0"></i></div>
</div>
<div id="cap" class="abs mono"><span id="cap1"></span> <b id="cap-sep"></b> <span id="cap2"></span></div>''',
'''<div id="card" class="abs">{AP}</div>
<div id="cap" class="abs mono">{CP}</div>''')
R("#card{left:150px;top:600px;width:780px;height:1000px;border-radius:26px;overflow:hidden;background:radial-gradient(120% 90% at 50% 30%,#C9C6C2 0%,#9C9995 60%,#7E7B77 100%);}",
  "#card{left:60px;top:700px;width:960px;height:540px;border-radius:18px;overflow:hidden;background:#111;box-shadow:0 30px 70px rgba(10,10,12,.22);}\n#card img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}")
R("#cap{left:150px;top:1640px;font-size:30px;color:#0A0A0C;}", "#cap{left:60px;top:1268px;font-size:28px;color:#0A0A0C;}")
R("SLOT = ['Websites', 'Web apps', 'Booking', 'Civic tech', 'Systems']",
  "SLOT = ['Websites', 'Web apps', 'Booking', 'Civic tech', 'Systems']\nAPI = [('mn_redbox', \"Mer-Nel's Cake House\"), ('bc_supplied', 'BatchCraft'), ('solara_estate', 'Villa Solara'), ('kp_hall', 'KP Quest'), ('gabay_charter', 'Project GABAY')]\nAP = ''.join(f'<img id=\"ap{i}\" src=\"assets/img/{f}.jpg\">' for i, (f, _) in enumerate(API))\nCP = ''.join(f'<span id=\"cp{i}\" style=\"position:absolute;left:0;top:0;white-space:nowrap\"></span>' for i in range(5))")
R('''tl.fromTo('#card',{{clipPath:'inset(100% 0 0 0 round 26px)'}},{{clipPath:'inset(0% 0 0 0 round 26px)',duration:0.55,ease:'power4.out'}},G(19.98));
tl.fromTo('#bons',{{scale:1.06,y:30}},{{scale:1,y:0,duration:2.4,ease:'power2.out'}},G(19.98));
tl.fromTo('#focus',{{opacity:0,scale:1.4}},{{opacity:1,scale:1,duration:0.3,ease:'power3.out'}},G(20.5));
tl.to('#focus',{{opacity:0,duration:0.25}},G(21.6));
SCR('#cap1','Bons',20.16,0.3); SCR('#cap-sep','—',20.3,0.1); SCR('#cap2','Founder, G. Studio',20.4,0.55);''',
'''tl.fromTo('#card',{{clipPath:'inset(100% 0 0 0 round 18px)'}},{{clipPath:'inset(0% 0 0 0 round 18px)',duration:0.55,ease:'power4.out'}},G(19.98));
tl.fromTo('#card img',{{scale:1.06}},{{scale:1,duration:2.4,ease:'power2.out'}},G(19.98));
const APN={[n for _, n in API]!r};
const SW=[0,{B(35)},{B(36)},{B(37)},{B(38)}];
SW.forEach((g,i)=>{{ for(let j=0;j<5;j++) tl.set(['#ap'+j,'#cp'+j],{{opacity:j===i?1:0}}, i===0?0:G(g)); }});
SCR('#cp0',APN[0],20.16,0.4);
[1,2,3,4].forEach(i=>{{ SCR('#cp'+i,APN[i],SW[i],0.24); }});''')

# ---------- HUD: top / bottom groups switch exactly as the moving edge passes them
R('''<div id="hud" class="full">
<i class="br" style="left:54px;top:54px;border-width:2px 0 0 2px"></i>
<i class="br" style="right:54px;top:54px;border-width:2px 2px 0 0"></i>
<i class="br" style="left:54px;bottom:54px;border-width:0 0 2px 2px"></i>
<i class="br" style="right:54px;bottom:54px;border-width:0 2px 2px 0"></i>
<div id="brand" class="abs mono">______ G. Studio</div>
<div id="cd" class="abs mono">0:26</div>
</div>''', '''<div id="hud" class="full">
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
</div>''')
R('''tl.set('#hud',{{color:'#FBF7F1'}},{T_DARK});''',
  '''tl.set('#hud-bot',{{color:'#FBF7F1'}},{round(171/30,4)});
tl.set('#hud-top',{{textShadow:'0 0 6px rgba(251,247,241,.95),0 0 2px rgba(251,247,241,.95)'}},{round(170/30,4)});
tl.set('#hud-top',{{color:'#FBF7F1'}},{round(191/30,4)});
tl.set('#hud-top',{{textShadow:'none'}},{round(191/30,4)});''')
R('''tl.set('#hud',{{color:'#0A0A0C'}},{T_LIGHT});''',
  '''tl.set('#hud-top,#hud-bot',{{color:'#0A0A0C'}},{T_LIGHT});''')
R("#hud{color:#0A0A0C;}", "#hud-top,#hud-bot{color:#0A0A0C;}")
open(p, 'w').write(s)
print('patched')
