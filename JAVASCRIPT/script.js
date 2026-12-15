 //JAVASCRIPT 
    
        (function () {
            const menuToggle = document.getElementById("menuToggle");
            const navLinks = document.getElementById("navLinks");

            if (menuToggle && navLinks) {
                menuToggle.addEventListener("click", () => {
                    const isOpen = navLinks.classList.toggle("open");
                    menuToggle.setAttribute("aria-expanded", String(isOpen));
                });
            }

            const track = document.getElementById("carouselTrack");
            const slides = track ? Array.from(track.children) : [];
            const prevBtn = document.getElementById("prevSlide");
            const nextBtn = document.getElementById("nextSlide");
            const dots = Array.from(document.querySelectorAll("#carouselDots .dot"));

            let currentIndex = 0;

            function updateCarousel(index) {
                if (!track || slides.length === 0) return;
                currentIndex = (index + slides.length) % slides.length;
                track.style.transform = `translateX(-${currentIndex * 100}%)`;

                dots.forEach((dot, idx) => {
                    dot.classList.toggle("active", idx === currentIndex);
                });
            }

            if (prevBtn) {
                prevBtn.addEventListener("click", () => updateCarousel(currentIndex - 1));
            }

            if (nextBtn) {
                nextBtn.addEventListener("click", () => updateCarousel(currentIndex + 1));
            }

            dots.forEach((dot, idx) => {
                dot.addEventListener("click", () => updateCarousel(idx));
            });

            if (slides.length > 1) {
                setInterval(() => updateCarousel(currentIndex + 1), 5500);
            }
        })();
    