import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, parse } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findProjectRoot } from "../../src/cli/project-root.ts";

const roots: string[] = [];
afterEach(() => {
	for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("launch project discovery", () => {
	it("finds the nearest checkout from a nested launch directory, including git files", () => {
		const root = realpathSync(mkdtempSync(join(tmpdir(), "autorag-project-")));
		roots.push(root);
		mkdirSync(join(root, ".git"));
		const nested = join(root, "nested");
		mkdirSync(join(nested, "src"), { recursive: true });
		expect(findProjectRoot(join(nested, "src"))).toBe(root);
		writeFileSync(join(nested, ".git"), "gitdir: ../.git/modules/nested\n");
		expect(findProjectRoot(join(nested, "src"))).toBe(nested);
	});
	it("resolves a symlinked launch directory", () => {
		const root = realpathSync(mkdtempSync(join(tmpdir(), "autorag-project-")));
		roots.push(root);
		mkdirSync(join(root, "checkout", ".git"), { recursive: true });
		symlinkSync(join(root, "checkout"), join(root, "link"), "junction");
		expect(findProjectRoot(join(root, "link"))).toBe(join(root, "checkout"));
	});
	it("stops at the filesystem root when no checkout exists", () => {
		expect(findProjectRoot(parse(tmpdir()).root)).toBeUndefined();
	});
});
