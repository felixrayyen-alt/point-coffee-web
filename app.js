// ==========================================
// 1. REGISTER GSAP PLUGIN — WAJIB PALING ATAS
// ==========================================
gsap.registerPlugin(ScrollTrigger);

// ==========================================
// 2. LENIS SMOOTH SCROLL — SATU SETUP DOANG
// ==========================================
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
});

// Sambungin Lenis ke GSAP ticker — cara paling stabil
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Sambungin Lenis scroll ke ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);

// ==========================================
// 3. CANVAS IMAGE SEQUENCE
// ==========================================
const canvas = document.getElementById("hero-canvas");
const ctx = canvas.getContext("2d");
const totalFrames = 192;
const images = [];
let loadedImages = 0;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    renderImage(currentFrame);
});

let currentFrame = 1; // track frame aktif

function renderImage(index) {
    let safeIndex = Math.max(1, Math.min(totalFrames, Math.round(index)));
    if (!images[safeIndex]) return;
    const img = images[safeIndex];
    if (img.width === 0 || img.height === 0) return;

    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    const ratio = Math.max(hRatio, vRatio);
    const cx = (canvas.width - img.width * ratio) / 2;
    const cy = (canvas.height - img.height * ratio) / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, img.width, img.height, cx, cy, img.width * ratio, img.height * ratio);
}

// Load semua frame
for (let i = 1; i <= totalFrames; i++) {
    const img = new Image();
    const frameNumber = i.toString().padStart(3, '0');
    img.src = `sequence/${frameNumber}.jpg`;

    img.onload = () => {
        images[i] = img;
        loadedImages++;

        const progress = Math.floor((loadedImages / totalFrames) * 100);
        document.getElementById('progress').innerText = `${progress}%`;
        document.getElementById('loader-bar').style.width = `${progress}%`;

        // Render frame 1 segera pas udah ke-load
        if (i === 1) renderImage(1);

        if (loadedImages === totalFrames) {
            initAnimations();
        }
    };

    img.onerror = () => {
        document.getElementById('error-log').innerText = `Gagal load: sequence/${frameNumber}.jpg`;
    };
}

// ==========================================
// 4. SEMUA ANIMASI GSAP
// ==========================================
function initAnimations() {

    // Sembunyiin preloader
    gsap.to("#preloader", {
        y: "-100%",
        duration: 1,
        ease: "power4.inOut",
        onComplete: () => {
            ScrollTrigger.refresh();
        }
    });

    // Animasi hero text: hilang saat sequence jalan, muncul lagi saat selesai
    const heroTextTl = gsap.timeline();

    heroTextTl
        .to(".hero-text", { opacity: 0, y: -50, duration: 0.1, ease: "power1.inOut" }) // Menghilang di awal scroll
        .to(".hero-text", { opacity: 0, duration: 0.8 }) // Tetap hilang selama animasi
        .to(".hero-text", { opacity: 1, y: 0, duration: 0.1, ease: "power1.inOut" }); // Muncul lagi di akhir sequence

    // IMAGE SEQUENCE — progress-based biar ga skip
    ScrollTrigger.create({
        trigger: "#hero-container",
        start: "top top",
        end: "+=350%",   // Kurangin panjang scroll biar lebih cepet (dari 600% jadi 350%)
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.1,      // Kurangin delay scrub biar lebih responsif (dari 0.5 ke 0.1)
        animation: heroTextTl, // Attach the timeline to this exact ScrollTrigger
        invalidateOnRefresh: true,
        onUpdate: (self) => {
            // Hitung frame langsung dari progress 0–1
            const frame = Math.max(1, Math.min(totalFrames, Math.round(self.progress * (totalFrames - 1)) + 1));
            if (frame !== currentFrame) {
                currentFrame = frame;
                renderImage(currentFrame);
            }
        }
    });

    // Counter angka
    document.querySelectorAll('.counter').forEach(counter => {
        const target = +counter.getAttribute('data-target');
        ScrollTrigger.create({
            trigger: ".stats-section",
            start: "top 80%",
            once: true,
            onEnter: () => {
                gsap.to(counter, {
                    innerHTML: target,
                    duration: 2,
                    snap: { innerHTML: 1 },
                    ease: "power2.out"
                });
            }
        });
    });

    // 👇 TAMBAHAN: Animasi About Section (Fade In & Typewriter) 👇

    // 1. Kotak About Fade In naik ke atas
    gsap.from(".about-glass-box", {
        scrollTrigger: {
            trigger: "#about-section",
            start: "top 80%",
        },
        y: 50,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out"
    });

    // 2. Teks About efek ngetik satu-satu pake SplitType
    const splitAbout = new SplitType('.about-paragraph', { types: 'chars' });

    gsap.from(splitAbout.chars, {
        scrollTrigger: {
            trigger: ".about-text-container",
            start: "top 75%",
        },
        opacity: 0,
        stagger: {
            amount: 2 // Seluruh teks selesai diketik dalam waktu 2 detik
        },
        ease: "none"
    });
    // 👆 SELESAI Animasi About 👆

    // Bento muncul
    gsap.from(".bento-card", {
        scrollTrigger: {
            trigger: ".bento-section",
            start: "top 80%",
        },
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out"
    });

    // Testimoni muncul
    gsap.from(".testi-card", {
        scrollTrigger: {
            trigger: ".testi-container",
            start: "top 80%",
        },
        x: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out"
    });
}

// ==========================================
// 5. UI INTERAKSI
// ==========================================

// Menu toggle
const menuBtn = document.getElementById("menu-btn");
const menuOverlay = document.getElementById("menu-overlay");
let menuOpen = false;

menuBtn.addEventListener("click", () => {
    menuOpen = !menuOpen;
    if (menuOpen) {
        menuOverlay.classList.add("active");
        menuBtn.innerText = "CLOSE";
        gsap.fromTo(".menu-links li a",
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.1, duration: 0.5, ease: "power2.out", delay: 0.2 }
        );
    } else {
        menuOverlay.classList.remove("active");
        menuBtn.innerText = "MENU";
    }
});

// Smooth Scroll Menu & About link dari Overlay
const overlayLinks = document.querySelectorAll('.menu-links a[href^="#"]');
overlayLinks.forEach(link => {
    link.addEventListener('click', function (e) {
        e.preventDefault();

        // Tutup overlay
        menuOpen = false;
        menuOverlay.classList.remove("active");
        menuBtn.innerText = "MENU";

        // Lenis scroll ke bagian ID yang dituju (About atau Menu)
        const targetId = this.getAttribute('href');
        lenis.scrollTo(targetId, { offset: -80 });
    });
});

// Spotlight bento
document.querySelectorAll('.bento-card.spotlight').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 40%)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.background = 'rgba(255,255,255,0.03)';
    });
});