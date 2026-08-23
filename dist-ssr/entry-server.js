import { renderToString } from "react-dom/server";
import { Component, Suspense, createContext, createElement, lazy, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/data/site.ts
/**
* Single source of truth for brand facts, navigation and contact details.
* Change SITE_URL when the production domain is attached — it is used for
* canonical links, Open Graph URLs and the sitemap.
*/
var SITE_URL = "https://bronaxis.com";
var BRAND = {
	name: "BRONAXIS",
	tagline: "AI Automation • Software • Digital Systems",
	trustLine: "AI Automation • Software • Security • Growth Systems"
};
var CONTACT = {
	email: "paulbivanjit@gmail.com",
	phone: "+91 70023 03764",
	phoneHref: "+917002303764"
};
var SOCIALS = [
	{
		label: "GitHub",
		handle: "Bivanjit",
		href: "https://github.com/Bivanjit",
		icon: "github"
	},
	{
		label: "LinkedIn",
		handle: "Bivanjit Paul",
		href: "https://www.linkedin.com/in/bivanjit-paul-29758a286/",
		icon: "linkedin"
	},
	{
		label: "X",
		handle: "term.ronin",
		href: "https://x.com/term.ronin",
		icon: "x"
	},
	{
		label: "Instagram",
		handle: "bivan7x",
		href: "https://instagram.com/bivan7x",
		icon: "instagram"
	}
];
var FEATURED_REPO = "https://github.com/Bivanjit/ai-ops-request-triage";
var NAV_LINKS = [
	{
		label: "Services",
		href: "/#services",
		id: "services"
	},
	{
		label: "Work",
		href: "/#work",
		id: "work"
	},
	{
		label: "Process",
		href: "/#process",
		id: "process"
	},
	{
		label: "About",
		href: "/#about",
		id: "about"
	},
	{
		label: "Contact",
		href: "/#contact",
		id: "contact"
	}
];
/** Repeated verbatim wherever security work is described. */
var AUTHORIZATION_NOTICE = "Security testing is performed only on systems where the client has explicit authorization.";
//#endregion
//#region src/lib/router.tsx
var RouterContext = createContext(null);
function normalizePath(input) {
	const trimmed = input.split("?")[0].split("#")[0].replace(/\/+$/, "");
	return trimmed === "" ? "/" : trimmed;
}
function RouterProvider({ initialPath, children }) {
	const [path, setPath] = useState(() => normalizePath(initialPath));
	const scrollIntent = useRef(null);
	useEffect(() => {
		const onPopState = () => setPath(normalizePath(window.location.pathname));
		window.addEventListener("popstate", onPopState);
		return () => window.removeEventListener("popstate", onPopState);
	}, []);
	useEffect(() => {
		const intent = scrollIntent.current;
		scrollIntent.current = null;
		if (!intent) return;
		const target = intent.hash ? document.getElementById(intent.hash) : null;
		if (target) target.scrollIntoView();
		else window.scrollTo({
			top: 0,
			left: 0
		});
	}, [path]);
	const navigate = useCallback((to) => {
		const url = new URL(to, window.location.href);
		const next = normalizePath(url.pathname);
		const hash = url.hash.slice(1);
		if (next === normalizePath(window.location.pathname)) {
			if (hash) {
				const target = document.getElementById(hash);
				if (target) {
					window.history.pushState({}, "", url.pathname + url.hash);
					target.scrollIntoView({ behavior: "smooth" });
					return;
				}
			}
			window.scrollTo({
				top: 0,
				left: 0,
				behavior: "smooth"
			});
			return;
		}
		scrollIntent.current = { hash };
		window.history.pushState({}, "", url.pathname + url.hash);
		setPath(next);
	}, []);
	const value = useMemo(() => ({
		path,
		navigate
	}), [path, navigate]);
	return /* @__PURE__ */ jsx(RouterContext.Provider, {
		value,
		children
	});
}
function useRouter() {
	const value = useContext(RouterContext);
	if (!value) throw new Error("useRouter must be used inside RouterProvider");
	return value;
}
function isExternal(href) {
	return /^(?:[a-z]+:)?\/\//i.test(href) || /^(?:mailto|tel):/i.test(href);
}
/**
* Internal links are intercepted; external links get the usual safety rel.
* Same-page hash links are left to the browser so native smooth scrolling and
* hash history keep working.
*/
function Link({ href, onClick, children, ...rest }) {
	const { navigate } = useRouter();
	if (isExternal(href)) {
		const isHttp = /^(?:https?:)?\/\//i.test(href);
		return /* @__PURE__ */ jsx("a", {
			href,
			...isHttp ? {
				target: "_blank",
				rel: "noopener noreferrer"
			} : {},
			onClick,
			...rest,
			children
		});
	}
	return /* @__PURE__ */ jsx("a", {
		href,
		onClick: (event) => {
			onClick?.(event);
			if (event.defaultPrevented) return;
			if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const url = new URL(href, window.location.href);
			if (normalizePath(url.pathname) === normalizePath(window.location.pathname) && url.hash) return;
			event.preventDefault();
			navigate(href);
		},
		...rest,
		children
	});
}
//#endregion
//#region src/components/ui/Glyphs.tsx
var base = {
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.25,
	strokeLinecap: "square",
	strokeLinejoin: "miter",
	"aria-hidden": true,
	focusable: false
};
/** One input, a decision node, three routed outputs. */
function GlyphRouting(props) {
	return /* @__PURE__ */ jsxs("svg", {
		...base,
		...props,
		children: [
			/* @__PURE__ */ jsx("path", { d: "M2 12h6" }),
			/* @__PURE__ */ jsx("path", { d: "M10 8.5 13.5 12 10 15.5 6.5 12Z" }),
			/* @__PURE__ */ jsx("path", { d: "M13.5 12H16V4.5h5M16 12h5M16 12v7.5h5" }),
			/* @__PURE__ */ jsx("rect", {
				x: "20",
				y: "3.5",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "20",
				y: "11",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "20",
				y: "18.5",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			})
		]
	});
}
/** Client, server and data tiers bound by a single spine. */
function GlyphStack(props) {
	return /* @__PURE__ */ jsxs("svg", {
		...base,
		...props,
		children: [
			/* @__PURE__ */ jsx("path", { d: "M3 5h18M3 12h18M3 19h18" }),
			/* @__PURE__ */ jsx("path", { d: "M6.5 5v14" }),
			/* @__PURE__ */ jsx("rect", {
				x: "5.5",
				y: "4",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "5.5",
				y: "11",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "5.5",
				y: "18",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("path", { d: "M17.5 2.5v5" })
		]
	});
}
/** Probes against a perimeter: two stopped, one crossing and flagged. */
function GlyphPerimeter(props) {
	return /* @__PURE__ */ jsxs("svg", {
		...base,
		...props,
		children: [
			/* @__PURE__ */ jsx("path", { d: "M13 2.5v19" }),
			/* @__PURE__ */ jsx("path", { d: "M2.5 7h8.5M2.5 17h8.5" }),
			/* @__PURE__ */ jsx("path", { d: "M11 5.5v3M11 15.5v3" }),
			/* @__PURE__ */ jsx("path", { d: "M2.5 12h16" }),
			/* @__PURE__ */ jsx("path", {
				d: "M18.5 9.5 21.5 12l-3 2.5Z",
				fill: "currentColor"
			})
		]
	});
}
/** An application shell: chrome bar, sidebar, content pane. */
function GlyphAppShell(props) {
	return /* @__PURE__ */ jsxs("svg", {
		...base,
		...props,
		children: [
			/* @__PURE__ */ jsx("path", { d: "M3 4h18v16H3Z" }),
			/* @__PURE__ */ jsx("path", { d: "M3 8.5h18M9.5 8.5V20" }),
			/* @__PURE__ */ jsx("rect", {
				x: "5",
				y: "5.5",
				width: "1.75",
				height: "1.75",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("path", { d: "M12.5 12h6M12.5 15.5h4" })
		]
	});
}
/** Prospects narrowing through qualification gates to one accepted record. */
function GlyphFunnel(props) {
	return /* @__PURE__ */ jsxs("svg", {
		...base,
		...props,
		children: [
			/* @__PURE__ */ jsx("path", { d: "M2 5h6M2 10h6M2 14.5h6M2 19h6" }),
			/* @__PURE__ */ jsx("path", { d: "M9 3.5v17" }),
			/* @__PURE__ */ jsx("path", { d: "M10 7.5h5M10 12h5M10 16.5h5" }),
			/* @__PURE__ */ jsx("path", { d: "M16 6v12" }),
			/* @__PURE__ */ jsx("path", { d: "M17 12h3.5" }),
			/* @__PURE__ */ jsx("rect", {
				x: "20",
				y: "11",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			})
		]
	});
}
/** Orthogonal traces meeting at a junction — orchestration between systems. */
function GlyphCircuit(props) {
	return /* @__PURE__ */ jsxs("svg", {
		...base,
		...props,
		children: [
			/* @__PURE__ */ jsx("path", { d: "M2.5 5.5h9v8h9" }),
			/* @__PURE__ */ jsx("path", { d: "M11.5 13.5v7h6" }),
			/* @__PURE__ */ jsx("path", { d: "M2.5 18h4v-4.5h5" }),
			/* @__PURE__ */ jsx("rect", {
				x: "10.25",
				y: "12.25",
				width: "2.5",
				height: "2.5",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "2",
				y: "4.5",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "20",
				y: "12.5",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "16.5",
				y: "19.5",
				width: "2",
				height: "2",
				fill: "currentColor",
				stroke: "none"
			})
		]
	});
}
var SERVICE_GLYPHS = {
	routing: GlyphRouting,
	stack: GlyphStack,
	perimeter: GlyphPerimeter,
	appShell: GlyphAppShell,
	funnel: GlyphFunnel,
	circuit: GlyphCircuit
};
/** A node on an axis: crosshair plus a filled decision diamond. The inner
*  diamond is punched out in the surface colour, so the mark inverts correctly
*  in the navy footer without a second copy of the artwork. */
function LogoMark({ className }) {
	return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 22 22",
		className,
		"aria-hidden": true,
		focusable: "false",
		children: [
			/* @__PURE__ */ jsx("path", {
				d: "M11 1v20M1 11h20",
				stroke: "currentColor",
				strokeOpacity: "0.32",
				strokeWidth: "1"
			}),
			/* @__PURE__ */ jsx("path", {
				d: "M11 5 17 11l-6 6-6-6Z",
				fill: "var(--color-blue)"
			}),
			/* @__PURE__ */ jsx("path", {
				d: "M11 8.2 13.8 11 11 13.8 8.2 11Z",
				fill: "var(--color-paper)"
			})
		]
	});
}
function IconArrow({ className }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 16 12",
		className,
		fill: "none",
		"aria-hidden": true,
		focusable: "false",
		children: /* @__PURE__ */ jsx("path", {
			d: "M1 6h12M9.5 2 13.5 6l-4 4",
			stroke: "currentColor",
			strokeWidth: "1.3",
			strokeLinecap: "square"
		})
	});
}
function IconShield({ className }) {
	return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 16 16",
		className,
		fill: "none",
		"aria-hidden": true,
		focusable: "false",
		children: [/* @__PURE__ */ jsx("path", {
			d: "M8 1.5 13.5 3.5v4.2c0 3.2-2.3 5.6-5.5 6.8-3.2-1.2-5.5-3.6-5.5-6.8V3.5Z",
			stroke: "currentColor",
			strokeWidth: "1.15"
		}), /* @__PURE__ */ jsx("path", {
			d: "M5.6 8 7.4 9.9 10.6 6.3",
			stroke: "currentColor",
			strokeWidth: "1.15"
		})]
	});
}
var SOCIAL_PATHS = {
	github: "M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a12.5 12.5 0 0 1 6 0C17.2 4 18.2 4.3 18.2 4.3c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z",
	linkedin: "M20.45 20.45h-3.56v-5.57c0-1.33 0-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.04c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
	x: "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.63 7.58H.47l8.6-9.83L0 1.15h7.59l5.25 6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3Z"
};
function SocialIcon({ name, className }) {
	if (name === "instagram") return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		className,
		"aria-hidden": true,
		focusable: "false",
		children: /* @__PURE__ */ jsx("path", {
			fillRule: "evenodd",
			fill: "currentColor",
			d: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 1.8A3.2 3.2 0 0 0 3.8 7v10A3.2 3.2 0 0 0 7 20.2h10a3.2 3.2 0 0 0 3.2-3.2V7A3.2 3.2 0 0 0 17 3.8ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 1.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4Zm5.3-3.15a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z"
		})
	});
	const path = SOCIAL_PATHS[name];
	if (!path) return null;
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		className,
		"aria-hidden": true,
		focusable: "false",
		children: /* @__PURE__ */ jsx("path", {
			d: path,
			fill: "currentColor"
		})
	});
}
//#endregion
//#region src/components/layout/Footer.tsx
/** Evaluated once per build and once per page load; the two can only differ
*  across a new year, so the copyright line opts out of hydration warnings. */
var YEAR = (/* @__PURE__ */ new Date()).getFullYear();
var SECTION_LINKS = [
	{
		label: "Services",
		href: "/#services"
	},
	{
		label: "Work",
		href: "/#work"
	},
	{
		label: "Process",
		href: "/#process"
	},
	{
		label: "About",
		href: "/#about"
	},
	{
		label: "Contact",
		href: "/#contact"
	}
];
var SITE_LINKS = [{
	label: "Privacy",
	href: "/privacy"
}, {
	label: "Terms",
	href: "/terms"
}];
function LinkColumn({ heading, links }) {
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
		className: "label text-muted",
		children: heading
	}), /* @__PURE__ */ jsx("ul", {
		className: "mt-5 space-y-3",
		children: links.map((link) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
			href: link.href,
			className: "text-[0.9375rem] text-slate transition-colors duration-300 hover:text-ink",
			children: link.label
		}) }, link.label))
	})] });
}
function Footer() {
	return /* @__PURE__ */ jsxs("footer", {
		className: "tone-dark bg-navy",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "shell grid gap-12 py-16 md:grid-cols-2 md:py-20 lg:grid-cols-12",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-5",
				children: [
					/* @__PURE__ */ jsxs(Link, {
						href: "/",
						className: "group inline-flex items-center gap-2.5 text-ink",
						children: [/* @__PURE__ */ jsx(LogoMark, { className: "w-[1.375rem] shrink-0 transition-transform duration-500 ease-out-expo group-hover:rotate-90" }), /* @__PURE__ */ jsx("span", {
							className: "font-mid text-[0.9375rem] font-semibold tracking-[0.16em]",
							children: BRAND.name
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "tech mt-5 max-w-[34ch] text-muted",
						children: BRAND.tagline
					}),
					/* @__PURE__ */ jsx("a", {
						href: `mailto:${CONTACT.email}`,
						className: "link mt-8 inline-block text-[0.9375rem] text-slate",
						children: CONTACT.email
					})
				]
			}), /* @__PURE__ */ jsxs("nav", {
				"aria-label": "Footer",
				className: "grid grid-cols-2 gap-8 md:col-span-2 lg:col-span-5 lg:col-start-7",
				children: [/* @__PURE__ */ jsx(LinkColumn, {
					heading: "Sections",
					links: SECTION_LINKS
				}), /* @__PURE__ */ jsx(LinkColumn, {
					heading: "Site",
					links: SITE_LINKS
				})]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "shell flex flex-col gap-5 border-t border-rule py-7 sm:flex-row sm:items-center sm:justify-between",
			children: [
				/* @__PURE__ */ jsxs("p", {
					className: "tech text-muted",
					suppressHydrationWarning: true,
					children: [
						"© ",
						YEAR,
						" ",
						BRAND.name
					]
				}),
				/* @__PURE__ */ jsx("ul", {
					className: "flex items-center gap-5",
					children: SOCIALS.map((social) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
						href: social.href,
						target: "_blank",
						rel: "noopener noreferrer",
						"aria-label": `${social.label} — ${social.handle}`,
						className: "block text-muted transition-colors duration-300 hover:text-blue",
						children: /* @__PURE__ */ jsx(SocialIcon, {
							name: social.icon,
							className: "size-[1.0625rem]"
						})
					}) }, social.label))
				}),
				/* @__PURE__ */ jsx("p", {
					className: "tech text-muted",
					children: "Built with React, TypeScript and Three.js"
				})
			]
		})]
	});
}
//#endregion
//#region src/lib/hooks.ts
var revealObserver = null;
var revealCallbacks = /* @__PURE__ */ new WeakMap();
function getRevealObserver() {
	if (revealObserver) return revealObserver;
	revealObserver = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			const callback = revealCallbacks.get(entry.target);
			revealCallbacks.delete(entry.target);
			revealObserver?.unobserve(entry.target);
			callback?.();
		}
	}, { rootMargin: "0px 0px -8% 0px" });
	return revealObserver;
}
/** Fires once when the element first enters the viewport. */
function useReveal() {
	const ref = useRef(null);
	const [revealed, setRevealed] = useState(false);
	useEffect(() => {
		const element = ref.current;
		if (!element || revealed) return;
		if (typeof IntersectionObserver === "undefined") {
			setRevealed(true);
			return;
		}
		revealCallbacks.set(element, () => setRevealed(true));
		getRevealObserver().observe(element);
		return () => {
			revealCallbacks.delete(element);
			revealObserver?.unobserve(element);
		};
	}, [revealed]);
	return [ref, revealed];
}
/** Reveals an element once it first scrolls into view. */
function useInView(options) {
	const ref = useRef(null);
	const [inView, setInView] = useState(false);
	const once = options?.once ?? true;
	const rootMargin = options?.rootMargin ?? "0px 0px -10% 0px";
	const threshold = options?.threshold ?? 0;
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		if (typeof IntersectionObserver === "undefined") {
			setInView(true);
			return;
		}
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) {
				setInView(true);
				if (once) observer.disconnect();
			} else if (!once) setInView(false);
		}, {
			rootMargin,
			threshold
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [
		once,
		rootMargin,
		threshold
	]);
	return [ref, inView];
}
function useMediaQuery(query) {
	const [matches, setMatches] = useState(false);
	useEffect(() => {
		const mq = window.matchMedia(query);
		setMatches(mq.matches);
		const onChange = (event) => setMatches(event.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, [query]);
	return matches;
}
function usePrefersReducedMotion() {
	return useMediaQuery("(prefers-reduced-motion: reduce)");
}
/** True once the page has scrolled past `threshold` pixels. */
function useScrolled(threshold = 12) {
	const [scrolled, setScrolled] = useState(false);
	useEffect(() => {
		let frame = 0;
		const read = () => {
			frame = 0;
			setScrolled(window.scrollY > threshold);
		};
		const onScroll = () => {
			if (frame) return;
			frame = requestAnimationFrame(read);
		};
		read();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			if (frame) cancelAnimationFrame(frame);
		};
	}, [threshold]);
	return scrolled;
}
/**
* Which of the given section ids is currently crossing the middle of the
* viewport. Used for the navigation's current-section indicator.
*/
function useActiveSection(ids, enabled = true) {
	const [active, setActive] = useState(null);
	useEffect(() => {
		if (!enabled) {
			setActive(null);
			return;
		}
		if (typeof IntersectionObserver === "undefined") return;
		const elements = ids.map((id) => document.getElementById(id)).filter((element) => element !== null);
		if (elements.length === 0) return;
		const visible = /* @__PURE__ */ new Set();
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) visible.add(entry.target.id);
			else visible.delete(entry.target.id);
			setActive(ids.find((id) => visible.has(id)) ?? null);
		}, { rootMargin: "-45% 0px -48% 0px" });
		elements.forEach((element) => observer.observe(element));
		return () => observer.disconnect();
	}, [ids, enabled]);
	return active;
}
/**
* Reports 0 → 1 as an element travels through the viewport. The callback runs
* inside a single rAF-throttled scroll listener so consumers can write straight
* to a CSS custom property without re-rendering.
*/
function useScrollProgress(onProgress) {
	const ref = useRef(null);
	const callback = useRef(onProgress);
	callback.current = onProgress;
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		let frame = 0;
		const measure = () => {
			frame = 0;
			const rect = element.getBoundingClientRect();
			const viewport = window.innerHeight;
			const span = rect.height + viewport * .35;
			const travelled = viewport * .85 - rect.top;
			callback.current(Math.min(1, Math.max(0, travelled / Math.max(span * .55, 1))));
		};
		const schedule = () => {
			if (frame) return;
			frame = requestAnimationFrame(measure);
		};
		measure();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			if (frame) cancelAnimationFrame(frame);
		};
	}, []);
	return ref;
}
/** Locks page scrolling without the layout shift of `overflow: hidden`. */
function useScrollLock(locked) {
	useEffect(() => {
		if (!locked) return;
		const { body } = document;
		const previousOverflow = body.style.overflow;
		const previousPadding = body.style.paddingRight;
		const scrollbar = window.innerWidth - document.documentElement.clientWidth;
		body.style.overflow = "hidden";
		if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
		return () => {
			body.style.overflow = previousOverflow;
			body.style.paddingRight = previousPadding;
		};
	}, [locked]);
}
//#endregion
//#region src/components/ui/Button.tsx
var VARIANTS = {
	primary: "btn btn-primary",
	ghost: "btn btn-ghost"
};
function ButtonLink({ href, variant = "primary", className, withArrow, children, ...rest }) {
	return /* @__PURE__ */ jsxs(Link, {
		href,
		className: `group ${VARIANTS[variant]} ${className ?? ""}`,
		...rest,
		children: [children, withArrow ? /* @__PURE__ */ jsx(IconArrow, { className: "w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" }) : null]
	});
}
function Button({ variant = "primary", className, withArrow, children, ...rest }) {
	return /* @__PURE__ */ jsxs("button", {
		className: `group ${VARIANTS[variant]} ${className ?? ""}`,
		...rest,
		children: [children, withArrow ? /* @__PURE__ */ jsx(IconArrow, { className: "w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" }) : null]
	});
}
//#endregion
//#region src/components/layout/Navbar.tsx
var SECTION_IDS = NAV_LINKS.map((link) => link.id);
var FOCUSABLE = "a[href], button:not([disabled])";
function Navbar() {
	const { path } = useRouter();
	const scrolled = useScrolled(14);
	const [open, setOpen] = useState(false);
	const panelRef = useRef(null);
	const toggleRef = useRef(null);
	const panelId = useId();
	const onHome = path === "/";
	const activeSection = useActiveSection(SECTION_IDS, onHome && !open);
	useScrollLock(open);
	useEffect(() => {
		setOpen(false);
	}, [path]);
	useEffect(() => {
		if (!open) return;
		const panel = panelRef.current;
		panel?.querySelector(FOCUSABLE)?.focus();
		const onKeyDown = (event) => {
			if (event.key === "Escape") {
				setOpen(false);
				toggleRef.current?.focus();
				return;
			}
			if (event.key !== "Tab" || !panel) return;
			const focusable = Array.from(panel.querySelectorAll(FOCUSABLE));
			if (focusable.length === 0) return;
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open]);
	return /* @__PURE__ */ jsxs("header", {
		className: "fixed inset-x-0 top-0 z-50",
		children: [/* @__PURE__ */ jsx("div", {
			"data-compact": scrolled || open,
			className: "border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-500 ease-out-expo data-[compact=true]:border-rule data-[compact=true]:bg-paper/85 data-[compact=true]:backdrop-blur-xl",
			children: /* @__PURE__ */ jsxs("div", {
				"data-compact": scrolled || open,
				className: "shell flex h-[4.25rem] items-center justify-between transition-[height] duration-500 ease-out-expo data-[compact=true]:h-14 md:h-[5.25rem] md:data-[compact=true]:h-[3.875rem]",
				children: [
					/* @__PURE__ */ jsxs(Link, {
						href: "/",
						className: "group flex items-center gap-2.5 text-ink",
						"aria-label": `${BRAND.name} — home`,
						children: [/* @__PURE__ */ jsx(LogoMark, { className: "w-[1.375rem] shrink-0 text-ink transition-transform duration-500 ease-out-expo group-hover:rotate-90" }), /* @__PURE__ */ jsx("span", {
							className: "font-mid text-[0.9375rem] font-semibold tracking-[0.16em]",
							children: BRAND.name
						})]
					}),
					/* @__PURE__ */ jsx("nav", {
						"aria-label": "Primary",
						className: "hidden lg:block",
						children: /* @__PURE__ */ jsx("ul", {
							className: "flex items-center gap-8",
							children: NAV_LINKS.map((link) => {
								const isActive = onHome && activeSection === link.id;
								return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
									href: link.href,
									"data-active": isActive,
									"aria-current": isActive ? "true" : void 0,
									className: "group label flex items-center gap-2 py-2 text-muted transition-colors duration-300 hover:text-ink data-[active=true]:text-ink",
									children: [/* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: "size-1 bg-blue opacity-0 transition-opacity duration-300 group-data-[active=true]:opacity-100"
									}), link.label]
								}) }, link.id);
							})
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ jsx(ButtonLink, {
							href: "/#contact",
							className: "hidden px-4 py-2.5 text-[0.6875rem] sm:inline-flex",
							children: "Start a Project"
						}), /* @__PURE__ */ jsx("button", {
							ref: toggleRef,
							type: "button",
							onClick: () => setOpen((value) => !value),
							"aria-expanded": open,
							"aria-controls": panelId,
							"aria-label": open ? "Close menu" : "Open menu",
							className: "relative -mr-2 grid size-11 place-items-center text-ink lg:hidden",
							children: /* @__PURE__ */ jsxs("span", {
								"aria-hidden": true,
								className: "relative block h-[13px] w-6",
								children: [/* @__PURE__ */ jsx("span", {
									"data-open": open,
									className: "absolute inset-x-0 top-0 h-px bg-current transition-transform duration-400 ease-out-expo data-[open=true]:translate-y-[6px] data-[open=true]:rotate-45"
								}), /* @__PURE__ */ jsx("span", {
									"data-open": open,
									className: "absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-400 ease-out-expo data-[open=true]:-translate-y-[6px] data-[open=true]:-rotate-45"
								})]
							})
						})]
					})
				]
			})
		}), open ? /* @__PURE__ */ jsxs("div", {
			ref: panelRef,
			id: panelId,
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Menu",
			className: "fixed inset-0 top-14 flex flex-col overflow-y-auto bg-paper/97 backdrop-blur-xl lg:hidden",
			children: [/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Primary",
				className: "shell flex-1 pt-6",
				children: [/* @__PURE__ */ jsx("ul", { children: NAV_LINKS.map((link) => /* @__PURE__ */ jsx("li", {
					className: "border-b border-rule",
					children: /* @__PURE__ */ jsxs(Link, {
						href: link.href,
						onClick: () => setOpen(false),
						className: "group flex items-center justify-between py-5 text-ink",
						children: [/* @__PURE__ */ jsx("span", {
							className: "display-md",
							children: link.label
						}), /* @__PURE__ */ jsx(IconArrow, { className: "w-4 text-muted transition-transform duration-300 ease-out-expo group-hover:translate-x-1" })]
					})
				}, link.id)) }), /* @__PURE__ */ jsx(ButtonLink, {
					href: "/#contact",
					withArrow: true,
					onClick: () => setOpen(false),
					className: "mt-8 w-full",
					children: "Start a Project"
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "shell flex flex-wrap items-center justify-between gap-4 py-8",
				children: [/* @__PURE__ */ jsx("a", {
					href: `mailto:${CONTACT.email}`,
					className: "tech text-slate transition-colors hover:text-ink",
					children: CONTACT.email
				}), /* @__PURE__ */ jsx("ul", {
					className: "flex items-center gap-4",
					children: SOCIALS.map((social) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
						href: social.href,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "block text-muted transition-colors hover:text-ink",
						"aria-label": `${social.label} — ${social.handle}`,
						children: /* @__PURE__ */ jsx(SocialIcon, {
							name: social.icon,
							className: "size-[1.125rem]"
						})
					}) }, social.label))
				})]
			})]
		}) : null]
	});
}
//#endregion
//#region src/lib/meta.ts
function setMeta(selector, attribute, value) {
	const element = document.head.querySelector(selector);
	if (element) element.setAttribute(attribute, value);
}
/**
* Keeps the head in sync on client-side navigation. The first paint already has
* the right tags — the prerender step writes them into each static HTML file.
*/
function useDocumentMeta(route) {
	useEffect(() => {
		const canonical = route.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
		document.title = route.title;
		setMeta("meta[name=\"description\"]", "content", route.description);
		setMeta("meta[property=\"og:title\"]", "content", route.title);
		setMeta("meta[property=\"og:description\"]", "content", route.ogDescription ?? route.description);
		setMeta("meta[property=\"og:url\"]", "content", canonical);
		setMeta("link[rel=\"canonical\"]", "href", canonical);
	}, [route]);
}
//#endregion
//#region src/components/ui/Reveal.tsx
/**
* Fades and lifts its children into place the first time they scroll into view.
* The hidden start state is applied by CSS only when `.js` is on <html>, so the
* prerendered markup stays visible if scripts never run.
*/
function Reveal({ as = "div", delay = 0, className, style, children }) {
	const [ref, revealed] = useReveal();
	return createElement(as, {
		ref,
		className: className ? `reveal ${className}` : "reveal",
		"data-inview": revealed ? "true" : "false",
		style: delay ? {
			...style,
			"--reveal-delay": `${delay}ms`
		} : style
	}, children);
}
//#endregion
//#region src/components/ui/Section.tsx
function Eyebrow({ children, className }) {
	return /* @__PURE__ */ jsxs("p", {
		className: `label flex items-center gap-3 text-muted ${className ?? ""}`,
		children: [/* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "h-px w-7 bg-rule-3"
		}), children]
	});
}
/**
* Section headers follow a spec-sheet structure: the label sits in the margin
* like an annotation, the statement occupies the main column.
*/
function SectionHeading({ id, eyebrow, title, deck, aside }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-6 lg:grid-cols-12 lg:gap-8",
		children: [/* @__PURE__ */ jsx(Reveal, {
			className: "lg:col-span-3",
			children: /* @__PURE__ */ jsx(Eyebrow, { children: eyebrow })
		}), /* @__PURE__ */ jsxs(Reveal, {
			delay: 90,
			className: "lg:col-span-8 lg:col-start-5",
			children: [
				/* @__PURE__ */ jsx("h2", {
					id: `${id}-title`,
					className: "display-lg max-w-[22ch] text-ink",
					children: title
				}),
				deck ? /* @__PURE__ */ jsx("p", {
					className: "lede mt-5 max-w-[58ch]",
					children: deck
				}) : null,
				aside
			]
		})]
	});
}
/**
* Consistent vertical rhythm, and one hairline at every band boundary.
*
* The page steps paper → haze → paper → mist → cloud → paper → mist → haze →
* navy. Some of those steps are deliberately a whisper (mist against paper is
* a 1.06 contrast ratio), so the surface change alone cannot be trusted to
* mark the boundary — the hairline does that, and the tint does the mood. Each
* caller states its own background so the rhythm reads in one grep.
*/
function Section({ id, className, children }) {
	return /* @__PURE__ */ jsx("section", {
		id,
		"aria-labelledby": `${id}-title`,
		className: `relative border-t border-rule py-20 md:py-28 lg:py-32 ${className ?? ""}`,
		children
	});
}
//#endregion
//#region src/components/sections/About.tsx
/**
* Who is behind the work. Two columns rather than the spec-sheet header the
* other sections use, because this is the one place on the page where a person
* sits beside the claim — statement on the left, the portrait mounted on a
* plate on the right, stacked on narrow screens with the copy first.
*
* The plate borrows the site's own vocabulary: corner brackets, a hairline
* around the image, and a caption row read as a datasheet. No avatar circle,
* no "meet the founder".
*/
function About() {
	return /* @__PURE__ */ jsx(Section, {
		id: "about",
		className: "bg-mist",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shell grid gap-14 lg:grid-cols-12 lg:items-start lg:gap-12",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-6",
				children: [/* @__PURE__ */ jsxs(Reveal, { children: [/* @__PURE__ */ jsx(Eyebrow, { children: "About" }), /* @__PURE__ */ jsx("h2", {
					id: "about-title",
					className: "display-lg mt-6 max-w-[24ch] text-ink",
					children: "Built by an engineer who likes solving messy problems."
				})] }), /* @__PURE__ */ jsxs(Reveal, {
					delay: 90,
					children: [/* @__PURE__ */ jsx("p", {
						className: "lede mt-6 max-w-[54ch]",
						children: "BRONAXIS is an independent technology studio focused on AI automation, software development, and practical digital systems. I build systems that connect tools, reduce repetitive work, and turn manual processes into something reliable and repeatable."
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-5 max-w-[54ch] text-[0.9375rem] leading-[1.62] text-slate",
						children: "I’m Bivanjit Paul, a student and independent developer working across software, automation, AI integrations, and digital systems. I’m interested in understanding how a process works, finding where it breaks, and then engineering a better version."
					})]
				})]
			}), /* @__PURE__ */ jsx(Reveal, {
				delay: 80,
				className: "lg:col-span-5 lg:col-start-8",
				children: /* @__PURE__ */ jsxs("figure", {
					className: "frame lift mx-auto max-w-[21rem] bg-paper p-3 sm:p-4 lg:max-w-none",
					children: [/* @__PURE__ */ jsx("img", {
						src: "/images/bivanjit-paul.jpg",
						alt: "Bivanjit Paul — founder and developer behind BRONAXIS",
						width: 640,
						height: 800,
						loading: "lazy",
						decoding: "async",
						className: "block aspect-4/5 w-full rounded-[2px] border border-rule object-cover"
					}), /* @__PURE__ */ jsxs("figcaption", {
						className: "mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 border-t border-rule pt-4",
						children: [/* @__PURE__ */ jsx("p", {
							className: "label text-ink",
							children: "Bivanjit Paul"
						}), /* @__PURE__ */ jsx("p", {
							className: "label text-muted",
							children: "Founder / Developer"
						})]
					})]
				})
			})]
		})
	});
}
//#endregion
//#region src/data/services.ts
var SERVICES = [
	{
		id: "ai-automation",
		title: "AI Automation",
		summary: "Workflows that run without a person in the loop, with a model involved only where judgement is actually needed.",
		capabilities: [
			"n8n & Make",
			"LLM integrations",
			"CRM automation",
			"Intelligent routing",
			"Internal AI tools"
		],
		glyph: "routing"
	},
	{
		id: "web-development",
		title: "Web Development",
		summary: "Frontends and backends built to be handed over: typed, tested and documented.",
		capabilities: [
			"Frontend",
			"Backend",
			"REST APIs",
			"Databases",
			"Authentication",
			"Dashboards",
			"Business web apps"
		],
		glyph: "stack"
	},
	{
		id: "security-testing",
		title: "Website Vulnerability Testing",
		summary: "Authorized assessments that find real issues, rank them by impact, and explain exactly how to fix them.",
		capabilities: [
			"Authorized assessments",
			"Vulnerability discovery",
			"Security review",
			"Remediation reports"
		],
		glyph: "perimeter",
		notice: AUTHORIZATION_NOTICE
	},
	{
		id: "app-development",
		title: "App Development",
		summary: "Web and internal applications shaped around the work a team already does every day.",
		capabilities: [
			"Web apps",
			"Internal tools",
			"Automation dashboards",
			"AI-powered applications"
		],
		glyph: "appShell"
	},
	{
		id: "lead-generation",
		title: "Lead Generation",
		summary: "Research, enrichment and outreach infrastructure that keeps a pipeline fed and qualified.",
		capabilities: [
			"Prospect research",
			"Lead qualification",
			"Enrichment",
			"Outreach infrastructure",
			"CRM pipelines"
		],
		glyph: "funnel"
	},
	{
		id: "digital-systems",
		title: "Custom Digital Systems",
		summary: "The connective tissue between tools: integrations, orchestration and data processing built for your stack.",
		capabilities: [
			"API integrations",
			"Internal tools",
			"Workflow orchestration",
			"Data processing",
			"Custom automation"
		],
		glyph: "circuit"
	}
];
//#endregion
//#region src/components/sections/Contact.tsx
var BUDGETS = [
	"Under $1,000",
	"$1,000 – $5,000",
	"$5,000 – $15,000",
	"$15,000+",
	"Not sure yet"
];
var TIMELINES = [
	"As soon as possible",
	"Within a month",
	"1 – 3 months",
	"Exploring options"
];
/** Field order matches the email that gets composed, so nothing is lost. */
var SUMMARY_FIELDS = [
	["name", "Name"],
	["email", "Email"],
	["company", "Company"],
	["service", "Service"],
	["budget", "Budget range"],
	["timeline", "Timeline"],
	["description", "Project description"]
];
function Contact() {
	const uid = useId();
	const [handedOff, setHandedOff] = useState(false);
	/**
	* There is no server behind this site, so the form composes a readable brief
	* and hands it to the visitor's own mail client.
	*
	* The <form> deliberately carries no `action`, `method` or `encType`: this
	* submit never leaves the browser. A `mailto:` action would do the same job
	* without script, but a form action that is not an HTTPS URL makes the whole
	* form mixed content to Chrome — it warns "This form is not secure" and turns
	* autofill off on every field. The no-script path is the plain mailto link
	* below the fields instead.
	*/
	function onSubmit(event) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const value = (key) => String(data.get(key) ?? "").trim();
		const body = SUMMARY_FIELDS.filter(([key]) => value(key)).map(([key, label]) => `${label}:\n${value(key)}`).join("\n\n");
		const subject = value("company") ? `Project brief — ${value("company")}` : `Project brief — ${value("name")}`;
		window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
		setHandedOff(true);
	}
	return /* @__PURE__ */ jsx("section", {
		id: "contact",
		"aria-labelledby": "contact-title",
		className: "relative border-t border-rule bg-haze py-20 md:py-28 lg:py-32",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shell grid gap-14 lg:grid-cols-12 lg:gap-12",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-5",
				children: [
					/* @__PURE__ */ jsxs(Reveal, { children: [
						/* @__PURE__ */ jsx(Eyebrow, { children: "Contact" }),
						/* @__PURE__ */ jsx("h2", {
							id: "contact-title",
							className: "display-lg mt-6 text-ink",
							children: "Have a system worth building?"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "lede mt-5 max-w-[46ch]",
							children: "Describe the workflow, what it costs you today, and where it breaks. You will get a straight answer on whether it is worth automating."
						})
					] }),
					/* @__PURE__ */ jsx(Reveal, {
						delay: 90,
						children: /* @__PURE__ */ jsxs("dl", {
							className: "mt-11 grid gap-6 sm:grid-cols-2 lg:grid-cols-1",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "label text-muted",
								children: "Email"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-2.5",
								children: /* @__PURE__ */ jsx("a", {
									href: `mailto:${CONTACT.email}`,
									className: "link text-[1.0625rem]",
									children: CONTACT.email
								})
							})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "label text-muted",
								children: "Phone"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-2.5",
								children: /* @__PURE__ */ jsx("a", {
									href: `tel:${CONTACT.phoneHref}`,
									className: "link text-[1.0625rem]",
									children: CONTACT.phone
								})
							})] })]
						})
					}),
					/* @__PURE__ */ jsxs(Reveal, {
						delay: 140,
						children: [/* @__PURE__ */ jsx("p", {
							className: "label mt-11 text-muted",
							children: "Elsewhere"
						}), /* @__PURE__ */ jsx("ul", {
							className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1",
							children: SOCIALS.map((social) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", {
								href: social.href,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "group inline-flex items-center gap-3 text-slate transition-colors duration-300 hover:text-ink",
								children: [
									/* @__PURE__ */ jsx(SocialIcon, {
										name: social.icon,
										className: "size-4 shrink-0 text-muted transition-colors duration-300 group-hover:text-blue"
									}),
									/* @__PURE__ */ jsx("span", {
										className: "tech",
										children: social.label
									}),
									/* @__PURE__ */ jsx("span", {
										className: "tech text-muted",
										children: social.handle
									})
								]
							}) }, social.label))
						})]
					}),
					/* @__PURE__ */ jsx(Reveal, {
						delay: 190,
						children: /* @__PURE__ */ jsxs("p", {
							className: "tech mt-11 flex items-start gap-3 border-l border-gold/40 pl-4 text-muted",
							children: [/* @__PURE__ */ jsx(IconShield, { className: "mt-0.5 w-4 shrink-0 text-gold" }), AUTHORIZATION_NOTICE]
						})
					})
				]
			}), /* @__PURE__ */ jsxs(Reveal, {
				delay: 80,
				className: "lg:col-span-7",
				children: [/* @__PURE__ */ jsxs("form", {
					onSubmit,
					className: "border border-rule bg-paper p-6 sm:p-8 lg:p-10 lift",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
									htmlFor: `${uid}-name`,
									className: "field-label",
									children: ["Name ", /* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: "text-blue",
										children: "*"
									})]
								}), /* @__PURE__ */ jsx("input", {
									id: `${uid}-name`,
									name: "name",
									type: "text",
									required: true,
									autoComplete: "name",
									placeholder: "Bivanjit Paul",
									className: "field"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
									htmlFor: `${uid}-email`,
									className: "field-label",
									children: ["Email ", /* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: "text-blue",
										children: "*"
									})]
								}), /* @__PURE__ */ jsx("input", {
									id: `${uid}-email`,
									name: "email",
									type: "email",
									required: true,
									autoComplete: "email",
									placeholder: "you@company.com",
									className: "field"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: `${uid}-company`,
									className: "field-label",
									children: "Company"
								}), /* @__PURE__ */ jsx("input", {
									id: `${uid}-company`,
									name: "company",
									type: "text",
									autoComplete: "organization",
									placeholder: "Optional",
									className: "field"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: `${uid}-service`,
									className: "field-label",
									children: "Service"
								}), /* @__PURE__ */ jsxs("select", {
									id: `${uid}-service`,
									name: "service",
									className: "field field-select",
									defaultValue: "",
									children: [
										/* @__PURE__ */ jsx("option", {
											value: "",
											children: "Select a service"
										}),
										SERVICES.map((service) => /* @__PURE__ */ jsx("option", {
											value: service.title,
											children: service.title
										}, service.id)),
										/* @__PURE__ */ jsx("option", {
											value: "Not sure yet",
											children: "Not sure yet"
										})
									]
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ jsxs("label", {
										htmlFor: `${uid}-description`,
										className: "field-label",
										children: ["Project description ", /* @__PURE__ */ jsx("span", {
											"aria-hidden": true,
											className: "text-blue",
											children: "*"
										})]
									}), /* @__PURE__ */ jsx("textarea", {
										id: `${uid}-description`,
										name: "description",
										required: true,
										rows: 5,
										placeholder: "What happens today, who does it by hand, and what it should do instead.",
										className: "field resize-y"
									})]
								}),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: `${uid}-budget`,
									className: "field-label",
									children: "Budget range"
								}), /* @__PURE__ */ jsxs("select", {
									id: `${uid}-budget`,
									name: "budget",
									className: "field field-select",
									defaultValue: "",
									children: [/* @__PURE__ */ jsx("option", {
										value: "",
										children: "Select a range"
									}), BUDGETS.map((budget) => /* @__PURE__ */ jsx("option", {
										value: budget,
										children: budget
									}, budget))]
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: `${uid}-timeline`,
									className: "field-label",
									children: "Timeline"
								}), /* @__PURE__ */ jsxs("select", {
									id: `${uid}-timeline`,
									name: "timeline",
									className: "field field-select",
									defaultValue: "",
									children: [/* @__PURE__ */ jsx("option", {
										value: "",
										children: "Select a timeline"
									}), TIMELINES.map((timeline) => /* @__PURE__ */ jsx("option", {
										value: timeline,
										children: timeline
									}, timeline))]
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "needs-js mt-8 flex flex-wrap items-center gap-x-6 gap-y-4",
							children: [/* @__PURE__ */ jsx(Button, {
								type: "submit",
								withArrow: true,
								children: "Send Project Brief"
							}), /* @__PURE__ */ jsxs("p", {
								className: "tech text-muted",
								children: [
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: "text-blue",
										children: "*"
									}),
									" ",
									"Required"
								]
							})]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "no-js tech mt-8 text-muted",
							children: [
								"Sending the brief needs JavaScript — there is no server behind this form, so the browser composes the email itself. With scripts off, write to",
								" ",
								/* @__PURE__ */ jsx("a", {
									href: `mailto:${CONTACT.email}`,
									className: "link",
									children: CONTACT.email
								}),
								" ",
								"with the same details."
							]
						}),
						/* @__PURE__ */ jsx("p", {
							"aria-live": "polite",
							className: "tech mt-6 border-t border-rule pt-5 text-muted",
							children: handedOff ? "Your mail app should now be open with the brief filled in. If it did not open, send the same details straight to the address on the left." : "This form opens your own email client — nothing is stored on this site and no third-party service sees it."
						})
					]
				}), /* @__PURE__ */ jsxs("p", {
					className: "tech mt-6 text-muted",
					children: [
						"Prefer to read code first?",
						" ",
						/* @__PURE__ */ jsx("a", {
							href: FEATURED_REPO,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "link",
							children: "The triage system is on GitHub"
						}),
						"."
					]
				})]
			})]
		})
	});
}
//#endregion
//#region src/components/ui/Boundary.tsx
/**
* Guards optional enhancements. If the 3D layer cannot initialise — no WebGL,
* a lost context, a blocked chunk — the page keeps its static fallback instead
* of unmounting the tree.
*/
var Boundary = class extends Component {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	componentDidCatch(error) {}
	render() {
		return this.state.failed ? this.props.fallback ?? null : this.props.children;
	}
};
//#endregion
//#region src/components/ui/Schematic.tsx
var RADIUS = {
	source: 1.8,
	gate: 2.7,
	ai: 3.3,
	worker: 2.2,
	store: 2.9,
	app: 3.6
};
function edgePath(a, b, via) {
	const direction = b.x >= a.x ? 1 : -1;
	const startX = a.x + direction * RADIUS[a.kind];
	const endX = b.x - direction * RADIUS[b.kind];
	if (via !== void 0) return `M${startX} ${a.y}V${via}H${endX}V${b.y}`;
	if (Math.abs(a.y - b.y) < .8) return `M${startX} ${a.y}H${endX}`;
	const middleX = startX + (endX - startX) * .52;
	return `M${startX} ${a.y}H${middleX}V${b.y}H${endX}`;
}
function arrowPath(b, direction) {
	const tipX = b.x - direction * RADIUS[b.kind];
	const tailX = tipX - direction * 2;
	return `M${tailX} ${b.y - 1.35}L${tipX} ${b.y}L${tailX} ${b.y + 1.35}Z`;
}
function Node({ node, showLabel }) {
	const { x, y, kind } = node;
	const accent = kind === "ai" ? "var(--color-violet)" : "var(--color-rule-3)";
	return /* @__PURE__ */ jsxs("g", { children: [kind === "ai" ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", {
		d: `M${x} ${y - 3.3}L${x + 3.3} ${y}L${x} ${y + 3.3}L${x - 3.3} ${y}Z`,
		stroke: accent
	}), /* @__PURE__ */ jsx("path", {
		d: `M${x} ${y - 1.3}L${x + 1.3} ${y}L${x} ${y + 1.3}L${x - 1.3} ${y}Z`,
		fill: accent,
		stroke: "none"
	})] }) : kind === "store" ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("rect", {
		x: x - 2.9,
		y: y - 2.7,
		width: 5.8,
		height: 5.4,
		stroke: accent
	}), /* @__PURE__ */ jsx("path", {
		d: `M${x - 2.9} ${y - .9}h5.8M${x - 2.9} ${y + .9}h5.8`,
		stroke: accent,
		strokeOpacity: .55
	})] }) : kind === "app" ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("rect", {
		x: x - 3.6,
		y: y - 2.8,
		width: 7.2,
		height: 5.6,
		stroke: accent
	}), /* @__PURE__ */ jsx("path", {
		d: `M${x - 3.6} ${y - 1.2}h7.2`,
		stroke: accent,
		strokeOpacity: .55
	})] }) : /* @__PURE__ */ jsx("rect", {
		x: x - RADIUS[kind],
		y: y - RADIUS[kind],
		width: RADIUS[kind] * 2,
		height: RADIUS[kind] * 2,
		stroke: accent
	}), showLabel && node.label ? /* @__PURE__ */ jsx("text", {
		x,
		y: y + RADIUS[kind] + 4.4,
		textAnchor: "middle",
		fill: "var(--color-muted)",
		fontSize: "2.7",
		fontFamily: "var(--font-mid)",
		letterSpacing: "0.14",
		children: node.label.toUpperCase()
	}) : null] });
}
function Schematic({ spec, showLabels = false, animate = true, className }) {
	const byId = new Map(spec.nodes.map((node) => [node.id, node]));
	return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 100 62",
		className,
		role: "img",
		"aria-label": spec.description,
		"data-active": animate ? "true" : "false",
		fill: "none",
		strokeWidth: "0.5",
		strokeLinecap: "square",
		vectorEffect: "non-scaling-stroke",
		children: [/* @__PURE__ */ jsx("g", {
			stroke: "var(--color-rule-2)",
			strokeWidth: "0.35",
			children: spec.edges.map((edge, index) => {
				const from = byId.get(edge.from);
				const to = byId.get(edge.to);
				if (!from || !to) return null;
				const path = edgePath(from, to, edge.via);
				const direction = to.x >= from.x ? 1 : -1;
				return /* @__PURE__ */ jsxs("g", { children: [
					/* @__PURE__ */ jsx("path", {
						d: path,
						strokeDasharray: edge.dashed ? "1.4 1.6" : void 0
					}),
					edge.via === void 0 ? /* @__PURE__ */ jsx("path", {
						d: arrowPath(to, direction),
						fill: "var(--color-rule-3)",
						stroke: "none"
					}) : null,
					animate && !edge.dashed ? /* @__PURE__ */ jsx("path", {
						d: path,
						className: "schematic-flow",
						stroke: "var(--color-blue)",
						strokeWidth: "0.7",
						style: { animationDelay: `${index % 6 * .34}s` }
					}) : null
				] }, `${edge.from}-${edge.to}-${index}`);
			})
		}), /* @__PURE__ */ jsx("g", {
			strokeWidth: "0.45",
			children: spec.nodes.map((node) => /* @__PURE__ */ jsx(Node, {
				node,
				showLabel: showLabels
			}, node.id))
		})]
	});
}
//#endregion
//#region src/components/sections/Hero.tsx
var SystemGraph = lazy(() => import("./assets/HeroVisual3D-x25yzw5O.js"));
/**
* Static counterpart to the 3D graph. It ships in the prerendered HTML, so the
* hero is complete before any script runs, and it stays in the accessibility
* tree as the text alternative once the canvas fades in over it.
*/
var HERO_SPEC = {
	description: "System diagram: three inbound sources feed an API gateway, an AI router assigns each request to one of three workers, results are written to a data store and an application, and rejected work returns to the router for a retry.",
	nodes: [
		{
			id: "in-a",
			kind: "source",
			x: 8,
			y: 12
		},
		{
			id: "in-b",
			kind: "source",
			x: 8,
			y: 31
		},
		{
			id: "in-c",
			kind: "source",
			x: 8,
			y: 50
		},
		{
			id: "gateway",
			kind: "gate",
			x: 27,
			y: 31,
			label: "Gateway"
		},
		{
			id: "router",
			kind: "ai",
			x: 48,
			y: 31,
			label: "AI router"
		},
		{
			id: "work-a",
			kind: "worker",
			x: 68,
			y: 12
		},
		{
			id: "work-b",
			kind: "worker",
			x: 68,
			y: 31
		},
		{
			id: "work-c",
			kind: "worker",
			x: 68,
			y: 50
		},
		{
			id: "store",
			kind: "store",
			x: 89,
			y: 17,
			label: "Store"
		},
		{
			id: "app",
			kind: "app",
			x: 88,
			y: 45,
			label: "App"
		}
	],
	edges: [
		{
			from: "in-a",
			to: "gateway"
		},
		{
			from: "in-b",
			to: "gateway"
		},
		{
			from: "in-c",
			to: "gateway"
		},
		{
			from: "gateway",
			to: "router"
		},
		{
			from: "router",
			to: "work-a"
		},
		{
			from: "router",
			to: "work-b"
		},
		{
			from: "router",
			to: "work-c"
		},
		{
			from: "work-a",
			to: "store"
		},
		{
			from: "work-b",
			to: "store"
		},
		{
			from: "work-b",
			to: "app"
		},
		{
			from: "work-c",
			to: "app"
		},
		{
			from: "app",
			to: "router",
			via: 60,
			dashed: true
		}
	]
};
var FLOW = [
	"Ingress",
	"Gateway",
	"AI routing",
	"Workers",
	"Store / App"
];
function Hero() {
	const reducedMotion = usePrefersReducedMotion();
	const wideEnough = useMediaQuery("(min-width: 640px)");
	const [visualRef, visualInView] = useInView({
		once: false,
		rootMargin: "160px"
	});
	const [entered, setEntered] = useState(false);
	const [seen, setSeen] = useState(false);
	const [canvasReady, setCanvasReady] = useState(false);
	useEffect(() => {
		const frame = requestAnimationFrame(() => setEntered(true));
		return () => cancelAnimationFrame(frame);
	}, []);
	useEffect(() => {
		if (visualInView) setSeen(true);
	}, [visualInView]);
	const show3D = seen && wideEnough && !reducedMotion;
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "hero-title",
		className: "relative isolate grain overflow-hidden",
		children: [/* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			className: "absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-cloud)_0%,var(--color-paper)_58%)]"
		}), /* @__PURE__ */ jsx("div", {
			className: "shell pt-28 pb-16 sm:pt-32 md:pt-36 lg:pt-44 lg:pb-24",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-8",
				children: [/* @__PURE__ */ jsxs("div", {
					"data-ready": entered,
					className: "hero-stagger lg:col-span-6 xl:col-span-5 xl:col-start-1",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "label inline-flex items-center gap-2.5 border border-rule-2 px-3 py-1.5 text-slate",
							style: { "--stagger": "40ms" },
							children: [/* @__PURE__ */ jsxs("span", {
								"aria-hidden": true,
								className: "relative flex size-1.5",
								children: [/* @__PURE__ */ jsx("span", { className: "absolute inset-0 animate-ping bg-blue" }), /* @__PURE__ */ jsx("span", { className: "relative size-1.5 bg-blue" })]
							}), "Available for new projects"]
						}),
						/* @__PURE__ */ jsx("h1", {
							id: "hero-title",
							className: "display-xl mt-7 text-ink",
							style: { "--stagger": "120ms" },
							children: "Build systems that work while you sleep."
						}),
						/* @__PURE__ */ jsx("p", {
							className: "lede mt-6 max-w-[48ch]",
							style: { "--stagger": "200ms" },
							children: "BRONAXIS builds AI-powered automations, software, and digital systems that eliminate repetitive work and turn fragmented processes into reliable infrastructure."
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-9 flex flex-col gap-3 sm:flex-row sm:items-center",
							style: { "--stagger": "280ms" },
							children: [/* @__PURE__ */ jsx(ButtonLink, {
								href: "/#contact",
								withArrow: true,
								children: "Start a Project"
							}), /* @__PURE__ */ jsx(ButtonLink, {
								href: "/#services",
								variant: "ghost",
								children: "Explore Services"
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "tech mt-12 border-t border-rule pt-5 text-muted",
							style: { "--stagger": "360ms" },
							children: BRAND.trustLine
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-6 lg:col-start-7 xl:col-span-7 xl:col-start-6",
					children: [/* @__PURE__ */ jsxs("div", {
						ref: visualRef,
						className: "frame lift relative aspect-[4/3] w-full bg-paper sm:aspect-[16/9] lg:aspect-[7/6] xl:aspect-[13/10]",
						children: [
							/* @__PURE__ */ jsx("div", {
								"data-swapped": canvasReady,
								className: "absolute inset-0 transition-opacity duration-1000 ease-out-expo data-[swapped=true]:opacity-0",
								children: /* @__PURE__ */ jsx(Schematic, {
									spec: HERO_SPEC,
									animate: !reducedMotion,
									className: "size-full px-5 py-8 sm:px-8 sm:py-10"
								})
							}),
							show3D ? /* @__PURE__ */ jsx(Boundary, { children: /* @__PURE__ */ jsx(Suspense, {
								fallback: null,
								children: /* @__PURE__ */ jsx(SystemGraph, {
									active: visualInView,
									onReady: () => setCanvasReady(true)
								})
							}) }) : null,
							/* @__PURE__ */ jsxs("div", {
								"aria-hidden": true,
								className: "pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-3.5 sm:px-5",
								children: [/* @__PURE__ */ jsx("span", {
									className: "font-mid text-[0.625rem] tracking-[0.16em] text-muted uppercase",
									children: "System topology"
								}), /* @__PURE__ */ jsx("span", {
									className: "font-mid text-[0.625rem] tracking-[0.16em] text-muted uppercase",
									children: "Illustrative"
								})]
							})
						]
					}), /* @__PURE__ */ jsx("p", {
						className: "tech mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-muted",
						children: FLOW.map((step, index) => /* @__PURE__ */ jsxs("span", {
							className: "flex items-center gap-2.5",
							children: [index > 0 ? /* @__PURE__ */ jsx("span", {
								"aria-hidden": true,
								className: "text-rule-3",
								children: "→"
							}) : null, step]
						}, step))
					})]
				})]
			})
		})]
	});
}
//#endregion
//#region src/data/process.ts
var PROCESS = [
	{
		index: "01",
		title: "Diagnose",
		description: "Understand the business problem and the workflow that exists today.",
		artifacts: [
			"Process map",
			"Cost of the manual work",
			"Agreed scope"
		]
	},
	{
		index: "02",
		title: "Architect",
		description: "Design the system, its integrations, data flow and automation logic.",
		artifacts: [
			"System diagram",
			"Data contracts",
			"Failure modes"
		]
	},
	{
		index: "03",
		title: "Build",
		description: "Implement, test and integrate the solution against real data.",
		artifacts: [
			"Working system",
			"Test coverage",
			"Staged rollout"
		]
	},
	{
		index: "04",
		title: "Optimize",
		description: "Monitor it in production, improve what drifts, and document the whole thing.",
		artifacts: [
			"Runbook",
			"Logs and alerts",
			"Handoff"
		]
	}
];
//#endregion
//#region src/components/sections/Process.tsx
/**
* The only place on the page where numbering is used, because this is the only
* content where order carries information. A single rail runs down the section
* and fills as the reader descends it; each step's marker closes as it arrives.
*/
function Process() {
	const railRef = useRef(null);
	const trackRef = useScrollProgress((progress) => {
		railRef.current?.style.setProperty("--rail", String(progress));
	});
	return /* @__PURE__ */ jsx(Section, {
		id: "process",
		className: "bg-cloud",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shell",
			children: [/* @__PURE__ */ jsx(SectionHeading, {
				id: "process",
				eyebrow: "Process",
				title: "Four steps, in this order.",
				deck: "Nothing gets built before the workflow is understood, and nothing is handed over without the documentation needed to run it."
			}), /* @__PURE__ */ jsxs("div", {
				ref: trackRef,
				className: "relative mt-16 md:mt-24",
				children: [/* @__PURE__ */ jsx("div", {
					"aria-hidden": true,
					className: "absolute top-1.5 bottom-2 left-[5px] w-px bg-rule-2",
					children: /* @__PURE__ */ jsx("span", {
						ref: railRef,
						className: "block h-full w-px origin-top bg-blue transition-transform duration-150 ease-linear",
						style: { transform: "scaleY(var(--rail, 0))" }
					})
				}), /* @__PURE__ */ jsx("ol", {
					className: "space-y-14 md:space-y-20",
					children: PROCESS.map((step) => /* @__PURE__ */ jsxs(Reveal, {
						as: "li",
						className: "group relative grid gap-y-4 pl-9 md:grid-cols-12 md:gap-x-8 md:pl-16",
						children: [
							/* @__PURE__ */ jsx("span", {
								"aria-hidden": true,
								className: "absolute top-0.5 left-0 size-2.5 border border-rule-3 bg-paper transition-colors duration-700 ease-out-expo group-data-[inview=true]:border-blue group-data-[inview=true]:bg-blue"
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "md:col-span-3",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "label text-blue",
									children: ["Step ", step.index]
								}), /* @__PURE__ */ jsx("h3", {
									className: "display-md mt-3 text-ink",
									children: step.title
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "md:col-span-8 md:col-start-5",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "lede max-w-[52ch]",
										children: step.description
									}),
									/* @__PURE__ */ jsx("p", {
										className: "label mt-7 text-muted",
										children: "Output"
									}),
									/* @__PURE__ */ jsx("ul", {
										className: "mt-3 flex flex-wrap gap-x-6 gap-y-2",
										children: step.artifacts.map((artifact) => /* @__PURE__ */ jsxs("li", {
											className: "tech flex items-baseline gap-2.5 text-slate",
											children: [/* @__PURE__ */ jsx("span", {
												"aria-hidden": true,
												className: "h-px w-2.5 shrink-0 translate-y-[-0.3em] bg-rule-3"
											}), artifact]
										}, artifact))
									})
								]
							})
						]
					}, step.index))
				})]
			})]
		})
	});
}
//#endregion
//#region src/components/sections/Services.tsx
/**
* A ledger, not a card grid. Each service occupies one full-width row of a
* datasheet: glyph and name on the left, capabilities listed as a spec column
* on the right, hairlines between.
*/
function Services() {
	return /* @__PURE__ */ jsx(Section, {
		id: "services",
		className: "bg-haze",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shell",
			children: [
				/* @__PURE__ */ jsx(SectionHeading, {
					id: "services",
					eyebrow: "Services",
					title: "Six services. One way of building.",
					deck: "Every engagement starts in the same place: the workflow you already run, and the parts of it a machine should be doing instead."
				}),
				/* @__PURE__ */ jsx("ul", {
					className: "mt-16 md:mt-20",
					children: SERVICES.map((service, index) => {
						const Glyph = SERVICE_GLYPHS[service.glyph];
						return /* @__PURE__ */ jsxs(Reveal, {
							as: "li",
							delay: index < 3 ? index * 70 : 0,
							className: "group relative border-t border-rule-2 last:border-b",
							children: [/* @__PURE__ */ jsx("span", {
								"aria-hidden": true,
								className: "absolute top-0 left-0 h-px w-0 bg-blue transition-[width] duration-700 ease-out-expo group-hover:w-full"
							}), /* @__PURE__ */ jsxs("div", {
								className: "grid gap-x-10 gap-y-6 py-9 md:grid-cols-12 lg:py-11",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-5 md:col-span-6",
									children: [/* @__PURE__ */ jsx(Glyph, { className: "mt-1 w-7 shrink-0 text-muted transition-colors duration-500 ease-out-expo group-hover:text-blue" }), /* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsx("h3", {
											className: "display-md text-ink",
											children: service.title
										}),
										/* @__PURE__ */ jsx("p", {
											className: "mt-3.5 max-w-[44ch] text-[0.9375rem] leading-[1.62] text-slate",
											children: service.summary
										}),
										service.notice ? /* @__PURE__ */ jsxs("p", {
											className: "mt-5 flex max-w-[46ch] items-start gap-2.5 border-l border-gold/40 pl-3.5 text-[0.8125rem] leading-relaxed text-muted",
											children: [/* @__PURE__ */ jsx(IconShield, { className: "mt-0.5 w-3.5 shrink-0 text-gold" }), service.notice]
										}) : null
									] })]
								}), /* @__PURE__ */ jsx("ul", {
									className: "grid gap-y-2.5 sm:grid-cols-2 md:col-span-5 md:col-start-8 md:gap-x-8",
									children: service.capabilities.map((capability) => /* @__PURE__ */ jsxs("li", {
										className: "tech flex items-baseline gap-3 text-muted",
										children: [/* @__PURE__ */ jsx("span", {
											"aria-hidden": true,
											className: "h-px w-2.5 shrink-0 translate-y-[-0.3em] bg-rule-3 transition-colors duration-500 group-hover:bg-blue"
										}), capability]
									}, capability))
								})]
							})]
						}, service.id);
					})
				}),
				/* @__PURE__ */ jsx(Reveal, {
					className: "mt-12",
					children: /* @__PURE__ */ jsxs("p", {
						className: "tech text-muted",
						children: [
							"Not sure where your problem fits?",
							" ",
							/* @__PURE__ */ jsx(Link, {
								href: "/#contact",
								className: "link",
								children: "Describe the workflow"
							}),
							" ",
							"and we will map it."
						]
					})
				})
			]
		})
	});
}
//#endregion
//#region src/data/transformation.ts
var TRANSFORM_PAIRS = [
	{
		before: "Spreadsheets",
		after: "Centralized data",
		rotation: "-1.8deg"
	},
	{
		before: "Manual data entry",
		after: "Automated workflows",
		rotation: "1.4deg"
	},
	{
		before: "Disconnected apps",
		after: "Connected APIs",
		rotation: "-0.9deg"
	},
	{
		before: "Repeated tasks",
		after: "AI decision layers",
		rotation: "2.1deg"
	},
	{
		before: "Missed follow-ups",
		after: "Reliable systems",
		rotation: "-1.3deg"
	}
];
//#endregion
//#region src/components/sections/Transformation.tsx
/**
* The transformation is drawn as wiring, not as two lists. Every row is one
* problem physically connected to the thing that replaces it: the left side
* stays tilted and doubled, the right side is aligned and singular, and the
* connector between them draws itself as the row scrolls into view.
*/
function Transformation() {
	return /* @__PURE__ */ jsx(Section, {
		id: "transformation",
		className: "bg-paper",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shell",
			children: [/* @__PURE__ */ jsx(SectionHeading, {
				id: "transformation",
				eyebrow: "From chaos to system",
				title: "Same inputs. Different infrastructure.",
				deck: "None of this is exotic. It is the ordinary way work leaks, and the ordinary engineering that stops it."
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-16 md:mt-20",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "mb-8 hidden items-center gap-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:gap-8",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "label border-b border-rule pb-3 text-right text-muted",
							children: "Chaos"
						}),
						/* @__PURE__ */ jsx("span", {
							"aria-hidden": true,
							className: "w-14 lg:w-20"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "label border-b border-rule pb-3 text-blue",
							children: "System"
						})
					]
				}), /* @__PURE__ */ jsx("ul", {
					className: "grid gap-8 md:gap-6",
					children: TRANSFORM_PAIRS.map((pair, index) => /* @__PURE__ */ jsxs("li", {
						className: "grid items-center gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-6 lg:gap-8",
						children: [
							/* @__PURE__ */ jsx(Reveal, {
								delay: index * 80,
								className: "flex justify-start md:justify-end",
								style: { "--rot": pair.rotation },
								children: /* @__PURE__ */ jsxs("span", {
									className: "relative inline-block rotate-[var(--rot)] border border-rule bg-white/[0.02] px-4 py-2.5 text-[0.9375rem] text-slate",
									children: [/* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: "absolute inset-0 -translate-x-[5px] -translate-y-[5px] border border-rule"
									}), /* @__PURE__ */ jsx("span", {
										className: "relative",
										children: pair.before
									})]
								})
							}),
							/* @__PURE__ */ jsx(Reveal, {
								as: "span",
								delay: index * 80 + 160,
								className: "wire h-6 w-px justify-self-center bg-rule-2 md:h-px md:w-14 lg:w-20",
								children: /* @__PURE__ */ jsx("span", {
									className: "sr-only",
									children: "becomes"
								})
							}),
							/* @__PURE__ */ jsxs(Reveal, {
								delay: index * 80 + 240,
								className: "flex items-center gap-3.5",
								children: [/* @__PURE__ */ jsx("span", {
									"aria-hidden": true,
									className: "size-1.5 shrink-0 bg-blue"
								}), /* @__PURE__ */ jsx("span", {
									className: "text-[0.9375rem] font-medium text-ink",
									children: pair.after
								})]
							})
						]
					}, pair.before))
				})]
			})]
		})
	});
}
//#endregion
//#region src/data/principles.ts
var PRINCIPLES = [
	{
		term: "Business-first engineering",
		detail: "Work starts from the cost of the problem, not from a preference for a particular tool."
	},
	{
		term: "Automation that solves real problems",
		detail: "Every workflow we ship replaces a task somebody was doing by hand."
	},
	{
		term: "AI where it earns its place",
		detail: "Models handle language and judgement. Anything deterministic stays a rule you can read."
	},
	{
		term: "Clean integrations",
		detail: "Documented contracts between systems, with versioned payloads and explicit error paths."
	},
	{
		term: "Maintainable systems",
		detail: "Typed boundaries, small modules, and logs that answer questions without a debugger."
	},
	{
		term: "Security-conscious implementation",
		detail: "Least-privilege credentials, secrets kept out of source control, input validated at the edge."
	},
	{
		term: "Documentation and handoff",
		detail: "You get the architecture notes, the runbook and the access. Nothing depends on us staying."
	}
];
//#endregion
//#region src/components/sections/Why.tsx
/**
* A definition list, because that is what this is: seven terms and what each
* one commits to. The last entry runs the full width — handoff is the one that
* decides whether any of the rest survives us leaving.
*/
function Why() {
	const last = PRINCIPLES.length - 1;
	return /* @__PURE__ */ jsx(Section, {
		id: "why",
		className: "bg-paper",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shell",
			children: [/* @__PURE__ */ jsx(SectionHeading, {
				id: "why",
				eyebrow: "Why BRONAXIS",
				title: "How we work, stated plainly.",
				deck: "No rankings, no guarantees, no best-in-class. These are the standards the work is held to — hold us to them."
			}), /* @__PURE__ */ jsx("dl", {
				className: "mt-16 grid md:mt-20 md:grid-cols-2 md:gap-x-16 lg:gap-x-24",
				children: PRINCIPLES.map((principle, index) => /* @__PURE__ */ jsxs(Reveal, {
					delay: index < 4 ? index * 70 : 0,
					className: `border-t border-rule pt-7 pb-8 md:pb-9 ${index === last ? "md:col-span-2" : ""}`,
					children: [/* @__PURE__ */ jsx("dt", {
						className: "font-mid text-[1.0625rem] leading-snug font-semibold tracking-[-0.012em] text-ink",
						children: principle.term
					}), /* @__PURE__ */ jsx("dd", {
						className: "mt-3 max-w-[54ch] text-[0.9375rem] leading-[1.62] text-slate",
						children: principle.detail
					})]
				}, principle.term))
			})]
		})
	});
}
//#endregion
//#region src/data/work.ts
var PROJECTS = [
	{
		id: "ai-ops-triage",
		title: "AI Operations Request Triage & Routing",
		status: "Open source · Prototype / Demonstration",
		summary: "Incoming operational requests are normalised, classified by an LLM, then routed to the queue that owns them — with the reasoning kept as a reviewable decision trail rather than a black box.",
		stack: [
			"Python",
			"LLM classification",
			"Rule fallbacks",
			"Queue routing",
			"Audit trail"
		],
		featured: true,
		link: {
			label: "View on GitHub",
			href: FEATURED_REPO
		},
		schematic: {
			description: "Three request sources feed a normaliser, which passes into an LLM classifier. The classifier routes to three owner queues, and every decision is written to an audit store.",
			nodes: [
				{
					id: "email",
					x: 7,
					y: 13,
					kind: "source",
					label: "Email"
				},
				{
					id: "form",
					x: 7,
					y: 31,
					kind: "source",
					label: "Form"
				},
				{
					id: "api",
					x: 7,
					y: 49,
					kind: "source",
					label: "API"
				},
				{
					id: "normalise",
					x: 25,
					y: 31,
					kind: "gate",
					label: "Normalise"
				},
				{
					id: "classify",
					x: 45,
					y: 31,
					kind: "ai",
					label: "Classify"
				},
				{
					id: "q1",
					x: 68,
					y: 11,
					kind: "worker",
					label: "Support"
				},
				{
					id: "q2",
					x: 68,
					y: 31,
					kind: "worker",
					label: "Billing"
				},
				{
					id: "q3",
					x: 68,
					y: 51,
					kind: "worker",
					label: "Engineering"
				},
				{
					id: "audit",
					x: 91,
					y: 31,
					kind: "store",
					label: "Audit log"
				}
			],
			edges: [
				{
					from: "email",
					to: "normalise"
				},
				{
					from: "form",
					to: "normalise"
				},
				{
					from: "api",
					to: "normalise"
				},
				{
					from: "normalise",
					to: "classify"
				},
				{
					from: "classify",
					to: "q1"
				},
				{
					from: "classify",
					to: "q2"
				},
				{
					from: "classify",
					to: "q3"
				},
				{
					from: "q1",
					to: "audit"
				},
				{
					from: "q2",
					to: "audit"
				},
				{
					from: "q3",
					to: "audit"
				}
			]
		}
	},
	{
		id: "automation-workflows",
		title: "AI Automation Workflows",
		status: "Prototype / Demonstration",
		summary: "Inbound email and form submissions are parsed into structured fields, validated against the CRM schema, then written with retries and a dead-letter path for anything ambiguous.",
		stack: [
			"n8n",
			"Webhooks",
			"LLM extraction",
			"Schema validation",
			"CRM API"
		],
		schematic: {
			description: "Email and form sources enter a webhook, an extraction step, and a validation gate that writes to the CRM and a log store, with a retry path back to the webhook.",
			nodes: [
				{
					id: "inbox",
					x: 8,
					y: 18,
					kind: "source"
				},
				{
					id: "forms",
					x: 8,
					y: 44,
					kind: "source"
				},
				{
					id: "hook",
					x: 27,
					y: 31,
					kind: "gate"
				},
				{
					id: "extract",
					x: 47,
					y: 31,
					kind: "ai"
				},
				{
					id: "validate",
					x: 66,
					y: 31,
					kind: "gate"
				},
				{
					id: "crm",
					x: 88,
					y: 17,
					kind: "app"
				},
				{
					id: "log",
					x: 88,
					y: 46,
					kind: "store"
				}
			],
			edges: [
				{
					from: "inbox",
					to: "hook"
				},
				{
					from: "forms",
					to: "hook"
				},
				{
					from: "hook",
					to: "extract"
				},
				{
					from: "extract",
					to: "validate"
				},
				{
					from: "validate",
					to: "crm"
				},
				{
					from: "validate",
					to: "log"
				},
				{
					from: "validate",
					to: "hook",
					via: 58,
					dashed: true
				}
			]
		}
	},
	{
		id: "fullstack-app",
		title: "Full-Stack Web Application",
		status: "Prototype / Demonstration",
		summary: "A dashboard application with session authentication, role-based access and a REST API over a relational database, plus a worker for scheduled jobs.",
		stack: [
			"React",
			"TypeScript",
			"Node",
			"PostgreSQL",
			"Role-based auth"
		],
		schematic: {
			description: "A client passes through authentication into a REST API, which reads and writes a database, dispatches background jobs, and serves an admin dashboard.",
			nodes: [
				{
					id: "client",
					x: 9,
					y: 31,
					kind: "app"
				},
				{
					id: "auth",
					x: 29,
					y: 31,
					kind: "gate"
				},
				{
					id: "api",
					x: 48,
					y: 31,
					kind: "worker"
				},
				{
					id: "db",
					x: 70,
					y: 14,
					kind: "store"
				},
				{
					id: "jobs",
					x: 70,
					y: 48,
					kind: "worker"
				},
				{
					id: "admin",
					x: 90,
					y: 31,
					kind: "app"
				}
			],
			edges: [
				{
					from: "client",
					to: "auth"
				},
				{
					from: "auth",
					to: "api"
				},
				{
					from: "api",
					to: "db"
				},
				{
					from: "api",
					to: "jobs"
				},
				{
					from: "jobs",
					to: "db"
				},
				{
					from: "api",
					to: "admin"
				}
			]
		}
	},
	{
		id: "lead-system",
		title: "Lead Generation System",
		status: "Prototype / Demonstration",
		summary: "Prospect lists are enriched, scored for fit, then filtered before anything is sent — suppression is checked first so outreach never reaches an excluded contact.",
		stack: [
			"Enrichment APIs",
			"Fit scoring",
			"Suppression list",
			"Sequencing",
			"CRM pipeline"
		],
		schematic: {
			description: "Three prospect sources are enriched, scored, and passed through a fit filter into a sequencer and a suppression store before landing in the CRM.",
			nodes: [
				{
					id: "s1",
					x: 7,
					y: 14,
					kind: "source"
				},
				{
					id: "s2",
					x: 7,
					y: 31,
					kind: "source"
				},
				{
					id: "s3",
					x: 7,
					y: 48,
					kind: "source"
				},
				{
					id: "enrich",
					x: 26,
					y: 31,
					kind: "gate"
				},
				{
					id: "score",
					x: 45,
					y: 31,
					kind: "ai"
				},
				{
					id: "fit",
					x: 63,
					y: 31,
					kind: "gate"
				},
				{
					id: "sequence",
					x: 81,
					y: 17,
					kind: "worker"
				},
				{
					id: "suppress",
					x: 81,
					y: 47,
					kind: "store"
				},
				{
					id: "crm",
					x: 95,
					y: 31,
					kind: "app"
				}
			],
			edges: [
				{
					from: "s1",
					to: "enrich"
				},
				{
					from: "s2",
					to: "enrich"
				},
				{
					from: "s3",
					to: "enrich"
				},
				{
					from: "enrich",
					to: "score"
				},
				{
					from: "score",
					to: "fit"
				},
				{
					from: "fit",
					to: "sequence"
				},
				{
					from: "fit",
					to: "suppress"
				},
				{
					from: "sequence",
					to: "crm"
				}
			]
		}
	}
];
//#endregion
//#region src/components/sections/Work.tsx
/** Runs the trace animation only while the diagram is actually on screen. */
function LiveSchematic({ spec, showLabels, className }) {
	const reducedMotion = usePrefersReducedMotion();
	const [ref, inView] = useInView({
		once: false,
		rootMargin: "80px"
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		className,
		children: /* @__PURE__ */ jsx(Schematic, {
			spec,
			showLabels,
			animate: inView && !reducedMotion,
			className: "size-full"
		})
	});
}
function StackList({ items, className }) {
	return /* @__PURE__ */ jsx("ul", {
		className: `flex flex-wrap gap-x-5 gap-y-2 ${className ?? ""}`,
		children: items.map((item) => /* @__PURE__ */ jsxs("li", {
			className: "label flex items-center gap-2 text-muted",
			children: [/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "h-px w-2 bg-rule-3"
			}), item]
		}, item))
	});
}
function Work() {
	const [featured, ...rest] = PROJECTS;
	return /* @__PURE__ */ jsx(Section, {
		id: "work",
		className: "bg-mist",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shell",
			children: [
				/* @__PURE__ */ jsx(SectionHeading, {
					id: "work",
					eyebrow: "Selected work",
					title: "Four systems, drawn as built.",
					deck: "Architecture and source, not screenshots. Everything here is a prototype or demonstration — no client names, no performance figures, nothing that cannot be inspected."
				}),
				/* @__PURE__ */ jsx(Reveal, {
					className: "mt-16 border border-rule bg-paper md:mt-20",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid lg:grid-cols-12",
						children: [/* @__PURE__ */ jsx("div", {
							className: "border-b border-rule p-5 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10",
							children: /* @__PURE__ */ jsx(LiveSchematic, {
								spec: featured.schematic,
								showLabels: true,
								className: "aspect-[100/62] w-full"
							})
						}), /* @__PURE__ */ jsxs("div", {
							className: "p-6 sm:p-8 lg:col-span-5 lg:p-10",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "label text-gold",
									children: "Featured"
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "display-md mt-5 text-ink",
									children: featured.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "tech mt-3 text-muted",
									children: featured.status
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-5 text-[0.9375rem] leading-[1.62] text-slate",
									children: featured.summary
								}),
								/* @__PURE__ */ jsx(StackList, {
									items: featured.stack,
									className: "mt-7"
								}),
								featured.link ? /* @__PURE__ */ jsx(ButtonLink, {
									href: featured.link.href,
									variant: "ghost",
									withArrow: true,
									className: "mt-9",
									"aria-label": `${featured.link.label} — ${featured.title}`,
									children: featured.link.label
								}) : null
							]
						})]
					})
				}),
				/* @__PURE__ */ jsx("ul", {
					className: "mt-6 grid gap-px bg-rule md:grid-cols-3",
					children: rest.map((project, index) => /* @__PURE__ */ jsxs(Reveal, {
						as: "li",
						delay: index * 90,
						className: "group flex flex-col bg-paper px-5 py-8 sm:px-7 lg:px-8 lg:py-9",
						children: [
							/* @__PURE__ */ jsx(LiveSchematic, {
								spec: project.schematic,
								className: "aspect-[100/62] w-full opacity-75 transition-opacity duration-500 ease-out-expo group-hover:opacity-100"
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "mt-8 font-mid text-[1.1875rem] leading-tight font-semibold tracking-[-0.012em] text-ink",
								children: project.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "tech mt-2.5 text-muted",
								children: project.status
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-4 text-[0.9375rem] leading-[1.6] text-slate",
								children: project.summary
							}),
							/* @__PURE__ */ jsx(StackList, {
								items: project.stack,
								className: "mt-6"
							})
						]
					}, project.id))
				})
			]
		})
	});
}
//#endregion
//#region src/pages/Home.tsx
function Home() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(Hero, {}),
		/* @__PURE__ */ jsx(Services, {}),
		/* @__PURE__ */ jsx(Transformation, {}),
		/* @__PURE__ */ jsx(Work, {}),
		/* @__PURE__ */ jsx(Process, {}),
		/* @__PURE__ */ jsx(Why, {}),
		/* @__PURE__ */ jsx(About, {}),
		/* @__PURE__ */ jsx(Contact, {})
	] });
}
//#endregion
//#region src/pages/NotFound.tsx
function NotFound() {
	return /* @__PURE__ */ jsxs("div", {
		className: "shell pt-32 pb-24 md:pt-44 md:pb-36",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "max-w-[52ch]",
			children: [
				/* @__PURE__ */ jsx(Eyebrow, { children: "Error 404" }),
				/* @__PURE__ */ jsx("h1", {
					className: "display-lg mt-6 text-ink",
					children: "No route to that page."
				}),
				/* @__PURE__ */ jsx("p", {
					className: "lede mt-5",
					children: "The address is either mistyped or no longer exists. Nothing here is broken on your end."
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-9 flex flex-col gap-3 sm:flex-row sm:items-center",
					children: [/* @__PURE__ */ jsx(ButtonLink, {
						href: "/",
						withArrow: true,
						children: "Back to homepage"
					}), /* @__PURE__ */ jsx(ButtonLink, {
						href: "/#contact",
						variant: "ghost",
						children: "Start a Project"
					})]
				})
			]
		}), /* @__PURE__ */ jsxs("nav", {
			"aria-label": "Site sections",
			className: "mt-16 border-t border-rule pt-8",
			children: [/* @__PURE__ */ jsx("p", {
				className: "label text-muted",
				children: "Or jump to"
			}), /* @__PURE__ */ jsx("ul", {
				className: "mt-5 flex flex-wrap gap-x-8 gap-y-3",
				children: NAV_LINKS.map((link) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
					href: link.href,
					className: "text-[0.9375rem] text-slate transition-colors duration-300 hover:text-ink",
					children: link.label
				}) }, link.id))
			})]
		})]
	});
}
//#endregion
//#region src/components/layout/Article.tsx
/**
* Layout for the two text pages. Clause headings sit in the left margin like
* annotations, matching the spec-sheet structure used across the site, so the
* legal pages read as part of the same document rather than a bolted-on page.
*/
function Article({ eyebrow, title, updated, intro, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "shell pt-32 pb-24 md:pt-40 md:pb-32",
		children: [/* @__PURE__ */ jsxs("header", {
			className: "grid gap-6 lg:grid-cols-12 lg:gap-8",
			children: [/* @__PURE__ */ jsx(Reveal, {
				className: "lg:col-span-3",
				children: /* @__PURE__ */ jsx(Eyebrow, { children: eyebrow })
			}), /* @__PURE__ */ jsxs(Reveal, {
				delay: 80,
				className: "lg:col-span-8 lg:col-start-5",
				children: [
					/* @__PURE__ */ jsx("h1", {
						id: "page-title",
						className: "display-lg text-ink",
						children: title
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "tech mt-5 text-muted",
						children: ["Last updated ", updated]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "lede mt-6 max-w-[62ch]",
						children: intro
					})
				]
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-16 md:mt-20",
			children
		})]
	});
}
function Clause({ heading, children }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "grid gap-4 border-t border-rule py-9 lg:grid-cols-12 lg:gap-8",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "font-mid text-[1.0625rem] leading-snug font-semibold tracking-[-0.012em] text-ink lg:col-span-3",
			children: heading
		}), /* @__PURE__ */ jsx("div", {
			className: "max-w-[68ch] space-y-4 text-[0.9375rem] leading-[1.65] text-slate lg:col-span-8 lg:col-start-5 [&_a]:text-ink [&_a]:underline [&_a]:decoration-rule-3 [&_a]:underline-offset-4 [&_a:hover]:decoration-blue [&_ul]:space-y-2.5 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:top-[0.78em] [&_li]:before:left-0 [&_li]:before:h-px [&_li]:before:w-2.5 [&_li]:before:bg-rule-3 [&_li]:before:content-['']",
			children
		})]
	});
}
//#endregion
//#region src/pages/Privacy.tsx
function Privacy() {
	return /* @__PURE__ */ jsxs(Article, {
		eyebrow: "Privacy",
		title: "What this site collects.",
		updated: "22 August 2026",
		intro: "Short version: this website has no analytics, no cookies, no trackers and no backend. It cannot collect anything about you. The only data BRONAXIS holds is what you choose to send by email or phone.",
		children: [
			/* @__PURE__ */ jsxs(Clause, {
				heading: "No cookies or analytics",
				children: [/* @__PURE__ */ jsx("p", { children: "This site sets no cookies and loads no analytics, advertising or session-recording scripts. Nothing is stored in your browser beyond the normal HTTP cache." }), /* @__PURE__ */ jsx("p", { children: "Fonts are self-hosted and served from this domain, so viewing a page does not send a request to a font provider or CDN." })]
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "The project form",
				children: /* @__PURE__ */ jsxs("p", { children: [
					"The project intake form does not submit anywhere. When you press ",
					/* @__PURE__ */ jsx("em", { children: "Send Project Brief" }),
					", your browser composes an email in your own mail application with the details you typed. Nothing is transmitted until you send that email yourself, and nothing you type is stored by this site."
				] })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Server logs",
				children: /* @__PURE__ */ jsx("p", { children: "The host serving these files may record standard request logs — IP address, user agent, requested URL, timestamp — for reliability and abuse prevention. That is infrastructure logging kept by the hosting provider under its own retention policy. BRONAXIS adds no logging of its own and does not link those records to a person." })
			}),
			/* @__PURE__ */ jsxs(Clause, {
				heading: "If you get in touch",
				children: [
					/* @__PURE__ */ jsx("p", { children: "When you email or call, BRONAXIS keeps your message and contact details for one reason: to reply and, if we work together, to run the project. Depending on the engagement, that can also include documents, credentials and system access you provide." }),
					/* @__PURE__ */ jsx("p", { children: "Project material is kept while the engagement is active and for a reasonable period afterwards for support and record-keeping. Credentials and access are revoked or handed back at the end of the work." }),
					/* @__PURE__ */ jsx("p", { children: "Your details are never sold, rented or shared for marketing." })
				]
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Security assessments",
				children: /* @__PURE__ */ jsx("p", { children: "Findings from a security assessment are confidential to the client. Reports are shared only with the people the client names, and are never used as public marketing material — including on this site." })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Links out",
				children: /* @__PURE__ */ jsx("p", { children: "Links to GitHub, LinkedIn, X and Instagram lead to services BRONAXIS does not control. Once you follow one, that service's own privacy policy applies." })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Your requests",
				children: /* @__PURE__ */ jsxs("p", { children: [
					"Ask for a copy of what is held about you, a correction, or deletion, and it will be actioned. Write to",
					" ",
					/* @__PURE__ */ jsx("a", {
						href: `mailto:${CONTACT.email}?subject=Privacy%20request`,
						children: CONTACT.email
					}),
					" — you will get a reply, and where deletion would conflict with a legal or accounting obligation, you will be told exactly what has to be kept and why."
				] })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Changes",
				children: /* @__PURE__ */ jsx("p", { children: "If this policy changes, the date at the top changes with it. There is no mailing list to notify, because there is no mailing list." })
			})
		]
	});
}
//#endregion
//#region src/pages/Terms.tsx
function Terms() {
	return /* @__PURE__ */ jsxs(Article, {
		eyebrow: "Terms",
		title: "Terms of use.",
		updated: "22 August 2026",
		intro: "These terms cover this website. Paid work is governed by the written proposal signed for that engagement — where the two differ, the signed proposal wins.",
		children: [
			/* @__PURE__ */ jsx(Clause, {
				heading: "This website",
				children: /* @__PURE__ */ jsx("p", { children: "Everything here is descriptive. Pages, diagrams and service lists explain how BRONAXIS works; none of it is a quote, an offer or a contract, and prices are not published here because scope decides them." })
			}),
			/* @__PURE__ */ jsxs(Clause, {
				heading: "Work shown",
				children: [/* @__PURE__ */ jsx("p", { children: "The projects on this site are prototypes and demonstrations built to show architecture and approach. They are labelled as such. No client names, revenue figures or performance metrics are claimed anywhere on this site, and nothing here should be read as a case study of a paying engagement." }), /* @__PURE__ */ jsx("p", { children: "No testimonials or client reviews appear on this site. If any are published later they will be attributed and verifiable — not written in-house and not edited into looking real." })]
			}),
			/* @__PURE__ */ jsxs(Clause, {
				heading: "Security testing authorization",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-ink",
						children: AUTHORIZATION_NOTICE
					}),
					/* @__PURE__ */ jsx("p", { children: "Before any assessment begins, the following must exist in writing:" }),
					/* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsx("li", { children: "Authorization from the party that owns or legally controls the target system." }),
						/* @__PURE__ */ jsx("li", { children: "A defined scope: the hosts, domains, applications and accounts in and out of bounds." }),
						/* @__PURE__ */ jsx("li", { children: "An agreed testing window and a named contact reachable during it." }),
						/* @__PURE__ */ jsx("li", { children: "Agreed limits on intrusive techniques, and no testing that degrades a live service." })
					] }),
					/* @__PURE__ */ jsx("p", { children: "Third-party systems, shared platforms and vendor infrastructure are out of scope unless that vendor has given its own documented permission. Requests to test a system the requester does not control, or to work without written authorization, are declined." }),
					/* @__PURE__ */ jsx("p", { children: "Deliverables are defensive: reproducible findings, impact, and the remediation steps needed to close them. BRONAXIS does not supply exploitation tooling, weaponised proof-of-concept code, or techniques for evading a third party's monitoring." })
				]
			}),
			/* @__PURE__ */ jsxs(Clause, {
				heading: "What is promised",
				children: [
					/* @__PURE__ */ jsx("p", { children: "Systems are built to an agreed specification, tested, and documented. Timelines and estimates are honest estimates, not fixed dates, and they move when scope moves." }),
					/* @__PURE__ */ jsx("p", { children: "What is not promised: a specific revenue, ranking or conversion outcome. Automation removes manual work reliably; it does not guarantee a business result, and any provider claiming otherwise is guessing." }),
					/* @__PURE__ */ jsx("p", { children: "A security assessment reports what was found within the agreed scope and window. No assessment can prove a system has no remaining vulnerabilities." })
				]
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Third-party services",
				children: /* @__PURE__ */ jsx("p", { children: "Most systems depend on services BRONAXIS does not own — automation platforms, model providers, hosting, CRMs, email infrastructure. Their terms, availability, rate limits and pricing are theirs. Subscription costs are the client's and are quoted separately from build cost." })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Ownership",
				children: /* @__PURE__ */ jsx("p", { children: "On final payment, the client owns the deliverables built for them: source code, workflows, configuration and documentation. BRONAXIS keeps the right to reuse its own generic libraries, patterns and internal tooling — never client data, credentials or business-specific logic." })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Confidentiality",
				children: /* @__PURE__ */ jsx("p", { children: "Client systems, data and documents are treated as confidential and are not discussed, published or used as examples without written permission. Access is requested at the lowest level that does the job and handed back when the work ends." })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Liability and law",
				children: /* @__PURE__ */ jsx("p", { children: "This website is provided as is, without warranty, and BRONAXIS is not liable for decisions made on the basis of information published here. Liability for paid work, and the law and venue that govern it, are set out in the signed engagement agreement for that project." })
			}),
			/* @__PURE__ */ jsx(Clause, {
				heading: "Questions",
				children: /* @__PURE__ */ jsxs("p", { children: [
					"Anything unclear here is worth asking about before work starts. Write to",
					" ",
					/* @__PURE__ */ jsx("a", {
						href: `mailto:${CONTACT.email}?subject=Terms%20question`,
						children: CONTACT.email
					}),
					"."
				] })
			})
		]
	});
}
//#endregion
//#region src/routes.ts
var ROUTES = [
	{
		path: "/",
		title: "BRONAXIS — AI Automation, Software & Digital Systems",
		description: "BRONAXIS builds AI-powered automations, software and digital systems that eliminate repetitive work and turn fragmented processes into reliable infrastructure.",
		ogDescription: "AI automation, software development, security assessment and growth systems. We build useful systems."
	},
	{
		path: "/privacy",
		title: "Privacy — BRONAXIS",
		description: "What BRONAXIS collects through this website, why, how long it is kept, and how to have it removed."
	},
	{
		path: "/terms",
		title: "Terms — BRONAXIS",
		description: "The terms that apply to this website and to BRONAXIS engagements, including the authorization required for security testing."
	}
];
var NOT_FOUND_ROUTE = {
	path: "/404",
	title: "Page not found — BRONAXIS",
	description: "That page does not exist. Head back to the BRONAXIS homepage.",
	noindex: true
};
function resolveRoute(path) {
	return ROUTES.find((route) => route.path === path) ?? NOT_FOUND_ROUTE;
}
//#endregion
//#region src/App.tsx
function Page({ path }) {
	switch (path) {
		case "/": return /* @__PURE__ */ jsx(Home, {});
		case "/privacy": return /* @__PURE__ */ jsx(Privacy, {});
		case "/terms": return /* @__PURE__ */ jsx(Terms, {});
		default: return /* @__PURE__ */ jsx(NotFound, {});
	}
}
function Shell() {
	const { path } = useRouter();
	useDocumentMeta(resolveRoute(path));
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("a", {
			href: "#main",
			className: "sr-only-focusable btn btn-primary focus:top-4 focus:left-4 focus:z-60",
			children: "Skip to content"
		}),
		/* @__PURE__ */ jsx(Navbar, {}),
		/* @__PURE__ */ jsx("main", {
			id: "main",
			children: /* @__PURE__ */ jsx(Page, { path })
		}),
		/* @__PURE__ */ jsx(Footer, {})
	] });
}
function App({ path }) {
	return /* @__PURE__ */ jsx(RouterProvider, {
		initialPath: path,
		children: /* @__PURE__ */ jsx(Shell, {})
	});
}
//#endregion
//#region src/entry-server.tsx
function render(path) {
	return renderToString(/* @__PURE__ */ jsx(App, { path }));
}
//#endregion
export { NOT_FOUND_ROUTE, ROUTES, SITE_URL, render };
