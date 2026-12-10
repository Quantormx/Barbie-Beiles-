"""Generate the Barbie Beiles ecosystem pages from approved copy and product records."""
from pathlib import Path
from html import escape
from urllib.parse import quote
import json,re
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'ecosistema'
P=json.loads((ROOT/'source-material/brief-vol2.json').read_text())
V3=json.loads((ROOT/'source-material/landing-vol3.json').read_text())
PRODUCTS=json.loads((ROOT/'source-material/products-expanded.json').read_text())['products']
SPOTIFY='https://open.spotify.com/show/5TGE1KiW0iSHnQAOQyYTE5'
BASE='https://www.barbiebeiles.com'
AS='/ecosistema/portada-v2/assets/'
e=escape
meta={
 'identity-reset':('Identidad','Workbook · 7 días','identity'),
 'the-art-of-detachment':('Bienestar','Workbook y visualizaciones','detachment'),
 'money-rewire':('Abundancia','Audios y ejercicios','money'),
 'magnetic-confidence':('Identidad','Audios y autoconcepto','confidence'),
 'manifestation-planner':('Práctica diaria','Agenda digital','planner'),
 'the-morning-ritual':('Práctica diaria','Meditación y journaling','morning'),
 'the-night-reset':('Bienestar','Audios nocturnos','night'),
 'the-vision-board-method':('Práctica diaria','Taller grabado y plantillas','vision'),
 'higher-self-journal':('Identidad','Journal de mañana y noche','journal'),
 'rich-girl-mindset':('Abundancia','Curso de mentalidad y dinero','rich'),
 'el-alquimista':('Bienestar','Programa · 21 días','alquimista')}
for x in PRODUCTS:
 x['url']='/universo-delulu/'+x['slug']
 x['status']='available'
 x['lead']=re.sub(r' (?:Consultar mentoría|Solicitar sesión) →$', '', x['lead']).replace(' USD 289.', '')
 if x['slug']=='el-alquimista':x['price']=37;x['currency']='USD'
 x['category'],x['format'],x['art']=meta.get(x['slug'],('Acompañamiento','Sesión individual','identity'))
 if x['slug']=='identity-intensive':x['format']='Sesión de 2 horas · Grabación incluida'
 if x['slug']=='mentoria-privada':x['format']='Acompañamiento personal'
product_map={p['slug']:p for p in PRODUCTS}

def button(label,url,cls='button'):
 return f'<a class="{cls}" href="{e(url,quote=True)}">{e(label)}</a>'
def contact(service,product=None):
 return '/contacto?servicio='+quote(service)+(('&producto='+quote(product)) if product else '')
def ptext(i):return e(P[i])
def art(p):
 if p['slug']=='identity-reset':
  return f'<div class="catalog-art art-identity"><img src="{AS}identity-reset-lila.webp" alt="Identity Reset, workbook digital" width="1200" height="900" loading="lazy"></div>'
 return f'<div class="catalog-art art-{p["art"]}" aria-hidden="true"><div class="book-cover"><span class="book-brand">Barbie Beiles</span><span class="book-title">{e(p["name"])}</span><span class="book-format">{e(p["format"])}</span></div></div>'
def price(p):
 if p['slug']=='mentoria-privada':return '<p class="price-label pending">Acompañamiento por solicitud</p>'
 return f'<p class="price-label">USD {p["price"]:,.0f}</p>' if p.get('price') is not None else '<p class="price-label pending">Precio por anunciar</p>'
def cta(p):
 if p['kind']=='service':return button('Solicitar sesión' if p['slug']=='identity-intensive' else 'Consultar mentoría',contact(p['name']))
 return f'<button class="button" data-add-to-cart="{p["slug"]}">Agregar al carrito</button>'
def cart_toggle(cls=''):
 return f'<button class="cart-toggle {cls}" data-cart-open aria-label="Abrir carrito"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg><span class="cart-word">CARRITO</span><span class="cart-count" data-cart-count>0</span></button>'
