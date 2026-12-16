const toc = document.getElementById('toc');
const headings = Array.from(document.querySelectorAll<HTMLElement>('main :is(h2, h3)'));
const sectionHeadings = headings.filter((heading) => heading.matches('h2:not(.sr-only)'));
const firstHeading = sectionHeadings[0];
const lastHeading = sectionHeadings.at(-1);

if (toc && firstHeading && lastHeading) {
  let ticking = false;
  const scheduleUpdate = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const firstHeadingTop = firstHeading.offsetTop;
        const lastHeadingBottom = lastHeading.offsetTop + lastHeading.offsetHeight;
        toc.classList.toggle(
          'visible',
          scrollTop >= firstHeadingTop && scrollTop <= lastHeadingBottom
        );

        // Calculate the heading currently in the viewport
        let currentActive: HTMLElement | null = null;
        for (let i = 0; i < headings.length; i++) {
          const heading = headings[i];
          if (heading.offsetTop <= scrollTop + 50 /* 50px to trigger early */) {
            currentActive = heading;
          } else {
            break;
          }
        }

        // Set the corresponding TOC link to active
        document.querySelectorAll('.toc a').forEach((link) => {
          link.classList.remove('active');
        });
        if (currentActive) {
          const id = currentActive.getAttribute('id');
          const tocLink = document.querySelector(`.toc a[href="#${id}"]`);
          if (tocLink) {
            tocLink.classList.add('active');
            // Scroll the currently active TOC link into view
            tocLink.scrollIntoView({
              behavior: 'smooth',
              block: 'nearest',
            });
          }
        }

        ticking = false;
      });

      ticking = true;
    }
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('pageshow', scheduleUpdate);
  scheduleUpdate();
}
