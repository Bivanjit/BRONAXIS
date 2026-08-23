import { useEffect, useMemo, useRef } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Canvas, useFrame } from "@react-three/fiber";
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, EdgesGeometry, Float32BufferAttribute, OctahedronGeometry, QuadraticBezierCurve3, TetrahedronGeometry, Vector3 } from "three";
//#region src/components/sections/HeroVisual3D.tsx
var NODES = [
	{
		id: "src-a",
		kind: "source",
		position: [
			-5,
			1.9,
			.5
		]
	},
	{
		id: "src-b",
		kind: "source",
		position: [
			-5.25,
			.05,
			-.55
		]
	},
	{
		id: "src-c",
		kind: "source",
		position: [
			-4.9,
			-1.85,
			.3
		]
	},
	{
		id: "gateway",
		kind: "gate",
		position: [
			-2.5,
			.05,
			0
		]
	},
	{
		id: "router",
		kind: "ai",
		position: [
			0,
			.5,
			.25
		]
	},
	{
		id: "worker-a",
		kind: "worker",
		position: [
			2.5,
			1.95,
			-.4
		]
	},
	{
		id: "worker-b",
		kind: "worker",
		position: [
			2.62,
			.15,
			.45
		]
	},
	{
		id: "worker-c",
		kind: "worker",
		position: [
			2.5,
			-1.7,
			.1
		]
	},
	{
		id: "store",
		kind: "store",
		position: [
			5.05,
			1.15,
			0
		]
	},
	{
		id: "app",
		kind: "app",
		position: [
			5.1,
			-1.35,
			0
		]
	}
];
var NODE_BY_ID = new Map(NODES.map((node) => [node.id, node]));
var EDGES = [
	{
		from: "src-a",
		to: "gateway",
		stage: "pre"
	},
	{
		from: "src-b",
		to: "gateway",
		stage: "pre"
	},
	{
		from: "src-c",
		to: "gateway",
		stage: "pre"
	},
	{
		from: "gateway",
		to: "router",
		stage: "pre"
	},
	{
		from: "router",
		to: "worker-a",
		stage: "post"
	},
	{
		from: "router",
		to: "worker-b",
		stage: "post"
	},
	{
		from: "router",
		to: "worker-c",
		stage: "post"
	},
	{
		from: "worker-a",
		to: "store",
		stage: "post"
	},
	{
		from: "worker-b",
		to: "store",
		stage: "post"
	},
	{
		from: "worker-b",
		to: "app",
		stage: "post"
	},
	{
		from: "worker-c",
		to: "app",
		stage: "post"
	},
	{
		from: "app",
		to: "router",
		stage: "post",
		arc: -3.4
	}
];
/** Rendered as real DOM text so the type matches the rest of the page exactly. */
var LABELS = [
	{
		nodeId: "src-a",
		text: "Ingress",
		place: "above"
	},
	{
		nodeId: "gateway",
		text: "API gateway",
		place: "below"
	},
	{
		nodeId: "router",
		text: "AI router",
		place: "above"
	},
	{
		nodeId: "worker-a",
		text: "Workers",
		place: "above"
	},
	{
		nodeId: "store",
		text: "Data store",
		place: "above"
	},
	{
		nodeId: "app",
		text: "Application",
		place: "below"
	}
];
var SAMPLES = 28;
var PACKETS_PER_EDGE = 2;
/** Mirrors the CSS tokens; WebGL cannot read the custom properties. The scene
*  draws on a white plate, so every line is navy at a fraction of full strength
*  rather than a light line on a void: floor faintest, traces next, node
*  outlines strongest, accents on top. */
var SIGNAL = "#2457d6";
var PLASMA = "#7656d6";
var TRUNK = "#243653";
var NODE_LINE = "#243653";
var PAPER = "#ffffff";
/** Samples every edge once so packets can travel it at a steady rate. */
function buildEdgeSamples() {
	return EDGES.map((edge) => {
		const from = NODE_BY_ID.get(edge.from);
		const to = NODE_BY_ID.get(edge.to);
		const start = new Vector3(...from.position);
		const end = new Vector3(...to.position);
		if (edge.arc === void 0) return {
			stage: edge.stage,
			points: Array.from({ length: SAMPLES }, (_, index) => start.clone().lerp(end, index / 27))
		};
		const control = start.clone().add(end).multiplyScalar(.5);
		control.y = edge.arc;
		return {
			stage: edge.stage,
			points: new QuadraticBezierCurve3(start, control, end).getPoints(27)
		};
	});
}
/** Keeps only the hard edges of a solid, then throws the solid away. */
function edgesOf(source) {
	const edges = new EdgesGeometry(source);
	source.dispose();
	return edges;
}
/**
* A round packet with a solid core and a short falloff. The RGB stays white and
* the alpha does the shaping, so the material's `color` tints it — and the
* falloff is kept tight because a soft glow would simply dissolve into the
* white plate the scene sits on.
*/
function makePacketSprite() {
	const size = 32;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const context = canvas.getContext("2d");
	if (context) {
		const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
		gradient.addColorStop(0, "rgba(255,255,255,1)");
		gradient.addColorStop(.42, "rgba(255,255,255,1)");
		gradient.addColorStop(.72, "rgba(255,255,255,0.34)");
		gradient.addColorStop(1, "rgba(255,255,255,0)");
		context.fillStyle = gradient;
		context.fillRect(0, 0, size, size);
	}
	return new CanvasTexture(canvas);
}
function PacketField({ samples, color, speed, seed }) {
	const sprite = useMemo(makePacketSprite, []);
	const count = samples.length * PACKETS_PER_EDGE;
	const geometry = useMemo(() => {
		const geo = new BufferGeometry();
		geo.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
		return geo;
	}, [count]);
	useEffect(() => () => {
		geometry.dispose();
		sprite.dispose();
	}, [geometry, sprite]);
	useFrame((state) => {
		const attribute = geometry.getAttribute("position");
		const array = attribute.array;
		const time = state.clock.elapsedTime * speed;
		let cursor = 0;
		for (let edge = 0; edge < samples.length; edge += 1) {
			const points = samples[edge].points;
			const last = points.length - 1;
			for (let packet = 0; packet < PACKETS_PER_EDGE; packet += 1) {
				const scaled = (time + (edge * .37 + packet / PACKETS_PER_EDGE + seed) % 1) % 1 * last;
				const index = Math.floor(scaled);
				const blend = scaled - index;
				const a = points[index];
				const b = points[Math.min(index + 1, last)];
				array[cursor] = a.x + (b.x - a.x) * blend;
				array[cursor + 1] = a.y + (b.y - a.y) * blend;
				array[cursor + 2] = a.z + (b.z - a.z) * blend;
				cursor += 3;
			}
		}
		attribute.needsUpdate = true;
	});
	return /* @__PURE__ */ jsx("points", {
		geometry,
		frustumCulled: false,
		children: /* @__PURE__ */ jsx("pointsMaterial", {
			size: .16,
			sizeAttenuation: true,
			color,
			map: sprite,
			transparent: true,
			depthWrite: false
		})
	});
}
function Scene({ pointer, labelRefs, onReady }) {
	const groupRef = useRef(null);
	const readyRef = useRef(false);
	const projected = useMemo(() => new Vector3(), []);
	const edgeSamples = useMemo(buildEdgeSamples, []);
	const preSamples = useMemo(() => edgeSamples.filter((edge) => edge.stage === "pre"), [edgeSamples]);
	const postSamples = useMemo(() => edgeSamples.filter((edge) => edge.stage === "post"), [edgeSamples]);
	const nodeGeometries = useMemo(() => ({
		source: edgesOf(new TetrahedronGeometry(.3)),
		gate: edgesOf(new BoxGeometry(.52, .52, .52)),
		ai: edgesOf(new OctahedronGeometry(.46)),
		worker: edgesOf(new BoxGeometry(.32, .32, .32)),
		store: edgesOf(new CylinderGeometry(.32, .32, .46, 14, 1)),
		app: edgesOf(new BoxGeometry(.66, .46, .46))
	}), []);
	const trunkGeometry = useMemo(() => {
		const positions = [];
		for (const { points } of edgeSamples) for (let index = 0; index < points.length - 1; index += 1) {
			const a = points[index];
			const b = points[index + 1];
			positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
		}
		const geo = new BufferGeometry();
		geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
		return geo;
	}, [edgeSamples]);
	const floorGeometry = useMemo(() => {
		const positions = [];
		const y = -3.05;
		for (let x = -7; x <= 7; x += 1) positions.push(x, y, -3, x, y, 3);
		for (let z = -3; z <= 3; z += 1) positions.push(-7, y, z, 7, y, z);
		const geo = new BufferGeometry();
		geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
		return geo;
	}, []);
	useEffect(() => () => {
		Object.values(nodeGeometries).forEach((geometry) => geometry.dispose());
		trunkGeometry.dispose();
		floorGeometry.dispose();
	}, [
		nodeGeometries,
		trunkGeometry,
		floorGeometry
	]);
	useFrame((state, delta) => {
		const group = groupRef.current;
		if (!group) return;
		group.scale.setScalar(Math.min(1, state.viewport.width / 12.8));
		const drift = Math.sin(state.clock.elapsedTime * .15) * .05;
		const cursor = pointer.current ?? {
			x: 0,
			y: 0
		};
		const targetY = -.24 + drift + cursor.x * .2;
		const targetX = .08 - cursor.y * .11;
		const damping = 1 - Math.exp(-5 * delta);
		group.rotation.y += (targetY - group.rotation.y) * damping;
		group.rotation.x += (targetX - group.rotation.x) * damping;
		group.updateMatrixWorld();
		for (let index = 0; index < LABELS.length; index += 1) {
			const element = labelRefs[index]?.current;
			const node = NODE_BY_ID.get(LABELS[index].nodeId);
			if (!element || !node) continue;
			projected.set(...node.position).applyMatrix4(group.matrixWorld).project(state.camera);
			const x = (projected.x * .5 + .5) * state.size.width;
			const y = (-projected.y * .5 + .5) * state.size.height;
			element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
		}
		if (!readyRef.current) {
			readyRef.current = true;
			onReady();
		}
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("fog", {
		attach: "fog",
		args: [
			PAPER,
			13.5,
			30
		]
	}), /* @__PURE__ */ jsxs("group", {
		ref: groupRef,
		rotation: [
			.08,
			-.24,
			0
		],
		children: [
			/* @__PURE__ */ jsx("lineSegments", {
				geometry: floorGeometry,
				children: /* @__PURE__ */ jsx("lineBasicMaterial", {
					color: SIGNAL,
					transparent: true,
					opacity: .14
				})
			}),
			/* @__PURE__ */ jsx("lineSegments", {
				geometry: trunkGeometry,
				children: /* @__PURE__ */ jsx("lineBasicMaterial", {
					color: TRUNK,
					transparent: true,
					opacity: .34
				})
			}),
			NODES.map((node) => /* @__PURE__ */ jsx("lineSegments", {
				position: node.position,
				geometry: nodeGeometries[node.kind],
				children: /* @__PURE__ */ jsx("lineBasicMaterial", {
					color: node.kind === "ai" ? PLASMA : NODE_LINE,
					transparent: true,
					opacity: node.kind === "source" ? .45 : .75
				})
			}, node.id)),
			/* @__PURE__ */ jsxs("mesh", {
				position: NODE_BY_ID.get("router").position,
				children: [/* @__PURE__ */ jsx("octahedronGeometry", { args: [.15] }), /* @__PURE__ */ jsx("meshBasicMaterial", { color: PLASMA })]
			}),
			/* @__PURE__ */ jsx(PacketField, {
				samples: preSamples,
				color: SIGNAL,
				speed: .16,
				seed: 0
			}),
			/* @__PURE__ */ jsx(PacketField, {
				samples: postSamples,
				color: PLASMA,
				speed: .13,
				seed: .41
			})
		]
	})] });
}
function clamp(value) {
	return Math.max(-1.2, Math.min(1.2, value));
}
function SystemGraph({ active, onReady }) {
	const rootRef = useRef(null);
	const pointer = useRef({
		x: 0,
		y: 0
	});
	const labelRefs = useMemo(() => LABELS.map(() => ({ current: null })), []);
	useEffect(() => {
		if (!window.matchMedia("(pointer: fine)").matches) return;
		const onMove = (event) => {
			const rect = rootRef.current?.getBoundingClientRect();
			if (!rect || rect.width === 0) return;
			pointer.current.x = clamp((event.clientX - rect.left) / rect.width * 2 - 1);
			pointer.current.y = clamp((event.clientY - rect.top) / rect.height * 2 - 1);
		};
		window.addEventListener("pointermove", onMove, { passive: true });
		return () => window.removeEventListener("pointermove", onMove);
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		ref: rootRef,
		"aria-hidden": true,
		className: "absolute inset-0",
		children: [/* @__PURE__ */ jsx(Canvas, {
			frameloop: active ? "always" : "never",
			dpr: [1, 1.75],
			camera: {
				fov: 30,
				position: [
					0,
					.35,
					14
				],
				near: .1,
				far: 44
			},
			gl: {
				antialias: true,
				alpha: true,
				powerPreference: "high-performance"
			},
			style: { pointerEvents: "none" },
			children: /* @__PURE__ */ jsx(Scene, {
				pointer,
				labelRefs,
				onReady
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "pointer-events-none absolute inset-0 hidden lg:block",
			children: LABELS.map((label, index) => /* @__PURE__ */ jsxs("span", {
				ref: (element) => {
					labelRefs[index].current = element;
				},
				className: "absolute top-0 left-0 block size-0",
				children: [/* @__PURE__ */ jsx("span", {
					className: `absolute left-1/2 -translate-x-1/2 font-mid text-[0.625rem] tracking-[0.14em] whitespace-nowrap text-muted uppercase ${label.place === "above" ? "bottom-3.5" : "top-3.5"}`,
					children: label.text
				}), /* @__PURE__ */ jsx("span", { className: `absolute left-1/2 h-2.5 w-px -translate-x-1/2 bg-rule-2 ${label.place === "above" ? "bottom-1" : "top-1"}` })]
			}, label.nodeId))
		})]
	});
}
//#endregion
export { SystemGraph as default };
