#!/usr/bin/env python3
"""v3 patch: gen2.py -> gen3.py. Mer-Nel's as a board, portfolio typography + exhibit pictures for WRITTEN WORD,
float -> ordered board, labeled sample-model math section, new script."""
import re
s = open('gen2.py').read()

def rep(old, new, count=1):
    global s
    assert s.count(old) >= 1, 'missing: ' + old[:70]
    s = s.replace(old, new) if count == 0 else s.replace(old, new, count)

def cut(start_marker, end_marker, new):
    global s
    a = s.index(start_marker); b = s.index(end_marker, a)
    s = s[:a] + new + s[b:]

rep("'reel2')", "'reel3')")

# ---- fonts
rep('''@font-face{font-family:'Instrument Serif';src:url('assets/fonts/InstrumentSerif-400i.woff2') format('woff2');font-style:italic;font-weight:400;}
''', '''@font-face{font-family:'Instrument Serif';src:url('assets/fonts/InstrumentSerif-400i.woff2') format('woff2');font-style:italic;font-weight:400;}
@font-face{font-family:'Archivo';src:url('assets/fonts/Archivo.woff2') format('woff2');font-weight:300 600;}
@font-face{font-family:'Cormorant Garamond';src:url('assets/fonts/CormorantItalic.woff2') format('woff2');font-style:italic;font-weight:500;}
@font-face{font-family:'Cormorant Garamond';src:url('assets/fonts/CormorantSemi.woff2') format('woff2');font-style:normal;font-weight:600;}
@font-face{font-family:'IBM Plex Mono';src:url('assets/fonts/PlexMono400.woff2') format('woff2');font-weight:400;}
@font-face{font-family:'IBM Plex Mono';src:url('assets/fonts/PlexMono500.woff2') format('woff2');font-weight:500;}
@font-face{font-family:'Inter Tight';src:url('assets/fonts/InterTight-ext.woff2') format('woff2');font-weight:100 900;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}
@font-face{font-family:'JetBrains Mono';src:url('assets/fonts/JetBrainsMono-ext.woff2') format('woff2');font-weight:100 900;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}
''')

