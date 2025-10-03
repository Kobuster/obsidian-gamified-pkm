import { TFile, App } from 'obsidian';
import { debugLogs } from "./constants";
import { DataviewApi, getAPI } from "obsidian-dataview";
import { GamificationMediator } from './GamificationMediator';

export class MaturityCalculator {
	private app: App;
	private mediator: GamificationMediator;
	dataview: DataviewApi | null;

	constructor(app: App, mediator: GamificationMediator) {
		this.app = app;
		this.mediator = mediator;
		this.dataview = getAPI(app);
	}

	/** Count annotations in note for progressive summarization */
	public countAnnotations(content: string): { [key: string]: number } {
		const selected: { [key: string]: boolean } = {
			cursive: this.mediator.getSettingBoolean("useCursive"),
			bold: this.mediator.getSettingBoolean("useBold"),
			highlight: this.mediator.getSettingBoolean("useHighlight"),
			comment: this.mediator.getSettingBoolean("useComment"),
			callout: this.mediator.getSettingBoolean("useCallout"),
};

		// Remove frontmatter
		content = content.replace(/^---[\s\S]*?---/gm, "");

		const counts: { [key: string]: number } = { cursive: 0, bold: 0, highlight: 0, comment: 0, callout: 0 };
		const usedIndices: Set<number> = new Set();

		const patterns: { [key: string]: RegExp } = {
			cursive: /(_[^_\n]+_|[*][^*\n]+[*])/g,
			bold: /(__[^_\n]+__|\*\*[^*\n]+\*\*)/g,
			highlight: /(==[^=\n]+==)/g,
			comment: /(%%[^%\n]+%%)/g,
			callout: />\[![^\]]+\][^\n]*/g
		};

		for (const type of Object.keys(selected)) {
			if (!selected[type]) continue;

			let match;
			while ((match = patterns[type].exec(content)) !== null) {
				const start = match.index;
				const end = start + match[0].length;

				// skip overlaps
				let overlap = false;
				for (let i = start; i < end; i++) if (usedIndices.has(i)) { overlap = true; break; }
				if (overlap) continue;

				for (let i = start; i < end; i++) usedIndices.add(i);

				counts[type] = Math.min(counts[type] + 1, 10);
			}
		}

		return counts;
	}
/** Calculate 0–10 progressive summarization score */
public rateProgressiveSummarizationFromContent(content: string): number {
	const counts = this.countAnnotations(content);
	const enabledTypes = Object.keys(counts).filter(t => this.mediator.getSettingBoolean('use' + t.charAt(0).toUpperCase() + t.slice(1)));
	if (enabledTypes.length === 0) return 0;

	const total = enabledTypes.reduce((sum, t) => sum + counts[t], 0);
	// Scale: 0–10 based on total annotations
	const maxAnnotations = 20; // adjust if you expect more
	return Math.min(Math.round((total / maxAnnotations) * 10), 10);
}

