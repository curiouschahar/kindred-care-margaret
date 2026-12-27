// Collect 80 ms packets on the browser's audio thread. Nothing is routed to the speaker.
class Capture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = new Float32Array(1280);
    this.cursor = 0;
  }
  process(inputs) {
    const x = inputs[0]?.[0];
    if (x)
      for (const sample of x) {
        this.samples[this.cursor++] = sample;
        if (this.cursor === this.samples.length) {
          this.port.postMessage(this.samples);
          this.cursor = 0;
        }
      }
    return true;
  }
}
registerProcessor("capture", Capture);