# ---- WRITE_CSS
cut('WRITE_CSS = """', 'def wl(text', '''WRITE_CSS = """
#dk{position:absolute;left:0;top:1920px;width:1080px;height:7000px;background:#050505;}
#dgrid{position:absolute;left:0;top:0;width:1080px;height:7000px;background-image:linear-gradient(rgba(251,247,241,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(251,247,241,.06) 1px,transparent 1px);background-size:180px 180px;}
#ring{position:absolute;left:190px;top:350px;width:700px;height:700px;border-radius:50%;border:3px solid rgba(219,46,41,.55);box-shadow:0 0 90px 26px rgba(219,46,41,.28),inset 0 0 90px 22px rgba(219,46,41,.22);opacity:0;}
.L{position:absolute;left:0;width:1080px;}
.eb{left:86px;font-size:28px;color:rgba(251,247,241,.7);line-height:1.5;}
.ww{left:82px;font-size:118px;color:#FBF7F1;line-height:1;}
.wl{overflow:hidden;padding-bottom:0.14em;margin-bottom:-0.14em;white-space:nowrap;}
.wl>span{display:inline-block;}
.idx{display:flex;flex-direction:column;gap:14px;align-items:flex-start;}
.cnt{display:flex;font-family:'IBM Plex Mono',monospace;font-weight:500;font-size:128px;line-height:1;color:rgba(251,247,241,.92);}
.dg{height:1em;overflow:hidden;}
.dg>div{display:flex;flex-direction:column;}
.dg>div>span{height:1em;display:block;}
.alab{font-family:'IBM Plex Mono',monospace;font-weight:500;font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:#DB2E29;line-height:1.5;}
.alab i{font-style:normal;color:rgba(251,247,241,.5);}
.hs{font-family:'Archivo',sans-serif;font-weight:500;font-size:40px;letter-spacing:-0.02em;color:rgba(251,247,241,.85);line-height:1.15;}
.fx{font-family:'Archivo',sans-serif;font-weight:380;letter-spacing:-0.04em;color:#F4F0E8;line-height:1.02;}
.ec{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;font-size:58px;color:rgba(251,247,241,.74);line-height:1.16;}
.fr{font-family:'IBM Plex Mono',monospace;font-weight:400;font-size:28px;letter-spacing:.12em;text-transform:uppercase;color:rgba(251,247,241,.34);white-space:nowrap;}
.exf{width:400px;}
.exf img{display:block;width:400px;box-shadow:0 26px 60px rgba(0,0,0,.6);}
.exc{margin-top:16px;border-top:1px solid rgba(251,247,241,.14);padding-top:12px;}
.exm{font-family:'IBM Plex Mono',monospace;font-weight:400;font-size:18px;letter-spacing:.07em;color:rgba(251,247,241,.5);text-transform:uppercase;line-height:1.5;}
.exr{font-family:'IBM Plex Mono',monospace;font-weight:500;font-size:18px;letter-spacing:.07em;color:#DB2E29;text-transform:uppercase;margin-top:8px;}
#bd{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;}
.cl{position:absolute;left:0;top:0;width:400px;transform-origin:0 0;}
.cl img{display:block;width:400px;box-shadow:0 20px 50px rgba(0,0,0,.55);}
.pl{position:absolute;opacity:0;}
.pln{font-family:'IBM Plex Mono',monospace;font-weight:500;font-size:84px;color:rgba(251,247,241,.92);line-height:1;}
.plt{font-family:'Archivo',sans-serif;font-weight:400;font-size:42px;letter-spacing:-0.03em;color:#F4F0E8;line-height:1.1;margin-top:16px;}
.plx{font-family:'IBM Plex Mono',monospace;font-weight:500;font-size:22px;letter-spacing:.1em;text-transform:uppercase;color:#DB2E29;margin-top:18px;}
.plr{position:absolute;left:82px;width:916px;height:1px;background:rgba(251,247,241,.16);opacity:0;}
#pfx{position:absolute;inset:0;pointer-events:none;}
.pd{position:absolute;width:16px;height:16px;border-radius:50%;background:#FBF7F1;opacity:0;}
.pd.v{background:#DB2E29;}
"""
''')