def header():
 return f'''<a class="skip" href="#bb-content">Saltar al contenido</a><header class="site-header"><div class="header-inner"><nav class="header-nav" aria-label="Navegación principal"><a href="/universo-delulu">UNIVERSO DELULU</a><a href="/sobre-barbara">SOBRE MÍ</a></nav><a class="brand" href="/" aria-label="Barbie Beiles, inicio">Barbie Beiles</a><nav class="header-nav" aria-label="Experiencias y podcast"><a href="/experiencias">EXPERIENCIAS</a><a href="/#podcast">PODCAST</a><a href="/cosmos-app">COSMOS</a>{cart_toggle()}</nav>{cart_toggle('header-mobile-cart')}<details class="mobile-menu"><summary>MENÚ</summary><nav aria-label="Navegación móvil"><a href="/universo-delulu">UNIVERSO DELULU</a><a href="/sobre-barbara">SOBRE MÍ</a><a href="/theguidemethod">THE GUIDE METHOD</a><a href="/experiencias">EXPERIENCIAS</a><a href="/#podcast">PODCAST</a><a href="/cosmos-app">COSMOS</a><a href="/contacto">CONTACTO</a></nav></details></div></header>'''
def cart_content():
 return '<div class="cart-body" data-cart-items></div><button class="cart-clear" data-cart-clear>Vaciar carrito</button><div class="cart-bottom"><p class="cart-total" data-cart-total></p><p class="cart-notice" data-cart-notice></p><button class="button" data-checkout>Continuar al pago</button><p class="cart-error" data-checkout-error role="alert"></p></div>'
def footer():
 return f'''<footer class="site-footer"><div class="shell"><div class="footer-top"><a class="brand" href="/">Barbie Beiles</a><nav class="footer-links" aria-label="Explorar"><a href="/sobre-barbara">SOBRE MÍ</a><a href="/universo-delulu">UNIVERSO DELULU</a><a href="/theguidemethod">THE GUIDE METHOD</a><a href="/experiencias">EXPERIENCIAS</a><a href="/#podcast">PODCAST</a><a href="/cosmos-app">COSMOS</a></nav></div><div class="footer-bottom"><span>IDENTIDAD. MINDSET. TRANSFORMACIÓN.</span><nav aria-label="Contacto y privacidad"><a class="social-link" href="https://www.instagram.com/barbiebeiles/" target="_blank" rel="noopener" aria-label="Instagram de Barbie Beiles"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a><a class="social-link" href="https://www.tiktok.com/@barbiebeiles" target="_blank" rel="noopener" aria-label="TikTok de Barbie Beiles"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M16.7 2c.4 2.2 1.7 3.6 4 3.8v3.3a8.2 8.2 0 0 1-4-1.2v7.3a6.5 6.5 0 1 1-5.6-6.4v3.4a3.2 3.2 0 1 0 2.2 3V2h3.4Z"/></svg></a><a href="/contacto">CONTACTO</a><a href="/privacidad">AVISO DE PRIVACIDAD</a></nav></div></div></footer><dialog id="cart-dialog" class="cart-dialog" aria-labelledby="cart-title"><div class="cart-shell"><div class="cart-head"><h2 id="cart-title">Tu carrito</h2><button class="cart-close" data-cart-close aria-label="Cerrar carrito">×</button></div>{cart_content()}<a class="text-link" href="/carrito">Ver mi carrito</a></div></dialog><div class="commerce-feedback" data-cart-feedback role="status" aria-live="polite"></div>'''
