# The Swedish pages for companies (start, tjänster, om, kontakt, integritet, 404). Look: _build/foretag.css.
# The games, shop, guides, press and portal pages are made by gen2.py with style.css.
import math, os, random, shutil
HERE=os.path.dirname(os.path.abspath(__file__))
MAIL='jesper@fabrune.se'
SITE='https://fabrune.se/'
FORM='https://fabrune-enquiry.fabrune.workers.dev/'
NAV=[('services.html','Tjänster'),('hantverkare/','För hantverkare'),('about.html','Om'),('contact.html','Kontakt')]

def street():
    """The picture on the start page: three small businesses. Light comes from the left.
    sasong.js sets data-season on <html>; foretag.css holds the colours and shows the groups that belong to the season."""
    o=[]; a=o.append
    a('<svg class="street" viewBox="0 0 1440 440" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Tre små företag på samma gata: en takfirma, ett kafé och en redovisningsbyrå">')
    a('<defs><linearGradient id="h1" x2="0" y2="1"><stop class="c-far1"/><stop class="c-far2" offset="1"/></linearGradient><linearGradient id="sn" x2="0" y2="1"><stop class="c-gr1"/><stop class="c-gr2" offset=".7"/></linearGradient><linearGradient id="gl" x2="0" y2="1"><stop class="c-win1"/><stop class="c-win2" offset="1"/></linearGradient></defs>')
    a('<circle class="sun" cx="1000" cy="70" r="44" fill="#ffe28a"/>')
    a('<path fill="url(#h1)" d="M0 215C160 120 260 150 380 190S640 60 800 120s230 90 360 50 190-40 280 0v270H0z"/>')
    a('<path class="c-mid" d="M0 285c200-70 330-40 520-25s300-60 480-40 280 20 440-10v230H0z"/>')
    R=random.Random(7)
    for x in [20,62,108,150,196,228,690,1080,1120,1164,1206,1250,1290,1336,1380,1424]:  # spruces
        h=R.randint(110,185); w=h*.36; b=352
        a(f'<path class="c-spruce" d="M{x} {b-h}l{w*.3:.0f} {h*.36:.0f}h-{w*.1:.0f}l{w*.22:.0f} {h*.3:.0f}h-{w*.1:.0f}l{w*.2:.0f} {h*.34:.0f}h-{w*1.04:.0f}l{w*.2:.0f}-{h*.34:.0f}h-{w*.1:.0f}l{w*.22:.0f}-{h*.3:.0f}h-{w*.1:.0f}z"/>')
        a(f'<path class="snow" fill="#dcebf4" d="M{x} {b-h}l{w*.3:.0f} {h*.36:.0f}q-{w*.25:.0f}-{h*.07:.0f}-{w*.34:.0f} 0t-{w*.26:.0f} 0z"/>')
    for x,y,k in [(132,205,1),(352,190,1),(628,172,1.1),(846,176,1.05),(1092,186,1),(1392,200,1.05)]:  # birches, not in winter
        q=lambda n: f'{n*k:.0f}'
        a(f'<g class="birch"><path stroke="#f4f1ea" stroke-width="9" d="M{x} 372V{y+40}"/><path stroke="#4a4a48" stroke-width="3" d="M{x-4} 340h5M{x} 318h5M{x-4} 292h6M{x} 268h4"/><path class="c-leaf" d="M{x} {y-56*k:.0f}c{q(34)} 0 {q(42)} {q(38)} {q(40)} {q(66)}s-{q(8)} {q(66)}-{q(40)} {q(66)}-{q(42)}-{q(40)}-{q(40)}-{q(66)} {q(6)}-{q(66)} {q(40)}-{q(66)}z"/><path class="c-leaf2" d="M{x+4} {y-54*k:.0f}c{q(30)} 2 {q(38)} {q(38)} {q(36)} {q(64)}s-{q(8)} {q(64)}-{q(38)} {q(66)}c{q(22)}-{q(36)} {q(24)}-{q(90)} {q(2)}-{q(130)}z"/></g>')
    def win(x,y,w,h,bars=True):
        a(f'<path fill="#fff" d="M{x-5} {y-5}h{w+10}v{h+10}h-{w+10}z"/><path fill="url(#gl)" d="M{x} {y}h{w}v{h}h-{w}z"/>')
        if bars: a(f'<path stroke="#fff" stroke-width="4" d="M{x+w/2} {y}v{h}M{x} {y+h*.42:.0f}h{w}"/>')
        a(f'<path class="snow" fill="#fff" d="M{x-7} {y+h+3}q{w/2+7}-9 {w+14} 0v4h-{w+14}z"/>')
    def door(x,y,w,h,c):
        a(f'<path fill="#fff" d="M{x-5} {y-5}h{w+10}v{h+5}h-{w+10}z"/><path fill="{c}" d="M{x} {y}h{w}v{h}h-{w}z"/><path fill="url(#gl)" d="M{x+8} {y+9}h{w-16}v{h*.36:.0f}h-{w-16}z"/><circle cx="{x+w-8}" cy="{y+h*.6:.0f}" r="3" fill="#ffc94d"/>')
    def sign(x,y,w,t,c='#14263a'):
        a(f'<path fill="{c}" d="M{x} {y}h{w}v27h-{w}z"/><text x="{x+w/2}" y="{y+19}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">{t}</text>')
    def gable(x,w,y,peak,c,shade):  # house seen from the gable
        m=x+w/2
        a(f'<path fill="{c}" d="M{x} 372V{y}L{m} {peak}L{x+w} {y}V372z"/><path fill="{shade}" d="M{m} {peak}L{x+w} {y}V372H{x+w-26}V{y+8}z"/>')
        a(f'<path stroke="#fff" stroke-width="8" d="M{x+4} 372V{y}M{x+w-4} 372V{y}"/>')
        a(f'<path fill="#25384b" d="M{x-22} {y+14}L{m} {peak-14}L{x+w+22} {y+14}l-5 9L{m} {peak+5}L{x-17} {y+23}z"/>')
        a(f'<path class="snow" fill="#f6fbff" d="M{x-25} {y+12}Q{x-24} {y} {x-12} {y-7}L{m-8} {peak-31}q8-7 16 0L{x+w+12} {y-7}q12 7 13 19L{m} {peak-13}z"/>')
    def chimney(x,y,c='#7c3a2e'):
        a(f'<path fill="{c}" d="M{x} {y}h26v60h-26z"/><path fill="#5c281f" d="M{x+18} {y}h8v60h-8z"/><path class="snow" fill="#fff" d="M{x-3} {y+2}q1-9 9-9h14q8 0 9 9z"/><path class="smoke" fill="none" stroke="#dbe8f1" stroke-opacity=".6" stroke-width="11" stroke-linecap="round" d="M{x+13} {y-20}c-14-20 16-26 4-48s14-28 30-36"/>')
    # neighbours at the edges, seen on wide screens only
    chimney(255,178); gable(170,150,262,188,'#d9a441','#b98631'); win(212,290,58,44)
    chimney(1186,170); gable(1105,165,258,180,'#5b7f6c','#46685a'); win(1135,288,44,44); win(1200,288,44,44)
    # roofing firm: falu red, long side, ladder against the roof
    chimney(520,112)
    a('<path fill="#9f2f25" d="M372 232h212v140H372z"/><path fill="#7f231b" d="M556 232h28v140h-28z"/><path stroke="#7f231b" stroke-opacity=".55" stroke-width="2" d="M392 232v140M412 232v140M432 232v140M452 232v140M472 232v140M492 232v140M512 232v140M532 232v140"/><path stroke="#fff" stroke-width="8" d="M376 232v140M580 232v140"/>')
    a('<path fill="#33485c" d="M350 240l44-98h168l44 98z"/><path stroke="#25384b" stroke-width="3" d="M424 142l-20 98M459 142l-10 98M496 142l10 98M532 142l20 98"/><path class="snow" fill="#f6fbff" d="M384 158q-1-26 22-28h146q21 0 22 24-16 11-31 4t-32 5-36-4-35 5-29-4-27-2z"/><path class="snow" fill="#f6fbff" d="M346 244q0-10 9-15 20 10 44 3t48 3 50-3 52 4 50-6q9 6 10 14z"/>')
    door(398,292,42,80,'#14506b'); win(468,290,72,46); sign(458,252,94,'Tak &amp; plåt')
    a('<path stroke="#f2c66a" stroke-width="5" stroke-linecap="round" d="M604 376L572 176M626 376L592 176"/><path stroke="#f2c66a" stroke-width="4" d="M601 352h23M597 330h23M594 308h22M590 286h22M587 264h22M583 242h22M580 220h21M577 198h20"/>')
    # cafe: yellow gable
    gable(655,172,232,138,'#efc054','#d3a23c'); win(722,186,38,34)
    sign(686,242,110,'Kafé','#9f2f25'); win(680,288,66,50,False); door(770,288,36,84,'#9f2f25')
    a('<path fill="#9f2f25" d="M670 272h86l7 19h-100z"/><path fill="#fff" d="M687 272h17l-1 19h-20zM722 272h17l4 19h-20z"/>')
    # accounting firm: grey blue, two floors
    chimney(1010,104)
    a('<path fill="#e9eff3" d="M870 172h196v200H870z"/><path fill="#c5d2dc" d="M1038 172h28v200h-28z"/><path stroke="#c5d2dc" stroke-width="2" d="M870 196h168M870 220h168M870 300h168M870 324h168M870 348h168"/><path fill="#33485c" d="M848 182l40-66h160l40 66z"/><path class="snow" fill="#f6fbff" d="M844 186q2-10 9-14l28-52q5-12 20-12h136q15 0 20 12l27 50q8 5 9 16-20-10-44-5t-50 0-52 2-52-1-51 4z"/>')
    win(890,204,38,42); win(950,204,38,42); win(1008,204,24,42,False); sign(884,262,140,'Redovisning','#17395c'); win(890,306,70,36); door(984,300,38,72,'#17395c')
    # snow, light on the snow, lamp posts
    a('<path fill="url(#sn)" d="M0 352c130-14 250 18 390 14s230 2 360 2 250 6 380-2 210-22 310-12v88H0z"/>')
    a('<path class="glow" fill="#ffe3a0" fill-opacity=".55" d="M466 376h78l26 30H440zM678 376h72l22 30H650zM888 376h74l24 30H862z"/>')
    for x in (636,848): a(f'<path fill="#14263a" d="M{x-2} 250h5v132h-5zM{x-9} 228h19l-3 24h-13z"/><path class="c-lamp" d="M{x-6} 231h13l-2 18h-9z"/><path class="snow" fill="#fff" d="M{x-11} 229q11-13 23 0z"/><ellipse class="glow" cx="{x}" cy="384" rx="34" ry="5" fill="#ffe3a0" fill-opacity=".6"/>')
    a('<g class="winter">')
    for i in range(46): a(f'<circle cx="{R.randint(0,1440)}" cy="{R.randint(0,330)}" r="{R.choice((1.6,2.2,3))}" fill="#fff" fill-opacity=".8"/>')
    a('</g><g class="jul">')  # fairy lights along the eaves, paper stars, a tree with lights
    def lights(x1,y1,x2,y2,n,sag=0):
        a(f'<path fill="none" stroke="#14263a" stroke-width="2" d="M{x1} {y1}Q{(x1+x2)/2} {(y1+y2)/2+2*sag} {x2} {y2}"/>')
        for i in range(n):
            t=(i+.5)/n; a(f'<circle cx="{x1+(x2-x1)*t:.0f}" cy="{y1+(y2-y1)*t+4*sag*t*(1-t)+3:.0f}" r="4" fill="#ffe08a"/>')
    lights(374,240,582,240,13,3); lights(651,246,741,154,8); lights(741,154,831,246,8); lights(868,188,1068,188,13,4)
    star=lambda x,y,k: a(f'<path fill="#d8342a" stroke="#fff3c4" stroke-width="1.5" d="'+'M'+'L'.join(f'{x+(k if i%2==0 else k*.45)*math.sin(i*math.pi/5):.1f} {y-(k if i%2==0 else k*.45)*math.cos(i*math.pi/5):.1f}' for i in range(10))+'z"/>')
    star(504,311,13); star(741,201,11); star(909,224,11); star(969,224,11)
    a('<path fill="#5c3a24" d="M604 366h10v18h-10z"/><path fill="#1f5a3c" d="M609 262l20 36h-10l19 34h-11l20 38h-76l20-38h-11l19-34h-10z"/>')
    for x,y in ((609,290),(601,306),(618,314),(596,330),(612,336),(627,344),(590,358),(606,360),(624,362)): a(f'<circle cx="{x}" cy="{y}" r="3.6" fill="#ffe08a"/>')
    a('</g><g class="spring">')  # tulips
    for x in [92,118,236,352,372,606,622,640,838,854,1078,1096,1300,1330,1352]:
        y=388+R.randint(0,14); c=R.choice(('#e2574c','#ffd257','#f4a3b8','#fff')); a(f'<path stroke="#2f6b3c" stroke-width="3" fill="none" d="M{x} {y}v16M{x} {y+14}q-7-3-8-10M{x} {y+14}q7-3 8-10"/><path fill="{c}" d="M{x-6} {y-9}l3 4 3-6 3 6 3-4v7q0 6-6 6t-6-6z"/>')
    a('</g><g class="summer">')  # cafe table with a parasol, flag, daisies
    a('<path stroke="#fff" stroke-width="5" d="M1090 384V96"/><circle cx="1090" cy="94" r="5" fill="#ffc94d"/><path fill="#0b4388" d="M1093 102q26-8 46 0t46 0v56q-26 8-46 0t-46 0z"/><path fill="#ffd257" d="M1107 99q5-1 11-1v56q-6 0-11 1zM1093 124q26-8 46 0t46 0v12q-26 8-46 0t-46 0z"/>')
    a('<path stroke="#6b4a2f" stroke-width="5" d="M646 392V306"/><path fill="#fff" d="M594 322q6-36 52-38 46 2 52 38z"/><path fill="#d8453a" d="M646 284q-26 4-30 38h-22q6-36 52-38zM646 284q22 10 20 38h-30q-2-28 10-38z"/><path fill="#6b4a2f" d="M618 358h56v6h-56zM600 366h18v5h-18zM603 371h4v22h-4zM674 366h18v5h-18zM685 371h4v22h-4z"/>')
    for i in range(34): x,y=R.randint(0,1440),R.randint(394,432); a(f'<circle cx="{x}" cy="{y}" r="4" fill="#fff"/><circle cx="{x}" cy="{y}" r="1.8" fill="#ffc94d"/>')
    a('</g><g class="autumn">')  # leaves in the air and on the ground, pumpkins by the cafe
    for i in range(70): x=R.randint(0,1440); y=R.randint(30,150) if i<14 else R.randint(386,434); a(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="3" fill="{R.choice(("#d9772b","#e7a63a","#a8442a"))}" transform="rotate({R.randint(-50,50)} {x} {y})"/>')
    for x,k in ((826,13),(846,9)): a(f'<path fill="#4f6b35" d="M{x-2} {376-2*k}h5v7h-5z"/><ellipse cx="{x}" cy="{380-k*.8:.0f}" rx="{k*1.25:.0f}" ry="{k}" fill="#dd7a26"/><ellipse cx="{x}" cy="{380-k*.8:.0f}" rx="{k*.5:.0f}" ry="{k}" fill="#ee9440"/>')
    a('</g>')
    return ''.join(o)+'</svg>'

def page(out, fn, title, body, desc, base=None, noindex=False):
    p='../'*fn.count('/') if base is None else base
    url=SITE+fn.removesuffix('index.html')
    nav=''.join(f'<a href="{p}{h}"{" aria-current=page" if h==fn or (h=="services.html" and fn.startswith("services/")) else ""}>{t}</a>' for h,t in NAV)
    html=f'''<!DOCTYPE html>
<html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">{'<meta name="robots" content="noindex">' if noindex else f"""
<link rel="canonical" href="{url}"><meta property="og:site_name" content="Fabrune"><meta property="og:locale" content="sv_SE"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}img/og/foretag.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Tre små företag på en vintergata"><meta name="twitter:card" content="summary_large_image">"""}
<meta name="theme-color" content="#17395c"><script src="{p}sasong.js"></script><link rel="preload" href="{p}fonts/schibsted-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{p}foretag.css"><link rel="icon" href="{p}img/fmark.svg"></head>
<body><a class="skip" href="#main">Till innehållet</a>
<header class="top"><a class="logo" href="{p or './'}">Fabrune</a><nav aria-label="Meny">{nav}</nav></header>
<main id="main">{body}</main>
<footer><p>Fabrune, Jesper Holmström</p><a href="mailto:{MAIL}">{MAIL}</a><a href="{p}integritet.html">Integritet</a><a href="{p}portal/">Kundinloggning</a><a href="{p}games.html" hreflang="en">Spel</a></footer></body></html>'''
    with open(f'{out}/{fn}','w',encoding='utf-8') as f: f.write(html)

def head(h1,lead): return f'<section class="phead"><h1>{h1}</h1><p class="lead">{lead}</p></section>'
def end(h='Har du något som tar för mycket tid?',t='Skriv några rader om hur ni gör i dag. Du får svar på mejl.'):
    return f'<section class="end"><h2>{h}</h2><p class="lead">{t}</p><a class="mail" href="mailto:{MAIL}">{MAIL}</a></section>'
STEPS='''<ol class="flow"><li><b>Du berättar hur det går till i dag</b><span>Några rader på mejl räcker. Jag ställer följdfrågor om något är oklart.</span></li>
<li><b>Du får ett förslag skriftligt</b><span>Där står vad som ingår, vad det kostar och när det kan vara klart. Inget är bindande förrän du har sagt ja.</span></li>
<li><b>Du provar innan det används</b><span>Du ser och godkänner allt innan någon kund eller kollega gör det.</span></li></ol>'''
SITEFIG='<figure><a href="{p}demo/tak/"><img class="shot" src="{p}img/demo-tak.webp" width="1200" height="800" loading="lazy" alt="Exempelsida för en påhittad takfirma, med rubrik, bild och knapp för att begära offert"></a><figcaption>Exempel med en påhittad takfirma. <a href="{p}demo/tak/">Prova exemplet</a></figcaption></figure>'
APPFIG='<figure><img class="phone" src="{p}img/kundlista-sv.webp" width="390" height="640" loading="lazy" alt="Kundlista i mobilen med en kund, planerade påminnelser och knapparna Fick jobbet och Blev inget"><figcaption>Kundlistan i mobilen, med en påhittad kund.</figcaption></figure>'

SUB=[
 dict(slug='web-development',name='Hemsidor',h1='En hemsida som är lätt att förstå och lätt att höra av sig från',
  lead='Besökaren ska snabbt se vad ni gör, var ni finns och hur man når er. Sidan ska gå fort att öppna, även i mobilen.',
  what=['Texter och upplägg utifrån det ni faktiskt gör','Formulär där förfrågan kommer till er mejl','Bekräftelse till kunden direkt','Hjälp med domän och mejladresser','Ändringar när något i företaget ändras'],
  fit=['Ni saknar hemsida eller har en som är svår att uppdatera','Kunder ringer och frågar om sådant som borde stå på sidan','Ni vill få in förfrågningar skriftligt'],fig=SITEFIG),
 dict(slug='automation-ai',name='Automatisering',h1='Låt datorn ta det som upprepas',
  lead='Om någon hos er kopierar, sorterar, påminner eller sammanställer samma sak varje vecka går det ofta att få gjort automatiskt.',
  what=['Svar och bekräftelser till kunder','Påminnelser om offerter, möten eller underlag','Uppgifter som flyttas mellan två program','Rapporter som sammanställs på bestämda tider','Mejl och dokument som sorteras'],
  fit=['Samma uppgift görs för hand varje dag eller vecka','Samma uppgifter skrivs in på flera ställen','Något blir liggande när det är mycket att göra'],fig=APPFIG),
 dict(slug='tech-consulting',name='Teknikhjälp',h1='Hjälp med tekniken när du inte vet var du ska börja',
  lead='Ibland behövs inget nytt system, bara någon som tittar på det ni har och föreslår ett rimligt nästa steg.',
  what=['Råd innan ni köper eller byter program','Koppling mellan program som inte pratar med varandra','Flytt eller uppstädning av listor och register','Ett litet prov innan ni satsar på något större'],
  fit=['Ni har en idé men vet inte vad som krävs','Ni betalar för program som inte används','Ni vill ha en teknisk fråga förklarad på vanlig svenska'],fig=''),
]
START=f'''<section class="hero"><div class="in"><h1>Jag hjälper små företag att slippa göra samma sak två gånger.</h1>
<p class="lead">Fabrune bygger enkla hemsidor och automatiserar sådant som annars görs för hand, som svar till kunder, påminnelser och rapporter.</p>
<div class="btns"><a class="btn pop" href="mailto:{MAIL}">Mejla {MAIL}</a><a class="btn" href="services.html">Se vad jag gör</a></div></div>{{street}}</section>
<section class="ask"><h2>Har du fått ett mejl från mig?</h2><div><p>Jag heter Jesper Holmström och håller på att bygga upp Fabrune i liten skala från norra Sverige. Just nu frågar jag företag hur de gör i dag, innan jag bygger något nytt.</p><p>Adressen hittade jag på er egen hemsida. Ett kort svar räcker gott, och svarar du nej tack hör jag inte av mig igen.</p></div></section>
<section class="job"><div><h2>När du inte hinner svara i telefon</h2><p>Den som ringer förgäves får ett sms och kan skriva vad det gäller. Svaret kommer till din mejl, så att du kan höra av dig när du har händerna fria.</p><p>Det ingår i paketet för hantverkare. Du behåller ditt nummer.</p><div class="btns"><a class="btn" href="demo/tak/">Prova exemplet</a><a class="btn" href="hantverkare/">Se paketet och priset</a></div></div>
<figure><div class="sms"><small>Missat samtal kl. 10.42</small><p>Hej! Vi missade ditt samtal. Svara här med namn, ort och vad du behöver hjälp med, så hör vi av oss. /Exempeltak</p><p class="me">Karin, Halmstad. Det droppar in vid skorstenen.</p><small>Svaret ligger nu i din mejl</small></div><figcaption>Exempel på kundens telefon, med en påhittad firma och kund.</figcaption></figure></section>
<section class="job flip"><div><h2>Hemsidor som gör det lätt att höra av sig</h2><p>En tydlig sida som berättar vad ni gör och var ni finns. Kunden fyller i ett kort formulär, får en bekräftelse direkt, och förfrågan kommer till er mejl.</p><p><a href="services/web-development.html">Mer om hemsidor</a></p></div>{SITEFIG.format(p='')}</section>
<section class="job"><div><h2>Påminnelser som sköter sig själva</h2><p>När det är mycket att göra blir offerter och svar liggande. Då kan kunden få en vänlig påminnelse utan att någon behöver komma ihåg den, och den slutar när ärendet är klart.</p><p><a href="services/automation-ai.html">Mer om automatisering</a></p></div>{APPFIG.format(p='')}</section>
<section class="red"><h2>För dig med litet företag</h2><div class="who"><div><h3>Hantverkare</h3><p>Hemsida, sms vid missade samtal och påminnelser om offerter i ett paket.</p><a href="hantverkare/">Se paketet för hantverkare</a></div>
<div><h3>Salong, klinik och verkstad</h3><p>Jag tar reda på om missade samtal och uteblivna besök är ett problem. Här finns inget färdigt än, så säg gärna som det är.</p><a href="contact.html">Berätta hur det är hos er</a></div>
<div><h3>Kafé och restaurang</h3><p>En sida med det gästen letar efter, och mindre handpåläggning med listor och rapporter.</p><a href="contact.html">Berätta hur ni gör i dag</a></div>
<div><h3>Redovisningsbyrå</h3><p>Jag undersöker vilka återkommande moment som tar mest tid. Här finns inget färdigt än, så era svar avgör vad jag bygger.</p><a href="contact.html">Berätta vad som tar tid</a></div></div></section>
<section><h2>Så går det till</h2>{STEPS}</section>{end()}'''

CONTACT=head('Skriv till mig','Ställ en fråga, svara på mitt mejl eller berätta vad du behöver hjälp med.')+f'''<section class="contact"><form class="hf" id="f" novalidate>
<label>Namn<input id="namn" autocomplete="name" maxlength="120" required></label><label>Företag (om du vill)<input id="foretag" autocomplete="organization" maxlength="160"></label>
<label>Mejl<input id="mejl" type="email" autocomplete="email" maxlength="200" required></label><label>Meddelande<textarea id="text" rows="6" maxlength="5000" required></textarea></label>
<input class="off" type="checkbox" id="botcheck" tabindex="-1" aria-hidden="true" autocomplete="off"><p class="small">Uppgifterna används bara för att svara dig. <a href="integritet.html">Så hanteras de</a></p>
<button class="btn pop" id="send">Skicka</button><p id="hs" role="status"></p></form>
<div class="cside"><h2>Hellre vanlig mejl?</h2><a class="mail" href="mailto:{MAIL}">{MAIL}</a><h2>Vad händer sedan?</h2><p>Du får en bekräftelse direkt och sedan ett svar på mejl. Behöver du ett förslag får du det skriftligt, och inget är bindande förrän du har sagt ja.</p></div></section>
<script>{{const $=i=>document.getElementById(i),t0=Date.now(),hs=$("hs"),say=(t,bad)=>{{hs.textContent=t;hs.className=bad?"bad":""}};
$("f").addEventListener("submit",async e=>{{e.preventDefault();const bad=["namn","mejl","text"].filter(i=>{{const b=!$(i).value.trim()||!$(i).checkValidity();$(i).setAttribute("aria-invalid",b);return b}});
if(bad.length){{say(bad[0]==="mejl"?"Kontrollera mejladressen.":"Fyll i namn, mejl och meddelande.",1);$(bad[0]).focus();return}}
$("send").disabled=true;say("Skickar…");await new Promise(r=>setTimeout(r,3200-(Date.now()-t0)));try{{const r=await fetch("{FORM}",{{method:"POST",headers:{{"Content-Type":"application/json"}},body:JSON.stringify({{name:$("namn").value,company:$("foretag").value,email:$("mejl").value,message:$("text").value,services:["Fråga"],lang:"sv",elapsed:Date.now()-t0,botcheck:$("botcheck").checked}})}}),j=await r.json();if(!j.ok)throw j;
$("f").reset();say("Tack! Meddelandet är skickat och en bekräftelse är på väg till din mejl.")}}catch(x){{say(x&&x.error==="rate"?"Det kom många meddelanden på kort tid. Vänta några minuter eller mejla {MAIL}.":"Det gick inte att skicka. Försök igen eller mejla {MAIL}.",1)}}$("send").disabled=false}})}}</script>'''

def build(out):
    for f in ('foretag.css','sasong.js'): shutil.copy(f'{HERE}/{f}',f'{out}/{f}')
    P=lambda *a,**k: page(out,*a,**k)
    P('index.html','Fabrune: hemsidor och automatisering för små företag',START.replace('{street}',street()),'Fabrune bygger enkla hemsidor och automatiserar sådant som annars görs för hand i små företag. Mejla jesper@fabrune.se.')
    jobs=''.join(f'<li><b><a href="services/{s["slug"]}.html">{s["name"]}</a></b><span>{s["lead"]}</span></li>' for s in SUB)
    P('services.html','Hemsidor, automatisering och teknikhjälp för småföretag, Fabrune',head('Det här kan jag hjälpa till med','Välj det som ligger närmast. Är du osäker räcker det att beskriva problemet.')+
      f'<section><ol class="flow" style="margin-top:0">{jobs}<li><b><a href="hantverkare/">Paket för hantverkare</a></b><span>Hemsida, sms vid missade samtal, påminnelser om offerter och fråga om omdöme, samlat till ett fast pris per månad.</span></li></ol></section><section style="padding-top:0"><h2>Så går det till</h2>{STEPS}</section>{end()}','Hemsidor, automatisering och teknikhjälp för små företag.')
    for s in SUB:
        li=lambda xs:''.join(f'<li>{x}</li>' for x in xs)
        fig=f'<section style="padding-top:0">{s["fig"].format(p="../")}</section>' if s['fig'] else ''
        P(f'services/{s["slug"]}.html',f'{s["name"]} för småföretag, Fabrune',head(s['h1'],s['lead'])+f'<section class="two"><div><h2>Det här kan ingå</h2><ul>{li(s["what"])}</ul></div><div><h2>Passar när</h2><ul>{li(s["fit"])}</ul></div></section>{fig}{end()}',s['lead'])
    P('about.html','Om Fabrune',head('Fabrune är litet, och drivs av Jesper Holmström','Jag bygger hemsidor och automatiserar återkommande uppgifter åt små företag, från norra Sverige.')+f'''<section class="two"><div><h2>Varför Fabrune?</h2><p>I små företag är det ofta samma person som gör jobbet, svarar kunder och sköter papperen. Mycket av det sista går att göra enklare.</p><p>Fabrune är under uppbyggnad. Därför frågar jag hur det fungerar i verkligheten innan jag bygger, och säger till när något inte finns än.</p></div>
<div><h2>Så arbetar jag</h2><ul><li>Kontakten sköts på mejl, så att du kan svara när det passar.</li><li>Pris och innehåll står skriftligt innan du bestämmer dig.</li><li>Du godkänner allt innan det används på riktigt.</li><li>Går det att lösa med något ni redan har säger jag det.</li></ul></div></section>
<section style="padding-top:0"><h2>Jag gör också spel</h2><p style="margin-top:14px">Fabrune Games är ett eget projekt med små webbläsarspel. Det är skilt från arbetet åt företag. <a href="games.html" hreflang="en">Till spelen (på engelska)</a></p></section>{end('Vill du fråga något?','Skriv gärna, även om det bara är en kort undran.')}''','Fabrune drivs av Jesper Holmström och bygger hemsidor och automatisering för små företag.')
    P('contact.html','Kontakt, Fabrune',CONTACT,'Kontakta Jesper Holmström på Fabrune: jesper@fabrune.se.')
    P('integritet.html','Integritet, Fabrune',head('Så hanteras dina uppgifter','Kort om vad som sparas när du besöker sidan eller hör av dig.')+f'''<section class="txt"><h2>Hemsidan</h2><p>fabrune.se använder inga kakor, ingen besöksstatistik och ingen spårning. Webbhotellet kan spara vanliga serverloggar, till exempel IP-adress och tid, för drift och säkerhet.</p>
<h2>Mejl och formulär</h2><p>När du mejlar eller skickar ett formulär används namn, kontaktuppgifter och meddelande bara för att svara dig och hantera ett eventuellt uppdrag. De raderas när de inte längre behövs. Formuläret hanteras av Cloudflare och mejlen levereras av Resend, på uppdrag av Fabrune. Du får automatiskt en bekräftelse på mejl.</p>
<h2>Om du har fått ett mejl från mig</h2><p>Jag skriver till företag på den mejladress som står på deras egen hemsida, för att fråga hur de arbetar. Jag sparar företagets namn, adressen och ditt svar, med stöd av mitt intresse av att förstå vad företag behöver. Svarar du nej tack skriver jag inte igen, och sparar bara en anteckning om det. Du kan när som helst be mig radera uppgifterna.</p>
<h2>Kundinloggning</h2><p>Kunder som loggar in känns igen på sin mejladress och ser bara sitt eget företags uppgifter. Databasen finns hos Supabase inom EU. En inloggningsnyckel sparas i webbläsaren tills du loggar ut.</p>
<h2>Dina rättigheter</h2><p>Du kan fråga vilka uppgifter som finns om dig och få dem rättade eller raderade. Mejla <a href="mailto:{MAIL}">{MAIL}</a>. Du kan också klaga hos Integritetsskyddsmyndigheten, IMY.</p>
<p>Den engelska sidan med regler för spel och butik finns på <a href="privacy.html" hreflang="en">Privacy policy</a>.</p></section>''','Hur Fabrune hanterar personuppgifter.')
    P('404.html','Sidan finns inte, Fabrune',head('Sidan finns inte','Adressen kan vara felskriven eller gammal. <span lang="en">This page does not exist.</span>')+'<section><div class="btns" style="margin:0"><a class="btn pop" href="/">Till startsidan</a><a class="btn" href="/games.html" lang="en">Fabrune Games</a></div></section>','Sidan finns inte.',base='/',noindex=True)