/** Count tags in content, 0–10 scale */
public rateTagScore(content: string): number {
	const tagMatches = content.match(/(?:^|\s)#\S+/g);
	const count = tagMatches ? tagMatches.length : 0;
	// Scale: 0–10
	const maxTags = 20; 
	return Math.min(Math.round((count / maxTags) * 10), 10);
}

/** Count characters excluding markdown formatting, headings, frontmatter, links, tags */
public countCharactersInActiveFile(content: string, filename: string): number {
	const strippedContent = content.replace(/[*_~`]/g, "");
	const headingRegex = /^(#+)\s(.*)$/gm;
	const contentWithoutHeadings = strippedContent.replace(headingRegex, (match, p1, p2) => (p2 === filename ? "" : match));
	const metadataRegex = /^---[\s\S]*?---/gm;
	const contentWithoutMetadata = contentWithoutHeadings.replace(metadataRegex, "");
	const tagRegex = /#[^\s]+/g;
	const contentWithoutTags = contentWithoutMetadata.replace(tagRegex, "");
	const linkRegex = /\[.*?\]\(.*?\)|\[\[.*?\]\]/g;
	const contentWithoutLinks = contentWithoutTags.replace(linkRegex, "");
	return contentWithoutLinks.split('\n').filter(line => line.trim() !== '' && line.trim() !== '---').join('\n').length;
}

/** Rate note length 0–10 (smooth scale) */
public rateNoteLength(contentLength: number): number {
	if (contentLength < 100) return 0;
	if (contentLength <= 1500) return Math.min(10, Math.round((contentLength / 1500) * 5)); // short → 0–5
	if (contentLength <= 5000) return Math.min(10, Math.round(5 + ((contentLength - 1500) / 3500) * 5)); // 1500–5000 → 5–10
	return 10; // very long
}

/** Rate number of inlinks 0–10 */
public rateInlinks(numInlinks: number): number {
	const maxInlinks = 20;
	return Math.min(Math.round((numInlinks / maxInlinks) * 10), 10);
}

/** Rate number of outlinks 0–10 */
public rateOutlinks(numOutlinks: number): number {
	const maxOutlinks = 20;
	return Math.min(Math.round((numOutlinks / maxOutlinks) * 10), 10);
}

/** Rate overall note maturity 0–10 */
public rateLevelOfMaturity(
	noteLength: number,
	content: string,
	inlinks: number,
	outlinks: number,
	progressiveSumMaturity: number
): number {
	// Weight everything equally for simplicity
	const noteLengthScore = this.rateNoteLength(noteLength);
	const tagScore = this.rateTagScore(content);
	const inlinkScore = this.rateInlinks(inlinks);
	const outlinkScore = this.rateOutlinks(outlinks);
	const progressiveScore = Math.min(10, Math.round(progressiveSumMaturity)); // already scaled 0–10

	const total = noteLengthScore + tagScore + inlinkScore + outlinkScore + progressiveScore;
	const average = total / 5;
	return Math.min(10, Math.round(average));
}


	public async getFileMap(
    includeTags: string,
    includeFolders: string
): Promise<TFile[] | null> {
    try {
        const { vault, metadataCache } = this.app;

        const tagList = includeTags
            ? includeTags.split(',').map(t => t.trim()).filter(t => t.length > 0)
            : [];
        const folderList = includeFolders
            ? includeFolders.split(',').map(f => f.trim()).filter(f => f.length > 0)
            : [];

        const fileArray: TFile[] = [];
        const files = vault.getMarkdownFiles();

        for (const file of files) {
            // Skip hidden folders
            if (file.path.split('/').some((p: string) => p.startsWith('.'))) continue;

            // Folder include logic
            const inFolder =
                folderList.length === 0 || folderList.some(f => {
                    const isRecursive = f.endsWith('*');
                    const folderPath = isRecursive ? f.slice(0, -1) : f; // remove star
                    if (isRecursive) {
                        return file.path.startsWith(folderPath);
                    } else {
                        const fileFolder = file.path.substring(0, file.path.lastIndexOf('/') + 1);
                        return fileFolder === folderPath;
                    }
                });

            // Tag include logic
            const cache = metadataCache.getFileCache(file);
            const fileTags = cache?.tags?.map((t: { tag: string }) => t.tag.replace(/^#/, "")) || [];
            const hasTag = tagList.length === 0 || tagList.some(t => fileTags.includes(t));

            // OR logic
            if (inFolder || hasTag) {
                fileArray.push(file);
            }
        }

        return fileArray;
    } catch (e) {
        console.error(e);
        return null;
    }
};

public async getFileCountMap(
	includeTags: string,
	includeFolders: string
): Promise<Map<string, number> | null> {
	try {
		const { vault, metadataCache } = this.app;

		const tagList = includeTags
			? includeTags.split(',').map(t => t.trim()).filter(t => t.length > 0)
			: [];
		const folderList = includeFolders
			? includeFolders.split(',').map(f => f.trim()).filter(f => f.length > 0)
			: [];

		const fileCountMap = new Map<string, number>();
		const files = vault.getMarkdownFiles();

		for (const file of files) {
			// Skip hidden folders
			if (file.path.split('/').some(p => p.startsWith('.'))) continue;

			// Folder include logic
			const inFolder =
				folderList.length === 0 || folderList.some(f => {
					const isRecursive = f.endsWith('*');
					const folderPath = isRecursive ? f.slice(0, -1) : f; // remove star
					if (isRecursive) {
						return file.path.startsWith(folderPath);
					} else {
						const fileFolder = file.path.substring(0, file.path.lastIndexOf('/') + 1);
						return fileFolder === folderPath;
					}
				});

			// Tag include logic
			const cache = metadataCache.getFileCache(file);
			const fileTags = cache?.tags?.map(t => t.tag.replace(/^#/, "")) || [];
			const hasTag = tagList.length === 0 || tagList.some(t => fileTags.includes(t));

			// OR logic
			if (inFolder || hasTag) {
				fileCountMap.set(file.basename, (fileCountMap.get(file.basename) || 0) + 1);
			}
		}

		return fileCountMap;
	} catch (e) {
		console.error(e);
		return null;
	}
};

}
