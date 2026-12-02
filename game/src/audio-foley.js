// Procedural WebAudio Garden & Aqueduct Foley
class GardenAudio {
	constructor() { this.ctx = null; this.muted = false; }
	unlock() {
		if (this.muted) return null;
		if (!this.ctx && typeof window !== 'undefined') { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
		if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
		return this.ctx;
	}
	toggleMute() { return (this.muted = !this.muted); }
	tone(freq,dur,type = 'triangle',peak = 0.08,delay = 0) {
		const c = this.unlock(); if (!c) return;
		const now = c.currentTime + delay,o = c.createOscillator(),g = c.createGain();
		o.type = type; o.frequency.setValueAtTime(freq,now);
		g.gain.setValueAtTime(0.0001,now); g.gain.exponentialRampToValueAtTime(peak,now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001,now + dur);
		o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + dur + 0.02);
	}
	noise(dur,freq,peak = 0.06) {
		const c = this.unlock(); if (!c) return;
		const now = c.currentTime,len = Math.max(1,Math.floor(c.sampleRate * dur)),b = c.createBuffer(1,len,c.sampleRate),d = b.getChannelData(0);
		for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
		const s = c.createBufferSource(),f = c.createBiquadFilter(),g = c.createGain();
		s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(freq,now); f.Q.setValueAtTime(1.4,now);
		g.gain.setValueAtTime(0.0001,now); g.gain.exponentialRampToValueAtTime(peak,now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001,now + dur);
		s.connect(f); f.connect(g); g.connect(c.destination); s.start(now);
	}
	playPlant() { this.noise(0.09,420,0.07); this.tone(240,0.09,'triangle',0.07,0.01); this.tone(330,0.11,'sine',0.05,0.04); }
	playWater() { this.noise(0.22,1250,0.055); this.tone(520,0.08,'sine',0.04,0.02); this.tone(660,0.09,'sine',0.035,0.07); }
	playSluice(open) { this.tone(open ? 210 : 165,0.14,'square',0.045); this.tone(open ? 320 : 120,0.16,'triangle',0.06,0.05); if (open) this.noise(0.32,920,0.07); }
	playRefill() { this.noise(0.26,980,0.06); this.tone(392,0.12,'sine',0.05); this.tone(523,0.12,'sine',0.05,0.08); this.tone(659,0.16,'sine',0.06,0.16); }
	playHarvest() { this.tone(392,0.16,'triangle',0.08); this.tone(494,0.18,'triangle',0.07,0.055); this.tone(587,0.22,'triangle',0.08,0.11); }
	playSell() { this.tone(523,0.14,'triangle',0.08); this.tone(659,0.16,'triangle',0.08,0.06); this.tone(784,0.24,'triangle',0.09,0.12); }
	playSoilWork() { this.noise(0.14,340,0.08); this.tone(190,0.12,'triangle',0.06,0.02); }
	playDawn() { this.tone(330,0.25,'sine',0.07); this.tone(440,0.28,'sine',0.07,0.09); this.tone(554,0.34,'sine',0.08,0.18); this.tone(659,0.42,'triangle',0.07,0.28); }
	playError() { this.tone(180,0.12,'sawtooth',0.04); }
}
export const audio = new GardenAudio();