# ---- article blocks
cut('# article blocks\n', '# peripheral fragments', '''# article blocks (portfolio typography + exhibit frames)
ART = {
 '006': dict(side='R', ex='ex006', eh=540, cre='Larawan: J. Tewell · BY-NC 2.0',
             strips=[['0'], ['0'], ['0','1','2','3','4','5','6','7','8','9','0','1','2','3','4','5','6']], lab='Article 006<br><i>2 min read</i>',
             head=['The Myth of Taking the High Road'], hsz=40,
             focus=['Silence can look', 'like dignity', '— or like an', 'empty room', 'waiting to be', 'filled.'], fsz=88, echo=[]),
 '005': dict(side='L', ex='ex005', eh=540, cre='Larawan: J. Tewell · BY-NC 2.0',
             strips=[['0'], ['0'], ['6','7','8','9','0','1','2','3','4','5']], lab='Article 005<br><i>2 min read</i>',
             head=[], hsz=0, focus=['Ang Mahal ng Libre', 'sa Gobyerno'], fsz=92,
             echo=['Sa papel, libre ang serbisyo.', 'Sa totoong buhay, ikaw ang', 'nagbabayad ng oras mo.']),
 '001': dict(side='R', ex='ex001', eh=640, cre='Letter to E. Hoffman, 20 Oct 1932 · Cthulhuwho1 (Will Hart) · Openverse / Flickr · CC BY 2.0',
             strips=[['0'], ['0'], ['5','6','7','8','9','0','1']], lab='Article 001<br><i>1 min read</i>',
             head=['Mga Bagay na Naiiwan Kapag', 'Hindi Tayo Nakatingin'], hsz=40, focus=['Hindi biglaan,', 'hindi maingay.'], fsz=104,
             echo=["Gano'n yata talaga mawala", 'ang karamihan ng bagay.']),
}
START = {'006': 190, '005': 222, '001': 258}
for k, a in ART.items():
    b = BLKY[k]
    ix_left = 82 if a['side'] == 'R' else 600
    ex_left = 598 if a['side'] == 'R' else 82
    el(f'<div class="abs idx" id="ix{k}" style="left:{ix_left}px">' + counter(f'c{k}', a['strips']) + f'<div class="alab">{a["lab"]}</div></div>', b, 0.65, k, f'blk{k}')
    el(f'<div class="abs exf" id="ex{k}" style="left:{ex_left}px"><img src="assets/img/{a["ex"]}.png"><div class="exc"><div class="exm">{a["cre"]}</div><div class="exr">G. Studio Exhibit · Mount No. 01</div></div></div>', b, 0.85, k, f'blk{k}')
    y = b + a['eh']
    if a['head']:
        el(f'<div class="abs hs" id="hd{k}" style="left:82px">' + ''.join(wl(h) for h in a['head']) + '</div>', y, 1, k, f'blk{k}')
        y += int(a['hsz'] * 1.15 * len(a['head'])) + 40
    el(f'<div class="abs fx" id="fc{k}" style="left:82px;font-size:{a["fsz"]}px">' + ''.join(wl(f) for f in a['focus']) + '</div>', y, 1, k, f'blk{k}')
    y += int(a['fsz'] * 1.02 * len(a['focus'])) + 48
    if a['echo']:
        el(f'<div class="abs ec" id="ec{k}" style="left:82px">' + ''.join(wl(e) for e in a['echo']) + '</div>', y, 1, k, f'blk{k}')
    f0 = START[k]
    n = len(a['strips'][2])
    J.append(f"tl.fromTo('#c{k} .dg:last-child>div',{{yPercent:0}},{{yPercent:{-100*(n-1)/n:.4f},duration:{F(10)},ease:'power3.out'}},{F(f0)});")
    J.append(f"tl.fromTo('#ix{k}',{{opacity:0}},{{opacity:1,duration:{F(3)}}},{F(f0)});")
    J.append(f"tl.fromTo('#ex{k}',{{opacity:0,y:50}},{{opacity:1,y:0,duration:{F(9)},ease:'expo.out'}},{F(f0 + 2)});")
    fr = f0 + 4
    groups = ([f'#hd{k}'] if a['head'] else []) + [f'#fc{k}'] + ([f'#ec{k}'] if a['echo'] else [])
    for gsel in groups:
        J.append(f"document.querySelectorAll('{gsel} .wl').forEach((ln,li)=>{{ tl.fromTo(ln.children,{{yPercent:110}},{{yPercent:0,duration:{F(6)},ease:'expo.out',stagger:{F(1)}}},{F(fr)}+li*{F(2)}); }});")
        fr += 2 + 2 * (len(a['head']) if gsel.startswith('#hd') else len(a['focus']) if gsel.startswith('#fc') else len(a['echo']))
''')

