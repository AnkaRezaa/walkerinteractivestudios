const menu = document.querySelector('nav');
const toggle = document.querySelector('#menuToggle');
function setMenu(open) {
    menu.classList.toggle('active', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? '×' : '☰';
}
toggle.onclick = () => setMenu(!menu.classList.contains('active'));
document.querySelector('header').addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
});

const sections = [...document.querySelectorAll('section[id]')];
const links = document.querySelectorAll('nav a');
function updateNavigation() {
    let current = sections[0];
    sections.forEach(section => {
        if (section.getBoundingClientRect().top <= 150) current = section;
    });
    links.forEach(link => link.classList.toggle('active', link.hash === '#' + current.id));
}
window.addEventListener('scroll', updateNavigation, { passive: true });
updateNavigation();

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => window.gsap && !reduced.matches;
const reel = document.querySelector('#reel');
const video = reel.querySelector('video');
const playButton = document.querySelector('#play');

function setReelOpen(open) {
    reel.hidden = !open;
    playButton.setAttribute('aria-expanded', String(open));
    window.ScrollTrigger?.refresh();
    if (open) {
        video.play().catch(() => { /* Native controls remain available. */ });
        if (motion()) gsap.fromTo(reel, {opacity:0}, {opacity:1, duration:.3, overwrite:true});
        video.focus({preventScroll:true});
    } else {
        video.pause();
        playButton.focus({preventScroll:true});
    }
    (open ? reel : playButton).scrollIntoView({
        block:'center', behavior:reduced.matches ? 'instant' : 'smooth'
    });
}
playButton.onclick = () => setReelOpen(reel.hidden);
reel.querySelector('button').onclick = () => setReelOpen(false);
reel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.fullscreenElement) setReelOpen(false);
});

// Build the still artwork first so every card also works without animation.
function drawShapes(selector, count, shape) {
    document.querySelector(selector).innerHTML = Array.from(
        {length: count}, (_, index) => shape(index)
    ).join('');
}
drawShapes('.flow .pattern', 24, i =>
    `<ellipse cx="${76 + i * 10.8}" cy="${120 + 37 * Math.sin(i * Math.PI / 12)}" rx="47" ry="69"/>`
);
drawShapes('.layers .pattern', 15, i =>
    `<rect x="${40 + i * 11}" y="${18 + i * 5}" width="165" height="134" rx="8"
        transform="rotate(${i * 3 - 21} ${122 + i * 11} ${85 + i * 5})"/>`
);
const sprite = [
    '..#.....#..',
    '...#...#...',
    '..#######..',
    '.##..#..##.',
    '###########',
    '#.#######.#',
    '#.#.....#.#',
    '...##.##...'
].join('');
drawShapes('.arcade .pattern', sprite.length, i => sprite[i] === '#' ?
    `<rect x="${79 + i % 11 * 22}" y="${32 + Math.floor(i / 11) * 22}" width="20" height="20"/>` : ''
);

if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({defaults:{ease:'power4.out',duration:1.1}})
            .from('.sun',{scale:.1,opacity:0})
            .set('.art img', {clipPath:'url(#walker-panels)'}, 0)
            .fromTo('#walker-panels rect', {attr:{y:1}}, {
                attr:{y:0}, duration:1.05, stagger:{each:.095, from:'center'}
            }, .08)
            .set('.art img', {clearProps:'clipPath'})
            .from('h1 b',{yPercent:110,stagger:.13},.14)
            .from('.intro .label, .intro p, .intro .actions, .baseline',{y:20,opacity:0,stagger:.09},.42);

        const patterns = [
            ['.flow', {x:-42, y: i => i % 2 ? -45 : 45}],
            ['.layers', {x:i => (7 - i) * 11, y:i => (7 - i) * 5}],
            ['.arcade', {y:i => i % 2 ? 130 : -130, opacity:0}]
        ];
        patterns.forEach(([selector, start]) => {
            const panel = document.querySelector(selector);
            gsap.from(panel.querySelectorAll('.pattern > *'), {
                ...start, ease:'power2.out', stagger:{amount:.5, from:'center'},
                scrollTrigger:{trigger:panel, start:'top 95%', end:'center 60%', scrub:.4}
            });
        });

        gsap.to('.orbit', {
            rotation:135, ease:'none',
            scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:1}
        });
        gsap.to('.ticker div', {
            xPercent:-40, ease:'none',
            scrollTrigger:{trigger:'.ticker',start:'top bottom',end:'bottom top',scrub:.5}
        });
        gsap.from('#contact h2', {
            y:48, opacity:0, duration:.8,
            scrollTrigger:{trigger:'#contact',start:'top 90%',once:true}
        });
        document.querySelectorAll('.steps article').forEach(step => {
            gsap.fromTo(step,{opacity:.42, y:30},{opacity:1, y:0,
                scrollTrigger:{trigger:step,start:'top 90%',end:'top 58%',scrub:.35}});
        });
        gsap.from('.demo:first-of-type .screen', {
            clipPath:'inset(0 45% 0 45%)',
            scrollTrigger:{trigger:'#portfolio',start:'top 80%',end:'top 25%',scrub:.45}
        });
        gsap.to('.progress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:true}});
        gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
            trigger:'#hero',start:'top top',end:'bottom top',scrub:.5
        }})
            .to('.sun',{scale:1.65,yPercent:18},0)
            .to('.art img',{scale:1.12,yPercent:10},0)
            .to('h1 span:first-child',{xPercent:16},0)
            .to('h1 span:last-child',{xPercent:-18},0);

        ScrollTrigger.batch('.reveal:not(.service-card)', {
            start:'top 94%',once:true,
            onEnter: elements => gsap.from(elements,{
                opacity:0,y:52,stagger:.09,duration:.85,ease:'power3.out',clearProps:'transform,opacity'
            })
        });
    });
    media.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const cleanups = Array.from(document.querySelectorAll('.service-card'), card => {
            const zoom = gsap.to(card.querySelector('.pattern'), {
                paused:true, scale:1.08, rotation:-5, duration:.45, ease:'power2.out'
            });
            const update = () => card.matches(':hover, :focus-within') ? zoom.play() : zoom.reverse();
            const events = ['mouseenter','mouseleave','focusin','focusout'];
            events.forEach(name => card.addEventListener(name, update));
            return () => events.forEach(name => card.removeEventListener(name, update));
        });
        const move = gsap.quickTo('.art','x',{duration:.7,ease:'power3.out'});
        const track = event => move((event.clientX / innerWidth - .5) * 36);
        window.addEventListener('pointermove',track);
        return () => {
            cleanups.forEach(cleanup => cleanup());
            window.removeEventListener('pointermove',track);
        };
    });
}

