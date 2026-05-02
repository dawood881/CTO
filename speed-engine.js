export class SpeedTestEngine {
    constructor(options = {}) {
        this.testUrl = options.testUrl || 'https://speed.cloudflare.com/__down?bytes=5000000'; // Default 5MB
        this.onProgress = options.onProgress || (() => {});
    }

    async run() {
        const startTime = performance.now();
        const response = await fetch(`${this.testUrl}&cb=${Date.now()}`);
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const contentLength = +response.headers.get('Content-Length');
        const reader = response.body.getReader();
        let receivedLength = 0;

        while (true) {
            const { done, value } = await reader.read();

            if (done) {
                break;
            }

            receivedLength += value.length;
            
            const currentTime = performance.now();
            const elapsed = (currentTime - startTime) / 1000;
            const currentSpeedMbps = (receivedLength * 8) / (elapsed * 1024 * 1024);
            
            this.onProgress({
                loaded: receivedLength,
                total: contentLength,
                percent: contentLength ? (receivedLength / contentLength) * 100 : 0,
                speedMbps: currentSpeedMbps
            });
        }

        const endTime = performance.now();
        const durationInSeconds = (endTime - startTime) / 1000;
        const bitsLoaded = receivedLength * 8;
        const finalSpeedMbps = bitsLoaded / (durationInSeconds * 1024 * 1024);

        return {
            speedMbps: finalSpeedMbps,
            duration: durationInSeconds,
            sizeMB: receivedLength / (1024 * 1024)
        };
    }
}