# ---- floating exhibits -> ordered board (screen coords, outside camera)
rep("WRITE_HTML = '<div id=\"dk\">' + ''.join(W) + '</div>'", '''# floating exhibit clones + ordered board (screen coordinates; not part of the camera layers)
PLATES = [  # id, img, pic_x, row_y, text_x, title, label, clone start (x, y, scale, rot)
 ('006', 'ex006', 82, 290, 450, 'The Myth of Taking the High Road', 'Article 006 · 2 min read', (230, 1560, 0.36, -9)),
 ('005', 'ex005', 658, 750, 82, 'Ang Mahal ng Libre sa Gobyerno', 'Article 005 · 2 min read', (700, 1565, 0.36, 7)),
 ('001', 'ex001', 82, 1210, 450, 'Mga Bagay na Naiiwan Kapag Hindi Tayo Nakatingin', 'Article 001 · 1 min read', (300, 700, 0.38, -6)),
]
bd = []
for i, (pid, img, px, py, tx, ttl, lab, (cx, cy, cs, cr)) in enumerate(PLATES):
    bd.append(f'<div class="cl" id="cl{i}"><img src="assets/img/{img}.png"></div>')
    bd.append(f'<div class="pl" id="pl{i}" style="left:{tx}px;top:{py}px;width:548px"><div class="pln">{pid}</div><div class="plt">{ttl}</div><div class="plx">{lab}</div></div>')
    J.append(f"tl.fromTo('#cl{i}',{{x:{cx},y:{cy},scale:{cs},rotation:{cr},opacity:0}},{{opacity:0.7,duration:{F(6)},ease:'none'}},{F(262 + i * 2)});")
    J.append(f"tl.to('#cl{i}',{{y:{cy - (30 if i < 2 else 50)},rotation:{cr + (6 if i % 2 == 0 else -6)},duration:{F(34 - i * 2)},ease:'none'}},{F(262 + i * 2)});")
    J.append(f"tl.to('#cl{i}',{{x:{px},y:{py},scale:0.85,rotation:0,opacity:1,duration:{F(7)},ease:'expo.out'}},{F(296)});")
    J.append(f"tl.fromTo('#pl{i}',{{opacity:0,y:30}},{{opacity:1,y:0,duration:{F(7)},ease:'expo.out'}},{F(301 + i)});")
for ri, ry_ in enumerate([730, 1190]):
    bd.append(f'<div class="plr" id="plr{ri}" style="top:{ry_}px"></div>')
    J.append(f"tl.fromTo('#plr{ri}',{{opacity:0,scaleX:0}},{{opacity:1,scaleX:1,duration:{F(8)},ease:'power3.out',transformOrigin:'0 0'}},{F(302 + ri)});")
J.append(f"tl.to('.cl,.pl,.plr',{{opacity:0,duration:{F(2)},ease:'none'}},{F(314)});")
W.append('<div id="bd">' + ''.join(bd) + '</div>')
WRITE_HTML = '<div id="dk">' + ''.join(W) + '</div>\'''')

rep("duration:{F(40 - i % 4)},ease:'none'}},{F(261 + i % 4)});", "duration:{F(30 - i % 4)},ease:'none'}},{F(261 + i % 4)});")
# ---- particles: start from the ordered board, shifted timing
rep("samp001.json", "samp_board.json")
rep('''pj = [f"tl.to('#fc001,#ec001,#hd001,#ix001,.fr',{{opacity:0,duration:{F(2)},ease:'none'}},{F(303)});"]''',
    '''pj = [f"tl.to('#fc001,#ec001,#hd001,#ix001,#ex001,.fr',{{opacity:0,duration:{F(3)},ease:'none'}},{F(296)});"]''')
rep("{F(303)});\")\n    pj.append(f\"tl.to('#pd{i}',{{x:{dx},y:{dy},duration:{F(10)},ease:'power2.out'}},{F(303)});\")",
    "{F(314)});\")\n    pj.append(f\"tl.to('#pd{i}',{{x:{dx},y:{dy},duration:{F(6)},ease:'power2.out'}},{F(314)});\")")
rep("duration:{F(15)},ease:'power3.inOut'}},{F(313 + (i % 5) * 0.4)});", "duration:{F(12)},ease:'power3.inOut'}},{F(319 + (i % 5) * 0.4)});")
rep("duration:{F(8)},ease:'power2.in'}},{F(342 + (i * 7 % 10) * 0.2)});", "duration:{F(5)},ease:'power2.in'}},{F(343 + (i * 7 % 6) * 0.5)});")
rep("duration:{F(6)},ease:'none'}},{F(307 + i % 6)});", "duration:{F(5)},ease:'none'}},{F(318 + i % 6)});")
rep("random.randint(100, 980), random.randint(700, 1300)", "random.randint(100, 980), random.randint(300, 1600)")

