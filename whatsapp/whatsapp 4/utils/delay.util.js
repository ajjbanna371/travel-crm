"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomDelayMs = randomDelayMs;
exports.sleep = sleep;
function randomDelayMs(minSeconds = 3, maxSeconds = 10) {
    const min = minSeconds * 1000;
    const max = maxSeconds * 1000;
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
async function sleep(ms) {
    await new Promise((resolve) => setTimeout(resolve, ms));
}
//# sourceMappingURL=delay.util.js.map