def page(path,title,desc,body,extra_head='',scripts='',preview=False):
 canonical=BASE+path
 html=f'''<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#6c1cf1"><title>{e(title)}</title><meta name="description" content="{e(desc,quote=True)}"><link rel="canonical" href="{e(canonical,quote=True)}"><meta property="og:type" content="website"><meta property="og:title" content="{e(title,quote=True)}"><meta property="og:description" content="{e(desc,quote=True)}"><meta property="og:url" content="{e(canonical,quote=True)}"><meta property="og:image" content="{BASE}{AS}barbara-retrato-negro.webp"><link rel="preload" href="{AS}noto-display-bold.woff" as="font" type="font/woff" crossorigin><link rel="stylesheet" href="/ecosistema/landing-v3.css">{extra_head}<link rel="stylesheet" href="/assets/beiles-typography-v3.css"><script defer src="/ecosistema/web.js"></script><script defer src="/ecosistema/landing-v3.js"></script><script defer src="/ecosistema/store.js"></script>{scripts}</head><body>{header()}<main id="bb-content">{body}</main>{footer()}</body></html>'''
 target=OUT/('index.html' if path=='/' else {'/universo-delulu':'tienda.html','/sobre-barbara':'sobre-barbara.html','/experiencias':'experiencias.html','/contacto':'contacto.html','/privacidad':'privacidad.html','/carrito':'carrito.html'}.get(path,'productos/'+path.split('/')[-1]+'.html'))
 target.parent.mkdir(parents=True,exist_ok=True);target.write_text(html)

def testimonial(name,label):
 return f'''<figure class="tgm-video-card"><div class="tgm-video-frame"><video controls playsinline preload="none" poster="/assets/testimonials/{name}.webp" data-stream="/assets/testimonials/{name}/index.m3u8" tabindex="0" aria-label="Testimonio de {label}"></video><button class="tgm-video-start" aria-label="Reproducir testimonio de {label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 3 15 9-15 9Z"/></svg><span>Escuchar a {label}</span></button><p class="tgm-video-error" hidden>No se pudo cargar el video. Intenta de nuevo.</p></div><figcaption><strong>{label}</strong> · Su experiencia</figcaption></figure>'''
def featured(slug):
 p=product_map[slug]
 copy=V3['featured'][slug]
 return f'<article class="featured-item">{art(p)}<blockquote>{e(copy["tagline"])}</blockquote><p class="featured-hook">{e(copy["hook"])}</p><h3>{e(p["name"])}</h3><p>{e(copy["description"])}</p>{button("EXPLORAR "+p["name"].upper(),p["url"],"text-link")}</article>'
cosmos=(ROOT/'source-material/cosmos-preserved.html').read_text()
podcast=(ROOT/'source-material/podcast-section.html').read_text()
home=f'''<section class="home-hero" aria-labelledby="home-title"><div class="shell"><h1 id="home-title">Tu mente es tu<span>activo más valioso.</span></h1><p class="lead">{ptext(43)}</p>{button('Empieza aquí','/universo-delulu')}<figure class="hero-portrait"><img src="{AS}barbara-retrato-negro.webp" alt="Barbie Beiles" width="520" height="520" fetchpriority="high"></figure></div><div class="hero-bottom"><span>IDENTIDAD</span><i aria-hidden="true"></i><span>MENTALIDAD</span><i aria-hidden="true"></i><span>TRANSFORMACIÓN</span></div></section>
<section class="shell section story-teaser"><div><p class="eyebrow">Mi historia</p><h2>{ptext(46)}</h2></div><div class="copy"><p>{ptext(47)}</p>{button('Conoce mi historia','/sobre-barbara','text-link')}</div></section>
<section class="section tgm-section"><div class="shell tgm-layout"><div class="copy"><p class="eyebrow">Mi método único</p><h2>THE GUIDE<br><span>METHOD</span></h2>{''.join('<p>'+e(t)+'</p>' for t in V3['tgmParagraphs'])}<div class="offer-detail"><span>8 semanas</span><span>7 módulos</span></div><div class="button-row">{button('Conoce The Guide Method','/theguidemethod')}</div></div><figure class="tgm-art"><img src="/assets/tgm-materials-pink-transparent.png" width="1254" height="1254" alt="Materiales de The Guide Method" loading="lazy"></figure></div></section>
<section class="shell section"><div class="section-heading center"><p class="eyebrow">Historias de transformación</p><h2>{ptext(55)}</h2><p class="lead">{ptext(56)}</p></div><div class="testimonials-grid">{testimonial('marce','Marce')}{testimonial('edith','Edith')}{testimonial('luisa','Luisa')}</div></section>
<section class="section featured-section" id="bb-empieza"><div class="shell"><div class="section-heading"><p class="eyebrow">Universo Delulu · PROGRAMAS</p><h2>{ptext(58)}</h2></div><div class="featured-grid">{featured('identity-reset')}{featured('the-art-of-detachment')}{featured('money-rewire')}</div><div class="center-actions">{button('VER TODOS LOS PROGRAMAS','/universo-delulu')}</div></div></section>
<section class="live-teaser"><img src="{AS}experiencias-editorial-violeta.webp" alt="Mujer meditando entre luz natural y una atmósfera violeta" width="1672" height="941" loading="lazy"><div class="copy"><p class="eyebrow">{e(V3['experiences']['eyebrow'])}</p><h2>{e(V3['experiences']['title'])}</h2><p class="experience-tagline">{e(V3['experiences']['tagline'])}</p><p>{e(V3['experiences']['description'])}</p>{button(V3['experiences']['cta'],'/experiencias')}</div></section>
{podcast}
{cosmos}
<section class="section collab-section"><div class="shell collab-grid"><div class="collab-copy"><p class="eyebrow">Marcas y medios</p><h2>LET’S COLLAB.</h2><p class="lead">{ptext(88)}</p>{button('PRESENTAR UNA PROPUESTA',contact('Colaboración de marca / medios'))}</div><div class="collab-photo-placeholder" aria-hidden="true"></div></div></section>'''
page('/','Barbie Beiles | Identidad, mentalidad y transformación',P[43],home,extra_head='<link rel="stylesheet" href="/ecosistema/portada-v2/cosmos-capturas.css"><link rel="stylesheet" href="/assets/beiles-podcast-v3.css">',scripts='<script defer src="/assets/tgm-testimonial-videos.js"></script><script defer src="/assets/beiles-podcast-v3.js"></script>')

