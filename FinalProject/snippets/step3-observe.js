// Paste inside the SAME map.on('load'), between STEP 3 START and STEP 3 END.
let observer;

function observeChapters() {
    if (observer) observer.disconnect();
    const visible = new Set();
    const margin = Math.floor(window.innerHeight * 0.45);

    observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
        });

        // If two sections overlap the band, compare their section centers.
        const distance = section => {
            const rect = section.getBoundingClientRect();
            return Math.abs((rect.top + rect.bottom) / 2 - window.innerHeight / 2);
        };
        const nearest = [...visible].sort((a, b) => distance(a) - distance(b))[0];
        if (nearest) activateChapter(Number(nearest.dataset.index));
    }, {
        root: null,
        rootMargin: '-' + margin + 'px 0px -' + margin + 'px 0px',
        threshold: 0
    });

    steps.forEach(step => observer.observe(step));
}

observeChapters(); // Register detection; later callbacks activate chapters.
window.addEventListener('resize', observeChapters);
