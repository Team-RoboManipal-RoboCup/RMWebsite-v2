import { type MutableRefObject, type RefObject, useCallback, useEffect, useRef, useState } from "react";

/** Bottom of the phone reading header: the site's navigation (64px) plus its own height (46px). */
const COMPACT_BOTTOM = 110;

interface ReadingProgress {
	/** True once the page title has scrolled away. */
	readonly compact: boolean;
	/** The latest scroll position, readable after the page has started to change. */
	readonly lastY: MutableRefObject<number>;
	readonly measure: () => void;
}

/**
 * Fills the line under the double rule as the current entry is read. On phones a patent follows its index, so
 * there the count starts at the patent itself. Measured again when the entry grows (an open note, a loaded
 * image) or the window changes; writes straight to the element, so scrolling does not re-render the page.
 */
export function useReadingProgress(
	head: RefObject<HTMLElement>,
	stage: RefObject<HTMLElement>,
	bar: RefObject<HTMLElement>
): ReadingProgress {
	const [compact, setCompact] = useState(false);
	const lastY = useRef(0);

	const measure = useCallback((): void => {
		const content = stage.current;
		if (!content || !bar.current) return;
		const y = window.scrollY;
		lastY.current = y;
		const record = window.innerWidth <= 760 ? content.querySelector("[data-record]") : null;
		const start = record ? Math.max(0, record.getBoundingClientRect().top + y - COMPACT_BOTTOM - 10) : 0;
		const furthest = document.documentElement.scrollHeight - window.innerHeight;
		const end = Math.min(content.getBoundingClientRect().bottom + y - window.innerHeight, furthest);
		const read = end - start <= 1 ? Number(y + 1 >= start) : Math.min(1, Math.max(0, (y - start) / (end - start)));
		bar.current.style.transform = `scaleX(${read})`;
		bar.current.setAttribute("aria-valuenow", String(Math.round(read * 100)));
		setCompact(!!head.current && head.current.getBoundingClientRect().bottom <= COMPACT_BOTTOM + 1);
	}, [bar, head, stage]);

	useEffect(() => {
		let frame = 0;
		const schedule = (): void => {
			window.cancelAnimationFrame(frame);
			frame = window.requestAnimationFrame(measure);
		};
		const observer = new ResizeObserver(schedule);
		if (stage.current) observer.observe(stage.current);
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		schedule();
		return (): void => {
			window.cancelAnimationFrame(frame);
			observer.disconnect();
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
		};
	}, [measure, stage]);

	return { compact, lastY, measure };
}