# ---- dark scene -> the math (labeled sample model)
DARK = r'''# ---------------------------------------------------------------- DARK -> THE MATH (labeled sample model)
random.seed(7)
dark_css = """
#bg{background:#050505;}
#grid{background-image:linear-gradient(rgba(251,247,241,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(251,247,241,.06) 1px,transparent 1px);background-size:180px 180px;background-position:0 0;}
.sm{font-size:26px;color:#DB2E29;white-space:nowrap;}
#mh{left:112px;top:340px;font-size:148px;line-height:1;color:#FBF7F1;}
.col{position:absolute;opacity:0;}
.il{font-size:26px;color:rgba(251,247,241,.6);white-space:nowrap;}
.iv{font-family:'Inter Tight',sans-serif;font-weight:800;font-size:140px;letter-spacing:-0.045em;color:#FBF7F1;line-height:1.05;}
#eql{left:120px;top:930px;font-size:24px;color:rgba(251,247,241,.6);white-space:nowrap;}
#eqa{left:120px;top:975px;font-family:'Inter Tight',sans-serif;font-weight:800;font-size:64px;letter-spacing:-0.03em;color:#FBF7F1;white-space:nowrap;}
#eqa b{color:#DB2E29;font-weight:800;}
#ch{position:absolute;inset:0;opacity:0;}
#base{position:absolute;left:120px;top:1480px;width:840px;height:3px;background:rgba(251,247,241,.5);}
.bar{position:absolute;bottom:440px;width:260px;height:0;}
#b1{left:200px;background:rgba(251,247,241,.9);}
#b2{left:560px;background:#DB2E29;}
.bar span{position:absolute;left:0;top:-78px;font-family:'Inter Tight',sans-serif;font-weight:800;font-size:56px;letter-spacing:-0.03em;color:#FBF7F1;white-space:nowrap;}
.bl{position:absolute;top:1505px;font-size:24px;color:rgba(251,247,241,.7);white-space:nowrap;opacity:0;}
#bs2{position:absolute;left:560px;top:1548px;font-size:22px;color:rgba(251,247,241,.5);white-space:nowrap;opacity:0;}
#chip{left:540px;top:690px;font-size:28px;color:#FBF7F1;background:#DB2E29;border-radius:999px;padding:14px 30px;white-space:nowrap;}
#big{left:112px;top:730px;font-family:'Inter Tight',sans-serif;font-weight:800;font-size:160px;letter-spacing:-0.045em;color:#DB2E29;white-space:nowrap;line-height:1;}
#bigl{left:120px;top:930px;font-size:34px;color:#FBF7F1;white-space:nowrap;}
#bigf{left:120px;top:1000px;font-size:28px;color:rgba(251,247,241,.65);white-space:nowrap;}
.ft{left:120px;font-size:70px;color:#FBF7F1;white-space:nowrap;}
"""
dark_html = """
<div id="bg" class="full"></div>
<div id="grid" class="full"></div>
<div class="abs mono sm" id="tg1" style="left:120px;top:236px"></div>
<div class="abs mono sm" id="tg2" style="left:120px;top:276px"></div>
<div id="mh" class="abs g"><div class="ln"><span>Do the</span></div><div class="ln"><span>math<b class="red">.</b></span></div></div>
<div id="in1" class="col" style="left:120px;top:720px"><div class="il mono">Orders / day</div><div class="iv" id="iv1">0</div></div>
<div id="in2" class="col" style="left:560px;top:720px"><div class="il mono">Avg. order</div><div class="iv" id="iv2">&#8369;0</div></div>
<div id="eql" class="col mono">Today &middot; PM + manual replies</div>
<div id="eqa" class="col">20 &times; &#8369;780 = <b id="eqt">&#8369;0</b></div>
<div id="ch">
  <div id="base"></div>
  <div id="b1" class="bar"><span id="bv1">&#8369;0</span></div>
  <div id="b2" class="bar"><span id="bv2">&#8369;0</span></div>
  <div class="bl mono" id="bl1" style="left:200px">Today</div>
  <div class="bl mono" id="bl2" style="left:560px">With online checkout</div>
  <div class="mono" id="bs2">26 orders &middot; +6 assumed</div>
</div>
<div id="chip" class="col mono">+&#8369;4,680 / day &middot; +30%</div>
<div id="big" class="col">+&#8369;0</div>
<div id="bigl" class="col mono">per month &middot; 30 days</div>
<div id="bigf" class="col mono">&#8369;4,680 / day &times; 30 days = &#8369;140,400</div>
<div id="ft1" class="col ft it" style="top:1380px">Sample numbers.</div>
<div id="ft2" class="col ft it" style="top:1465px">Your math will differ.</div>
"""
dark_js = """
const fmt = n => Math.round(n).toLocaleString('en-US');
function CNT(sel, to, g, d, pre){ const o={v:0}; const e=document.querySelector(sel);
  tl.fromTo(o,{v:0},{v:to,duration:d,ease:'power2.out',onUpdate:()=>{ e.textContent=(pre||'')+fmt(o.v); }},G(g)); }
SCR('#tg1','Sample model · Illustrative',@A1@,0.5); SCR('#tg2','Not a client result',@A2@,0.4);
tl.fromTo('#mh .ln>span',{yPercent:110},{yPercent:0,duration:0.5,ease:'power4.out',stagger:0.12},G(@A3@));
// inputs
IN('#in1',12.72,{y:40}); IN('#in2',12.85,{y:40});
CNT('#iv1',20,12.78,0.55,''); CNT('#iv2',780,12.9,0.6,'\u20b1');
// equation A
IN('#eql',13.35,{y:20}); IN('#eqa',13.4,{y:30}); CNT('#eqt',15600,13.45,0.6,'\u20b1');
// stage 2: bars
tl.to('#in1,#in2,#eql,#eqa',{opacity:0,y:-50,duration:0.25,ease:'power2.in'},G(13.92));
tl.fromTo('#ch',{opacity:0},{opacity:1,duration:0.1},G(13.95));
tl.fromTo('#b1',{height:0},{height:461.5,duration:0.5,ease:'power3.out'},G(14.0));
tl.fromTo('#b2',{height:0},{height:600,duration:0.6,ease:'power3.out'},G(14.45));
CNT('#bv1',15600,14.0,0.5,'\u20b1'); CNT('#bv2',20280,14.45,0.6,'\u20b1');
IN('#bl1',14.05,{y:10}); IN('#bl2',14.5,{y:10}); IN('#bs2',14.9,{y:10});
IN('#chip',15.0,{y:20});
// stage 3: monthly total
tl.to('#ch,#chip',{opacity:0,y:30,duration:0.22,ease:'power2.in'},G(15.42));
IN('#big',15.55,{y:40}); CNT('#big',140400,15.6,0.9,'+\u20b1');
IN('#bigl',16.3,{y:20}); IN('#bigf',16.6,{y:20});
IN('#ft1',17.25,{y:30}); IN('#ft2',17.45,{y:30});
tl.to('#tg1,#tg2,#mh,#big,#bigl,#bigf,#ft1,#ft2',{opacity:0,duration:0.12,ease:'none'},G(17.93));
"""
dark_js = dark_js.replace('@A1@', '11.70').replace('@A2@', '11.85').replace('@A3@', '11.72')
D_DARK = round(T_DROP - T_OPS, 3)
scene('dark', T_OPS, D_DARK, dark_css, dark_html, dark_js)

'''
cut('# ---------------------------------------------------------------- DARK', '# ---------------------------------------------------------------- DROP', DARK)

