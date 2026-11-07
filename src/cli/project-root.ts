import { existsSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";

/** Locate the nearest checkout from the launch directory without scanning its contents. */
export function findProjectRoot(cwd: string): string | undefined {
	let directory = realpathSync(cwd);
	while (true) {
		if (existsSync(join(directory, ".git"))) return directory;
		const parent = dirname(directory);
		if (parent === directory) return undefined;
		directory = parent;
	}
}
