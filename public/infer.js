// No network transmission of image data. Only the model and runtime are loaded.
importScripts("/ort.wasm.min.js");
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;
ort.env.wasm.wasmPaths = location.origin + "/";
onmessage = async ({ data: x }) => {
  try {
    const N = 224 * 224;
    const session = await ort.InferenceSession.create("/screen.onnx", {
      executionProviders: ["wasm"],
    });
    const out = await session.run({
      [session.inputNames[0]]: new ort.Tensor("float32", x, [1, 3, 224, 224]),
    });
    const [real, fake] = out[session.outputNames[0]].data;
    if (!Number.isFinite(fake - real)) throw Error();
    postMessage(1 / (1 + Math.exp(real - fake)));
  } catch {
    postMessage(null);
  }
};