// Fit the title with both the local fallback and the loaded display font.
const title = document.querySelector('h1');
function fitTitle() {
    const lines = title.querySelectorAll('b');
    const widest = Math.max(...Array.from(lines, line => line.offsetWidth));
    const scale = Math.min(1, title.clientWidth / widest);
    lines.forEach(line => {
        line.style.transformOrigin = 'left';
        line.style.scale = scale + ' 1';
    });
}
fitTitle();
document.fonts.ready.then(fitTitle);
window.addEventListener('resize', fitTitle);

const demos = document.querySelectorAll('.demo');
const tabs = document.querySelectorAll('[data-demo]');
const arena = document.querySelector('.arena');
const start = document.querySelector('#start');
const target = document.querySelector('#target');
const score = document.querySelector('#score');
const board = document.querySelector('#scoreboard');
let hits, since;

function resetGame() {
    target.hidden = true;
    board.hidden = false;
    board.textContent = 'Signal';
    score.textContent = '';
    start.textContent = 'Mulai bermain';
}
tabs.forEach(tab => {
    tab.onclick = () => {
        if (tab.getAttribute('aria-pressed') === 'true') return;
        resetGame();
        tabs.forEach(item => item.setAttribute('aria-pressed', item === tab));
        demos.forEach(demo => demo.hidden = demo.id !== tab.dataset.demo);
        const active = document.getElementById(tab.dataset.demo);
        if (motion()) gsap.fromTo(active.children, {opacity:0,y:24},
            {opacity:1,y:0,duration:.5,stagger:.07,overwrite:true});
        window.ScrollTrigger?.refresh();
    };
});

const poster = document.querySelector('.poster');
const themes = document.querySelectorAll('.themes button');
themes.forEach((theme, index) => {
    theme.onclick = () => {
        themes.forEach(item => item.setAttribute('aria-pressed', item === theme));
        poster.dataset.theme = index;
        if (motion()) gsap.fromTo(poster.children,{y:18,rotation:-5,opacity:0},
            {y:0,rotation:0,opacity:1,duration:.45,stagger:.05,overwrite:true});
    };
});

const qty = document.querySelector('#qty');
const rupiah = new Intl.NumberFormat('id-ID', {style:'currency',currency:'IDR',maximumFractionDigits:0});
function report() {
    const count = Number(qty.value);
    document.querySelector('#orders').textContent = count;
    document.querySelector('#total').textContent = rupiah.format(count * 75000) + ' / ' + count + ' unit';
    document.querySelector('.bars').style.transform = 'scaleX(' + count / 100 + ')';
}
qty.oninput = report;
report();

function moveTarget() {
    const x = 12 + Math.random() * 76;
    const y = 16 + Math.random() * 68;
    target.style.left = x + '%';
    target.style.top = y + '%';
    score.textContent = hits + ' / 5 tertangkap';
    if (motion()) gsap.fromTo(target,{scale:.65},{scale:1,duration:.2,overwrite:true});
}
start.onclick = () => {
    hits = 0;
    board.hidden = true;
    target.hidden = false;
    start.textContent = 'Ulangi';
    moveTarget();
    target.focus();
    since = performance.now();
};
target.onclick = () => {
    hits++;
    if (hits < 5) return moveTarget();
    board.textContent = ((performance.now() - since) / 1000).toFixed(2).replace('.', ',') + ' s';
    board.hidden = false;
    target.hidden = true;
    score.textContent = 'Semua sinyal tertangkap dalam ' + board.textContent + '.';
    start.focus({preventScroll:true});
};