# ---- Mer-Nel's board replaces the website screenshot
s = s.replace("'mn_redbox'", "'mn_board'")

# ---- sfx
cut('SFX = [', 'sfx = ', '''SFX = [('whoosh2', B(5) - 0.15, 0.26), ('whoosh1', B(8) - 0.15, 0.24), ('click', 4.66, 0.3),
       ('whoosh2', T_DARK - 0.12, 0.3), ('click', 6.33, 0.25), ('click', 7.4, 0.25), ('click', 8.6, 0.25),
       ('whoosh1', 9.8, 0.26), ('pop', 9.9, 0.3), ('click', 10.95, 0.25), ('whoosh2', 11.45, 0.24),
       ('click', 11.7, 0.25), ('pop', 12.85, 0.3), ('pop', 13.45, 0.3), ('whoosh1', 13.92, 0.22), ('pop', 14.0, 0.28),
       ('pop', 14.45, 0.3), ('pop', 15.0, 0.3), ('whoosh2', 15.42, 0.22), ('pop', 15.7, 0.34), ('click', 17.4, 0.25),
       ('whoosh2', 18.8, 0.26),
       ('click', B(35), 0.22), ('click', B(36), 0.22), ('click', B(37), 0.22), ('click', B(38), 0.22), ('pop', 22.32, 0.3)]
''')
open('gen3.py', 'w').write(s)
print('patched3')