cards=[]
for p in PRODUCTS[:11]:
 cards.append(f'''<article class="product-card" data-category="{p['category']}"><a href="{p['url']}" aria-label="Explorar {e(p['name'])}">{art(p)}</a><p class="product-format">{p['format']}</p><h2><a href="{p['url']}">{e(p['name'])}</a></h2><p class="description">{e(p['lead'])}</p>{price(p)}<div class="card-actions">{button('Ver detalle',p['url'],'text-link')}{cta(p)}</div></article>''')
services=''.join(f'''<article class="service-card"><p class="eyebrow">{p['format']}</p><h3>{p['name']}</h3><p class="lead">{e(p['lead'])}</p>{price(p)}{button('Explorar '+p['name'],p['url'])}</article>''' for p in PRODUCTS[11:])
catalog=f'''<section class="section catalog-intro"><div class="shell"><p class="eyebrow">La tienda de Barbie Beiles</p><h1 class="page-title catalog-title">UNIVERSO<br><span>DELULU.</span></h1><h2 class="catalog-tagline">{e(V3['catalog']['tagline'])}</h2><p class="lead">{e(V3['catalog']['description'])}</p></div></section><section class="shell section" style="padding-top:30px"><div class="catalog-tools"><div class="filter-list" aria-label="Filtrar programas">{''.join(f'<button data-filter="{c}" aria-pressed="{str(c=="Todos").lower()}">{c}</button>' for c in ['Todos','Identidad','Abundancia','Bienestar','Práctica diaria'])}</div><p class="catalog-count" data-catalog-count aria-live="polite">11 PROGRAMAS</p></div><div class="catalog-grid">{''.join(cards)}</div></section><section class="section service-section"><div class="shell"><div class="section-heading"><p class="eyebrow">Trabajemos juntas</p><h2>Un espacio para lo que estás viviendo.</h2></div><div class="service-grid">{services}</div></div></section>'''
page('/universo-delulu','Universo Delulu | La tienda de Barbie Beiles','Workbooks, audios, cursos y prácticas de identidad, mentalidad y transformación.',catalog)

