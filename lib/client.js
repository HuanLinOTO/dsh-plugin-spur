window.__ModuleLoader__.load({
	id: "@huanlin/dsh-plugin-spur",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/physics.ts
		/**
		* A verlet rope: a chain of points with distance constraints.
		*
		* Coordinate system: absolute screen pixels (the SVG overlay is
		* `position: fixed; inset: 0`).
		*/
		var Rope = class {
			points;
			config;
			anchorX;
			anchorY;
			/** When non-null, the tip is pinned to this position (drag mode). */
			tipPin = null;
			constructor(anchorX, anchorY, config) {
				this.config = config;
				this.anchorX = anchorX;
				this.anchorY = anchorY;
				this.points = [];
				for (let i = 0; i <= config.segments; i++) {
					const y = anchorY + i * config.segmentLength;
					this.points.push({
						x: anchorX,
						y,
						px: anchorX,
						py: y,
						pinned: i === 0
					});
				}
			}
			/** Move the anchor (point 0) to a new position, translating all points. */
			setAnchor(x, y) {
				const dx = x - this.anchorX;
				const dy = y - this.anchorY;
				this.anchorX = x;
				this.anchorY = y;
				for (const p of this.points) {
					p.x += dx;
					p.y += dy;
					p.px += dx;
					p.py += dy;
				}
			}
			/**
			* Pin the tip to a screen position (drag mode). While pinned, the verlet
			* step skips the tip and the constraint solver treats it as fixed.
			*/
			setTip(x, y) {
				this.tipPin = {
					x,
					y
				};
				const tip = this.points[this.points.length - 1];
				if (tip !== void 0) {
					tip.x = x;
					tip.y = y;
					tip.px = x;
					tip.py = y;
					tip.pinned = true;
				}
			}
			/**
			* Release the tip, imparting the given velocity (px/frame at 60fps).
			* Sets the previous position so the next verlet step carries momentum.
			*/
			releaseTip(vxPerFrame, vyPerFrame) {
				this.tipPin = null;
				const tip = this.points[this.points.length - 1];
				if (tip === void 0) return;
				tip.pinned = false;
				tip.px = tip.x - vxPerFrame;
				tip.py = tip.y - vyPerFrame;
			}
			/** Current tip speed in px/frame (verlet velocity magnitude). */
			tipSpeed() {
				const tip = this.points[this.points.length - 1];
				if (tip === void 0) return 0;
				const vx = tip.x - tip.px;
				const vy = tip.y - tip.py;
				return Math.sqrt(vx * vx + vy * vy);
			}
			/** Read-only view of the point positions (for rendering). */
			get pathPoints() {
				return this.points;
			}
			/**
			* One physics step.
			* @param dt - frame delta in seconds (e.g. 1/60).
			*/
			update(dt) {
				const { gravity, damping, iterations, segmentLength } = this.config;
				for (const p of this.points) {
					if (p.pinned) continue;
					const vx = (p.x - p.px) * damping;
					const vy = (p.y - p.py) * damping;
					p.px = p.x;
					p.py = p.y;
					p.x += vx;
					p.y += vy + gravity * dt * dt;
				}
				for (let iter = 0; iter < iterations; iter++) for (let i = 0; i < this.points.length - 1; i++) {
					const a = this.points[i];
					const b = this.points[i + 1];
					const dx = b.x - a.x;
					const dy = b.y - a.y;
					const dist = Math.sqrt(dx * dx + dy * dy);
					if (dist < 1e-4) continue;
					const diff = (dist - segmentLength) / dist;
					const ax = dx * .5 * diff;
					const ay = dy * .5 * diff;
					if (!a.pinned) {
						a.x += ax;
						a.y += ay;
					}
					if (!b.pinned) {
						b.x -= ax;
						b.y -= ay;
					}
				}
				if (this.tipPin !== null) {
					const tip = this.points[this.points.length - 1];
					if (tip !== void 0) {
						tip.x = this.tipPin.x;
						tip.y = this.tipPin.y;
					}
				}
			}
		};
		//#endregion
		//#region \0dsh-css:D:\Projects\deepseek-harness\dsh-spur\src\client\Braid.module.css.mjs
		const css = "/* Braid (辫子): a verlet rope hanging from the top-right of the viewport.\n *\n * The anchor div is a zero-size lifecycle placeholder inside the composer\n * dock. The visible braid is a fixed SVG overlay ported to document.dfsbhy1_body.\n *\n * Every color resolves through a --dsw-alias-* token (no literal colors). */\n\n.dfsbhy1_anchor {\n  /* Zero-size: the dock entry only needs to exist for slot lifecycle. The\n   * visible braid is the fixed overlay below. */\n  width: 0;\n  height: 0;\n  pointer-events: none;\n}\n\n.dfsbhy1_overlay {\n  position: fixed;\n  inset: 0;\n  width: 100vw;\n  height: 100vh;\n  pointer-events: none;\n  z-index: 9999;\n  overflow: visible;\n}\n\n/* The braid cord: a thick stroke that tapers via stroke-width animation\n * when whipped. Color is the brand primary so it reads as part of the UI. */\n.dfsbhy1_braid {\n  stroke: var(--dsw-alias-brand-primary, #3964fe);\n  stroke-width: 5;\n  opacity: 0.85;\n  transition: stroke-width 0.15s ease, opacity 0.15s ease;\n  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.15));\n}\n\n.dfsbhy1_overlay[data-whipped] .dfsbhy1_braid {\n  stroke-width: 7;\n  opacity: 1;\n  filter: drop-shadow(0 0 8px var(--dsw-alias-brand-primary, #3964fe));\n}\n\n/* The grabbable tip circle: the only element with pointer events. */\n.dfsbhy1_tip {\n  fill: var(--dsw-alias-brand-primary, #3964fe);\n  stroke: var(--dsw-alias-bg-layer-1, #ffffff);\n  stroke-width: 2;\n  pointer-events: auto;\n  cursor: grab;\n  transition: r 0.15s ease, fill 0.15s ease;\n  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));\n}\n\n.dfsbhy1_tip:active {\n  cursor: grabbing;\n  r: 14;\n}\n\n.dfsbhy1_overlay[data-whipped] .dfsbhy1_tip {\n  fill: var(--dsw-alias-accent-warm, #f59e0b);\n  r: 16;\n}\n\n.dfsbhy1_tip:hover {\n  r: 13;\n}\n";
		const classMap = {
			"body": "dfsbhy1_body",
			"anchor": "dfsbhy1_anchor",
			"overlay": "dfsbhy1_overlay",
			"braid": "dfsbhy1_braid",
			"tip": "dfsbhy1_tip"
		};
		const tagId = "@huanlin/dsh-plugin-spur/Braid.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@huanlin/dsh-plugin-spur";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region src/client/Braid.tsx
		/**
		* Braid — the braided whip (辫子) component.
		*
		* Renders a `position: fixed` SVG overlay containing a verlet rope. The
		* rope hangs from a screen-fixed anchor near the top-right of the viewport
		* into the chat area. The tip is a grabbable circle (`pointer-events: auto`
		* on an otherwise `pointer-events: none` overlay).
		*
		* Interaction:
		*   - mousedown on tip → start drag, pin tip to mouse.
		*   - mousemove → tip follows mouse, velocity tracked (exponential moving
		*     average for stability).
		*   - mouseup → release tip with last velocity. If speed exceeds the
		*     threshold, send "go work!" to the agent:
		*       1. Save the current draft (restored after submit completes).
		*       2. `inputActions.setDraft('go work!')`
		*       3. `inputActions.submit()`
		*       4. On phase returning to 'plain', restore the saved draft.
		*
		* The draft save/restore avoids clobbering the user's in-progress text.
		*
		* @module @huanlin/dsh-plugin-spur/client/Braid
		*/
		/** Rope tuning: 10 segments × 16px = 160px hanging length. */
		const ROPE_CONFIG = {
			segments: 10,
			segmentLength: 16,
			gravity: 1400,
			damping: .96,
			iterations: 5
		};
		/** Mouse speed (px/ms) above which a release counts as a whip. */
		const WHIP_SPEED_THRESHOLD = 2;
		/** The message sent to the agent on a successful whip. */
		const WHIP_MESSAGE = "go work!";
		/** Screen offset of the anchor from the top-right corner. */
		const ANCHOR_OFFSET_RIGHT = 48;
		const ANCHOR_OFFSET_TOP = 72;
		/** Frame dt used by the physics step (fixed 60fps assumption). */
		const FRAME_DT = 1 / 60;
		/** Velocity smoothing factor (exponential moving average). */
		const VELOCITY_SMOOTHING = .4;
		/** How long the whip-crack flash stays visible (ms). */
		const WHIP_FLASH_MS = 800;
		/**
		* Render the braided whip.
		* @param props - dock runtime share + locale seat.
		* @returns the braid anchor + fixed SVG overlay (ported to document.body).
		*/
		function Braid({ input, inputActions, useInput, t }) {
			const pathRef = (0, react.useRef)(null);
			const tipRef = (0, react.useRef)(null);
			const ropeRef = (0, react.useRef)(null);
			const rafRef = (0, react.useRef)(0);
			const draggingRef = (0, react.useRef)(false);
			const mouseRef = (0, react.useRef)({
				x: 0,
				y: 0,
				lastX: 0,
				lastY: 0,
				lastT: 0,
				vx: 0,
				vy: 0
			});
			const savedDraftRef = (0, react.useRef)(null);
			const [restoring, setRestoring] = (0, react.useState)(false);
			const [whipped, setWhipped] = (0, react.useState)(false);
			const [mounted, setMounted] = (0, react.useState)(false);
			const phase = useInput((s) => s.phase);
			(0, react.useEffect)(() => {
				if (!restoring || phase !== "plain") return;
				const saved = savedDraftRef.current;
				if (saved !== null) {
					inputActions.setDraft(saved);
					savedDraftRef.current = null;
				}
				setRestoring(false);
			}, [
				restoring,
				phase,
				inputActions
			]);
			(0, react.useEffect)(() => {
				setMounted(true);
			}, []);
			/** Compute the screen-fixed anchor position (top-right of viewport). */
			const getAnchorPos = (0, react.useCallback)(() => {
				if (typeof window === "undefined") return {
					x: 0,
					y: 0
				};
				return {
					x: window.innerWidth - ANCHOR_OFFSET_RIGHT,
					y: ANCHOR_OFFSET_TOP
				};
			}, []);
			(0, react.useEffect)(() => {
				const init = () => {
					const pos = getAnchorPos();
					if (ropeRef.current === null) ropeRef.current = new Rope(pos.x, pos.y, ROPE_CONFIG);
					else ropeRef.current.setAnchor(pos.x, pos.y);
				};
				init();
				const onResize = () => init();
				window.addEventListener("resize", onResize);
				return () => {
					window.removeEventListener("resize", onResize);
				};
			}, [getAnchorPos]);
			(0, react.useEffect)(() => {
				const tick = () => {
					const rope = ropeRef.current;
					const path = pathRef.current;
					const tip = tipRef.current;
					if (rope !== null && path !== null) {
						rope.update(FRAME_DT);
						const pts = rope.pathPoints;
						if (pts.length > 0) {
							let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
							for (let i = 1; i < pts.length; i++) d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
							path.setAttribute("d", d);
							const tipPt = pts[pts.length - 1];
							if (tip !== null) {
								tip.setAttribute("cx", tipPt.x.toFixed(1));
								tip.setAttribute("cy", tipPt.y.toFixed(1));
							}
						}
					}
					rafRef.current = requestAnimationFrame(tick);
				};
				rafRef.current = requestAnimationFrame(tick);
				return () => {
					cancelAnimationFrame(rafRef.current);
				};
			}, []);
			(0, react.useEffect)(() => {
				const onMouseMove = (e) => {
					if (!draggingRef.current) return;
					const now = performance.now();
					const dt = now - mouseRef.current.lastT;
					if (dt > 0) {
						const instVx = (e.clientX - mouseRef.current.lastX) / dt;
						const instVy = (e.clientY - mouseRef.current.lastY) / dt;
						mouseRef.current.vx = mouseRef.current.vx * .6 + instVx * VELOCITY_SMOOTHING;
						mouseRef.current.vy = mouseRef.current.vy * .6 + instVy * VELOCITY_SMOOTHING;
					}
					mouseRef.current.lastX = e.clientX;
					mouseRef.current.lastY = e.clientY;
					mouseRef.current.lastT = now;
					mouseRef.current.x = e.clientX;
					mouseRef.current.y = e.clientY;
					const rope = ropeRef.current;
					if (rope !== null) rope.setTip(e.clientX, e.clientY);
				};
				const onMouseUp = () => {
					if (!draggingRef.current) return;
					draggingRef.current = false;
					const speed = Math.hypot(mouseRef.current.vx, mouseRef.current.vy);
					const rope = ropeRef.current;
					if (rope !== null) rope.releaseTip(mouseRef.current.vx * 16, mouseRef.current.vy * 16);
					if (speed > WHIP_SPEED_THRESHOLD) {
						if (phase === "plain") {
							savedDraftRef.current = input.draft;
							inputActions.setDraft(WHIP_MESSAGE);
							inputActions.submit();
							setRestoring(true);
						}
						setWhipped(true);
						window.setTimeout(() => setWhipped(false), WHIP_FLASH_MS);
					}
				};
				window.addEventListener("mousemove", onMouseMove);
				window.addEventListener("mouseup", onMouseUp);
				return () => {
					window.removeEventListener("mousemove", onMouseMove);
					window.removeEventListener("mouseup", onMouseUp);
				};
			}, [
				phase,
				input,
				inputActions
			]);
			const onTipMouseDown = (0, react.useCallback)((e) => {
				e.preventDefault();
				e.stopPropagation();
				draggingRef.current = true;
				mouseRef.current.x = mouseRef.current.lastX = e.clientX;
				mouseRef.current.y = mouseRef.current.lastY = e.clientY;
				mouseRef.current.lastT = performance.now();
				mouseRef.current.vx = 0;
				mouseRef.current.vy = 0;
				const rope = ropeRef.current;
				if (rope !== null) rope.setTip(e.clientX, e.clientY);
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: classMap.anchor,
				"aria-hidden": true,
				children: mounted && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					className: classMap.overlay,
					"data-whipped": whipped || void 0,
					"aria-hidden": true,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						ref: pathRef,
						className: classMap.braid,
						d: "",
						fill: "none",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						ref: tipRef,
						className: classMap.tip,
						r: "11",
						cx: 0,
						cy: 0,
						onMouseDown: onTipMouseDown,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("title", { children: t("tooltip") })
					})]
				}), document.body)
			});
		}
		//#endregion
		//#region src/client/dictionaries.ts
		/** All override-language dictionaries for the `NS` namespace. */
		const dicts = {
			ja: {
				tooltip: "編み込みの先端をつかんで振り、エージェントを叱咤しましょう → 「go work!」",
				whipped: "go work!",
				busy: "エージェントが作業中です。少々お待ちください"
			},
			de: {
				tooltip: "Flechte am Ende greifen und schwingen, um den Agenten anzutreiben → „go work!“",
				whipped: "go work!",
				busy: "Agent ist beschäftigt — einen Moment warten"
			},
			fr: {
				tooltip: "Attrapez et balancez la tresse pour stimuler l’agent → « go work! »",
				whipped: "go work!",
				busy: "L’agent est occupé — patientez un instant"
			},
			pt: {
				tooltip: "Pegue na ponta e balance a trança para incitar o agent → «go work!»",
				whipped: "go work!",
				busy: "O agent está ocupado — aguarde um momento"
			},
			ko: {
				tooltip: "땋은 머리 끝을 잡고 휘둘러 에이전트를 재촉하세요 → “go work!”",
				whipped: "go work!",
				busy: "에이전트가 바쁩니다. 잠시 기다려 주세요"
			},
			ar: {
				tooltip: "أمسك طرف الجديلة وحرّكها لتحفّز الوكيل → «go work!»",
				whipped: "go work!",
				busy: "الوكيل مشغول — انتظر قليلاً"
			},
			hi: {
				tooltip: "चोटी के सिरे को पकड़कर घुमाएँ और एजेंट को काम पर लगाएँ → “go work!”",
				whipped: "go work!",
				busy: "एजेंट व्यस्त है — कुछ क्षण प्रतीक्षा करें"
			},
			id: {
				tooltip: "Pegang ujung jalinan dan ayunkan untuk menyemangati agen → “go work!”",
				whipped: "go work!",
				busy: "Agen sedang sibuk — tunggu sebentar"
			},
			tr: {
				tooltip: "Örgünün ucunu tutup sallayarak ajanı harekete geçirin → “go work!”",
				whipped: "go work!",
				busy: "Ajan meşgul — bir dakika bekleyin"
			},
			vi: {
				tooltip: "Nắm đầu dây tết và vung để thúc giục agent → “go work!”",
				whipped: "go work!",
				busy: "Agent đang bận — hãy chờ một chút"
			},
			th: {
				tooltip: "จับปลายเปียแล้วแกว่งเพื่อกระตุ้นให้ agent ทำงาน → “go work!”",
				whipped: "go work!",
				busy: "agent กำลังยุ่ง — โปรดรอสักครู่"
			},
			ru: {
				tooltip: "Возьмитесь за кончик косы и взмахните, чтобы поторопить агента → «go work!»",
				whipped: "go work!",
				busy: "Агент занят — подождите немного"
			},
			it: {
				tooltip: "Afferra la punta della treccia e agitala per spronare l’agente → «go work!»",
				whipped: "go work!",
				busy: "L’agente è occupato — attendi un attimo"
			},
			nl: {
				tooltip: "Pak het uiteinde van de vlecht vast en zwaai om de agent aan te sporen → “go work!”",
				whipped: "go work!",
				busy: "Agent is bezig — wacht even"
			},
			sv: {
				tooltip: "Ta tag i änden av flätan och svinga för att sporra agenten → “go work!”",
				whipped: "go work!",
				busy: "Agenten är upptagen — vänta en stund"
			},
			pl: {
				tooltip: "Chwyć koniec warkocza i zamachnij się, aby zmotywować agenta → „go work!”",
				whipped: "go work!",
				busy: "Agent jest zajęty — poczekaj chwilę"
			},
			"zh-HK": {
				tooltip: "捉住辮子尾用力揮動，鞭策 agent 去開工！",
				whipped: "去開工！",
				busy: "Agent 而家好忙，請稍等"
			},
			"zh-TW": {
				tooltip: "抓住辮子末端揮動，鞭策 agent 去工作！",
				whipped: "去工作！",
				busy: "Agent 目前忙碌中，請稍候"
			},
			"zh-MO": {
				tooltip: "抓住辮子尾揮動，鞭策 agent 去做嘢！",
				whipped: "去做嘢！",
				busy: "Agent 依家好忙，請稍等"
			}
		};
		//#endregion
		//#region src/client/locales.ts
		/** Locale namespace id. */
		const NS = "dsh-spur";
		/** English dictionary. */
		const en = {
			tooltip: "Grab and swing the braid to whip the agent → “go work!”",
			whipped: "go work!",
			busy: "Agent is busy — wait a moment"
		};
		/** Chinese dictionary. */
		const zh = {
			tooltip: "抓住辫子甩动，鞭策 agent 去干活！",
			whipped: "去干活！",
			busy: "Agent 正忙，稍等一下"
		};
		//#endregion
		//#region src/client/index.ts
		/** Required services: slots + locale. */
		const inject = ["slots", "locale"];
		/**
		* Client plugin body: register the braid in the composer dock.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-spur: dictionaries");
			ctx.effect(() => {
				let dispose;
				const sync = () => {
					dispose?.();
					dispose = void 0;
					const store = ctx.get("betterLocale");
					if (store !== void 0) dispose = store.register(NS, dicts);
				};
				sync();
				const unsubscribe = ctx.locale.subscribe(sync);
				return () => {
					unsubscribe();
					dispose?.();
				};
			}, "dsh-spur: better-locale override dicts");
			ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
				name: "conversation.composer.dock",
				id: "dsh-spur",
				order: 50,
				locale: NS
			}, Braid));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map