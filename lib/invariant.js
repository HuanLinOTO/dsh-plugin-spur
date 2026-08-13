//#region src/invariant.ts
const PACKAGE_NAME = "@huanlin/dsh-plugin-spur";
/** Cordis companion plugin name. */
const name = "dsh-spur-invariant";
/** Service required before the companion can reserve package ownership. */
const inject = ["invariants"];
/**
* No runtime invariant: the single `conversation.composer.dock` slot
* registration is a registry-owned contribution whose disposal is proven
* by the HMR-safety spec. It emits no cordis events and owns no
* cross-plugin mutable state.
*/
const install = () => {};
/**
* Register this package's invariant companion.
* @param ctx - Cordis context carrying the invariant service.
* @returns the installed registration's disposer after setup succeeds.
*/
const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
//#endregion
export { apply, inject, name };
