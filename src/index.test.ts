import { describe, it, expect } from 'vitest';
// @ts-expect-error @types/node is not installed; vitest runs in node
import { existsSync, readFileSync } from 'node:fs';
// @ts-expect-error @types/node is not installed; vitest runs in node
import { execFileSync } from 'node:child_process';

// Reads the output of `npm run build`.
const read = (p: string) => readFileSync(`build/${p}`, 'utf8');
const next = read('next/index.html');
// Needs poppler's pdftotext; the PDF test is skipped without it.
let pdf = '';
try {
	pdf = execFileSync('pdftotext', ['build/next-cv.pdf', '-'], { encoding: 'utf8' });
} catch {
	pdf = '';
}

describe('/next/ (flagged page)', () => {
	it('is noindex, and the home page is not', () => {
		expect(next).toMatch(/<meta name="robots" content="noindex"/);
		expect(read('index.html')).not.toMatch(/noindex/);
	});

	it('has exactly one main and links to an existing CV', () => {
		expect(next.match(/<main[\s>]/g)).toHaveLength(1);
		expect(next).toContain('href="/next-cv.pdf"');
		expect(existsSync('build/next-cv.pdf')).toBe(true);
	});

	const noLeaks = (text: string) => {
		expect(text).not.toMatch(/\/Users\/|\/home\/|file:\/\//);
		expect(text).not.toMatch(/\+\d{2}[\d\s-]{8,}|\b\d{3}[ -]\d{3}[ -]\d{3}\b/);
		expect(text).not.toContain('40%');
		const emails = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [];
		for (const e of emails) expect(e).toBe('hypeofpipe+job@gmail.com');
	};

	it('page leaks nothing and has no "40%"', () => {
		noLeaks(next);
		expect(next).toContain('hypeofpipe+job@gmail.com');
	});

	it.skipIf(!pdf)('CV PDF text leaks nothing and has no "40%"', () => noLeaks(pdf));
});