def ul(items):return '<ul class="clean-list">'+''.join('<li>'+e(x)+'</li>' for x in items)+'</ul>'
for p in PRODUCTS:
 hero_art=art(p) if p['kind']=='product' else f'<figure class="story-portrait"><img src="/assets/barbara-beiles-photo.png" alt="Barbie Beiles" width="800" height="1000"></figure>'
 body=f'''<div class="shell breadcrumb"><a href="/universo-delulu">UNIVERSO DELULU</a><span aria-hidden="true">/</span><span>{e(p['name'])}</span></div><section class="shell section product-hero">{hero_art}<div><p class="eyebrow">{e(p['format'])}</p><h1 class="product-title">{e(p['name'])}</h1><p class="lead">{e(p['lead'])}</p>{price(p)}<div class="button-row">{cta(p)}</div></div></section><section class="section product-details"><div class="shell detail-columns"><div><p class="eyebrow">{e(p['eyebrow'])}</p><h2>Haz espacio para tu próxima versión.</h2>{''.join('<p>'+e(t)+'</p>' for t in p['expandedBody'])}</div><div><h2>Es para ti si…</h2>{ul(p['intendedAudience'])}</div></div></section><section class="section detail-band"><div class="shell"><p class="eyebrow">Lo que vas a trabajar</p><h2>Del trabajo interno a tu vida diaria.</h2><div class="detail-three">{''.join('<article><p>'+e(t)+'</p></article>' for t in p['queTrabajas'])}</div></div></section><section class="shell section detail-columns"><div><p class="eyebrow">Tu experiencia</p><h2>Qué incluye</h2>{ul(p['incluye'])}</div><div><p class="eyebrow">Una forma de empezar</p><h2>Llévalo a tu rutina</h2>{ul(p['howToUse'])}</div></section><section class="section shell"><div class="faq"><h2>Antes de empezar</h2>{''.join('<details><summary>'+e(x['question'])+'</summary><p>'+e(x['answer'])+'</p></details>' for x in p['faqs'])}</div></section><section class="section product-closing"><div class="shell"><p class="eyebrow">Universo Delulu</p><h2>{e(p['eyebrow'])}</h2><div class="button-row">{cta(p)}{button('Seguir explorando','/universo-delulu','button button-light')}</div></div></section>'''
 page(p['url'],p['name']+' | Universo Delulu',p['eyebrow'],body)
for name,path,title,desc in [('about-body.html','/sobre-barbara','Sobre mí | Barbie Beiles','Identidad, mentalidad y transformación. La historia y la filosofía de Barbie Beiles.'),('experiences-body.html','/experiencias','Experiencias | Barbie Beiles','Encuentros, listas de interés y experiencias privadas con Barbie Beiles.')]:
 body=(ROOT/'source-material'/name).read_text().replace('href="/tienda"','href="/universo-delulu"').replace('/contacto?servicio=Evento%20privado"','/contacto?servicio=Evento%20privado%20%2F%20ponencia"')
 body=re.sub(r' <span aria-hidden="true">↗</span>','',body)
 page(path,title,desc,body)
