// Enough of a DOM for Node to import modules that touch a canvas at load time.
const c = new Proxy(() => { }, { get: () => c, set: () => true, apply: () => c }); globalThis.document = { createElement: () => ({ getContext: () => c }) };