contact_body='''<section class="shell section form-layout"><div><p class="eyebrow">Hablemos</p><h1>Cuéntame qué tienes en mente.</h1><p class="lead">Elige la experiencia, el acompañamiento o la colaboración que te interesa. Tu solicitud empieza aquí.</p><p class="contact-note" data-contact-context></p><p class="contact-note">Para encuentros sin fecha, este formulario registra tu interés; no es una reserva ni implica un cobro.</p><p class="contact-note">También puedes escribir a <a class="text-link" href="mailto:soporte@barbiebeiles.com">soporte@barbiebeiles.com</a>.</p><p class="contact-note"><a class="text-link" href="/privacidad">Privacidad de tu solicitud</a></p></div><div><iframe class="form-frame" data-contact-form data-tally-src="https://tally.so/embed/e56GEQ?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1" title="Solicitudes y experiencias de Barbie Beiles" loading="eager"></iframe><p class="contact-note">Si no ves el formulario, <a class="text-link" data-form-fallback href="https://tally.so/r/e56GEQ" target="_blank" rel="noopener">ábrelo aquí</a>.</p></div></section>'''
page('/contacto','Hablemos | Barbie Beiles','Solicita una sesión, una colaboración o únete a una lista de interés.',contact_body,scripts='<script async src="https://tally.so/widgets/embed.js"></script>')
privacy='''<section class="shell section privacy-copy"><p class="eyebrow">Contacto y solicitudes</p><h1 class="page-title">Privacidad de tus datos</h1><p class="lead">Este aviso explica el uso de los datos que compartes en el formulario de solicitudes y experiencias de Barbie Beiles.</p><h2>Qué información solicitas compartir</h2><p>El formulario pide tu nombre, correo electrónico y el servicio que te interesa. Según la experiencia, también puede pedir tu ciudad. El WhatsApp y el mensaje adicional son opcionales.</p><h2>Para qué se utiliza</h2><p>La información se recibe para gestionar y responder tu solicitud. Si eliges una lista de interés, permite contactarte sobre la próxima edición de esa experiencia. Este consentimiento no te inscribe automáticamente en una lista de publicidad general.</p><h2>El formulario y el carrito</h2><p>El formulario se aloja en Tally. Puedes consultar su <a href="https://tally.so/help/privacy-policy" target="_blank" rel="noopener">política de privacidad</a>. El carrito guarda únicamente los productos seleccionados en el almacenamiento local de tu navegador, para conservar tu selección al volver. Puedes borrarla al vaciar el carrito.</p><h2>Contacto sobre tus datos</h2><p>Para solicitar información sobre tu registro, su corrección o su eliminación, escribe a <a href="mailto:soporte@barbiebeiles.com">soporte@barbiebeiles.com</a> indicando el correo que utilizaste en el formulario.</p><h2>Servicios externos</h2><p>Al reproducir el podcast de Spotify o visitar una plataforma de pago externa, también aplican las condiciones y políticas de ese servicio. Este aviso describe la captura de solicitudes dentro de este sitio.</p></section>'''
page('/privacidad','Privacidad de tus solicitudes | Barbie Beiles','Uso de los datos compartidos en el formulario de Barbie Beiles.',privacy)
page('/carrito','Tu carrito | Universo Delulu','Revisa tu selección de programas de Universo Delulu.',f'<section class="shell section"><div class="cart-page" data-cart-page><p class="eyebrow">Universo Delulu</p><h1 class="page-title">Tu carrito</h1><p class="lead">Tu siguiente paso, elegido por ti.</p>{cart_content()}<div class="button-row">{button("Seguir explorando","/universo-delulu","button button-light")}</div></div></section>')
catalog_data=[{k:p[k] for k in ['slug','name','price','currency','kind','url','status','art','format']} for p in PRODUCTS]
for p in catalog_data:p['currency']=p['currency'] or 'USD'
(OUT/'catalog.json').write_text(json.dumps(catalog_data,ensure_ascii=False,indent=2))
# Keep existing campaign routes and add only ecosystem routes.
routes=json.loads((ROOT/'vercel.json').read_text())
new=[{'src':'/universo-delulu/?','dest':'/ecosistema/tienda.html'}, {'src':'/universo-delulu/([a-z0-9-]+)/?','dest':'/ecosistema/productos/$1.html'}, {'src':'/carrito/?','dest':'/ecosistema/carrito.html'}, {'src':'/contacto/?','dest':'/ecosistema/contacto.html'}, {'src':'/privacidad/?','dest':'/ecosistema/privacidad.html'}]
old=[r for r in routes['routes'] if r.get('src') not in [r['src'] for r in new]]
guards=[r for r in old if r.get('status') == 404]
routes['routes']=guards+new+[r for r in old if r not in guards]
(ROOT/'vercel.json').write_text(json.dumps(routes,indent=2)+'\n')
print(f'Generated {len(PRODUCTS)+7} pages and catalog records.')
