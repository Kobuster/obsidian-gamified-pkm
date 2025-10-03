const style = document.createElement('style');
style.textContent = `
  .modal-checkbox-container {
    margin-bottom: 10px;
    display: flex;
    align-items: center;
  }

  .modal-checkbox-container input[type="checkbox"] {
    margin-right: 5px;
  }
`;

document.head.append(style);




import {MarkdownView, Notice, Plugin, TFile, requireApiVersion} from 'obsidian';
import {GamificationPluginSettings, ISettings} from './settings';
import { streakboosterIncreaseDaily, streakboosterIncreaseWeekly, streakboosterDecrease } from './constants';
import format from 'date-fns/format';
import {
	debugLogs,
	PLUGIN_VERSION,
	FRONTMATTER_KEYS,
	pointsMaturity,
	pointsNoteMaturity,
	pointsForDailyChallenge,
	pointsForWeeklyChallenge,
	mil2sec, milliseconds, seconds, minutesTimer
} from './constants'
import {getLevelForPoints, statusPointsForLevel} from './levels'
// import type {Moment} from 'moment';
import { getRandomMessageWeeklyChallenge, getRandomMessageTwoNoteChallenge , getRandomMessagePoints } from './randomNotificationText'
import { ModalInformationbox } from 'ModalInformationbox';
import { GamifiedPkmProfileView, VIEW_TYPE_GAMIFICATION_PROFILE } from "./view";
import {
	checkGamifiedPkmVersion,
	isMinutesPassed,
	isOneDayBefore,
	isSameDay,
	isVersionNewerThanOther,
	rateDirectionForStatusPoints
} from './Utils'
import {ReleaseNotes} from "./ReleaseNotes";
import {renderCodeBlockProcessor} from "./avatar/renderCodeBlockProcessor";
// @ts-ignore
import AvatarView from "./avatar/AvatarView.svelte";
import {withCodeblockState} from "./avatar/stateProviders";
import { GamificationMediatorImpl } from './GamificationMediatorImpl';
import { MaturityCalculator } from './maturitycalculation'







let pointsToReceived = 0;

export default class gamification extends Plugin {
	private timerInterval: number;
	private timerId: number | null;
	private statusBarItem = this.addStatusBarItem();
	private statusbarGamification = this.statusBarItem.createEl("span", { text: "" });
	public settings: ISettings;
	private lastEditTimes: Record<string, number> = {};
	private editTimers: Record<string, ReturnType<typeof setTimeout>> = {};
	mediator: GamificationMediatorImpl;
	private maturityCalculator: MaturityCalculator;
	private isProfileViewOpen = false;


	async onload(): Promise<void> {
		console.log('obsidian-pkm-gamification loaded!');

		this.mediator = new GamificationMediatorImpl(this.settings, this);
		this.maturityCalculator = new MaturityCalculator(this.app, this.mediator);

		this.addSettingTab(new GamificationPluginSettings(this.app, this, this.mediator));

		await this.mediator.loadSettings();

		if(this.mediator.getSettingBoolean('showNewVersionNotification')) {
			await checkGamifiedPkmVersion(this.app);
		}


		const delayLoadTime = this.mediator.getSettingNumber('delayLoadTime') * 1000;

		setTimeout(() => {
			// Use onLayoutReady to ensure the workspace is ready
			this.app.workspace.onLayoutReady(() => {
				this.mediator.loadSettings();
				this.initializeAfterLayoutReady();
			});
		}, 1000 + delayLoadTime);


		// to set timer for reset daily and weekly goals
		this.timerInterval = minutesTimer * seconds * milliseconds; // minutes x seconds x milliseconds
		this.timerId = window.setInterval(this.resetDailyGoals.bind(this), this.timerInterval);

		this.registerEvent(
			this.app.workspace.on('editor-change', this.onEditorChanged.bind(this))
		);

		this.registerEvent(
			this.app.vault.on('rename', this.onFileRenamed.bind(this))
		);

		this.registerView(
			VIEW_TYPE_GAMIFICATION_PROFILE,
			(leaf) => new GamifiedPkmProfileView(leaf, this.mediator)
		);


		// This portion of code is adapted from the following source under the MIT License:
		// https://github.com/zsviczian/obsidian-excalidraw-plugin
		// Copyright (c) [2024], [zsviczian]
		// License: MIT
		let obsidianJustInstalled = false;

		if (this.mediator.getSettingBoolean('showReleaseNotes')) {
			if(debugLogs) console.log(`show release note`)
			if(debugLogs) console.log(`current entry ${this.mediator.getSettingString('previousRelease')}`)
			//I am repurposing imageElementNotice, if the value is true, this means the plugin was just newly installed to Obsidian.
			obsidianJustInstalled = this.mediator.getSettingString('previousRelease')  === "0.0.0";

			if (isVersionNewerThanOther(PLUGIN_VERSION, this.mediator.getSettingString('previousRelease'))) {
				if(debugLogs) console.log(`${PLUGIN_VERSION} newer than ${this.mediator.getSettingString('previousRelease')}`)
				new ReleaseNotes(
					this.app,
					this.mediator,
					obsidianJustInstalled ? "0.0.0" : PLUGIN_VERSION,
				).open();
			}
		}
		// import ends here

		// This portion of code is adapted from the following source under the MIT License:
		// https://github.com/froehlichA/obsidian-avatar
		// Copyright (c) [2024], [froehlichA]
		// License: MIT
		this.registerMarkdownCodeBlockProcessor("gamification-avatar", renderCodeBlockProcessor(
			AvatarView,
			{ app: this.app, plugin: this },
			withCodeblockState()
		));
		// import ends here

		if (this.mediator.getSettingBoolean('showProfileLeaf')) {
			this.app.workspace.onLayoutReady(async () => {
				await this.openProfileView();
			});
		}

		this.registerCommands();

	}


	private registerCommands(){


		if (this.mediator.getSettingBoolean('debug')){
			this.addRibbonIcon("accessibility", "Crafting", async () => {
				console.log('Debug Help Function accessibility is called')
				//this.mediator.acquireIngredients(1,400,500);
				//this.resetDailyGoals();
				//this.mediator.setSettingString('weeklyNoteCreationDate', window.moment().subtract(1, 'day').format('DD.MM.YYYY'))
				//this.mediator.setSettingString('weeklyNoteCreationDate', window.moment().subtract(1, 'day').format('DD.MM.YYYY'))
				//this.mediator.setSettingString('weeklyNoteCreationDate', window.moment().format('DD.MM.YYYY'))
				//this.mediator.setSettingString('weeklyNoteCreationDate', window.moment().format('DD.MM.YYYY'))
				//await this.saveSettings();

				//new ModalBooster(this.app, ` `, this).open();

				//this.updateAvatarPage(this.mediator.getSettingString('avatarPageName'))


				// Example CSV string
				//const csvString = "Brainiac Trailblazer,2023-09-07,20\nSavvy Scholar,2023-08-15,15\nScribe of the Ancients,2023-07-1,10";

				// Parse the CSV string
				//const badgeDict = parseBadgeCSV(csvString);
				//const badgeDict = parseBadgeCSV2Dict(this.mediator.getSettingString('receivedBadges'))
				//console.log(`badgeDict: ${badgeDict}`)

				// Access badge information
				//console.log(badgeDict["Brainiac Trailblazer"]);

				/*
				for (const badgeName in badgeDict) {
					if (badgeDict.hasOwnProperty(badgeName)) {
						const badgeInfo = badgeDict[badgeName];
						const badgeDetails = getBadgeDetails(badgeName)
						console.log(`Badge: ${badgeName}, Date: ${badgeInfo.date}, Level: ${badgeInfo.level}, Description: ${badgeDetails.name}`);
					}
				}

				 */

				//await this.checkForContinuouslyNoteCreation(180)

				//const obsidianJustInstalled = this.settings.previousRelease === "0.0.0"

				new ReleaseNotes(
					this.app,
					this.mediator,
					//obsidianJustInstalled ? null :
					PLUGIN_VERSION
				).open();

				//await this.giveStatusPoints(10000,'')
				//await this.actualizeProfileLeave();
				//console.log(`receivedBadges: ${this.mediator.getSettingString('receivedBadges')}`)
				//console.log(parseBadgeCSV2Dict(this.mediator.getSettingString('receivedBadges')))



				//await this.decreaseStreakbooster(50);
				//await this.increaseStreakbooster(0.8);

				//this.setBadgeSave(getBadgeDetails('Brainiac Trailblazer'),'23-09-07', 'level 20');
				//this.setBadgeSave(getBadgeDetails('Savvy Scholar'), '23-08-15', 'level 15');

				//this.mediator.updateProfileLeaf();
				//await this.actualizeProfileLeaf();
				/*
				this.mediator.setSettingNumber('statusPoints',29999)
				this.mediator.setSettingNumber('statusLevel',5)
				this.mediator.setSettingNumber('xpForNextLevel',30000)
				this.mediator.setSettingNumber('streakbooster',0)
				 */


			});

			this.addRibbonIcon("chevrons-right", "update overview leaf", () => {
				this.actualizeProfileLeaf().then(() => {if(debugLogs) console.log('Profile updated successfully')});
			});

			this.addRibbonIcon("target", "gamification side overview", () => {
				this.activateView().then(() => {if(debugLogs) console.log('Profile view activated')});
			});

		}

		/*this.addCommand({ id: 'overview', name: 'open gamification side overview', callback: async () => {
				this.activateView();
			},
		});*/
		this.addCommand({
			id: 'open-gamification-profile-view',
			name: 'Open Profile Leaf',
			callback: () => this.openProfileView(),
		});

		this.addCommand({
			id: 'close-gamification-profile-view',
			name: 'Close Profile Leaf',
			callback: () => this.closeProfileView(),
		});


		this.addRibbonIcon("sprout", "Calculate note maturity", async () => {
			//const file: TFile | null = this.app.workspace.getActiveFile();
			await this.calculateNotematurity();
		});


		if (this.mediator.getSettingBoolean('enableInitCommand')){
			// command Initialize gamification ratings
			this.addCommand({
				id: 'init-rate-gamification',
				name: 'Initialize gamification ratings',
				callback: async () => {
					await this.initializeGame(this.statusbarGamification);
				},
			});
		}


		if (this.mediator.getSettingBoolean('enableInitCommand')) {
			// command: reset game
			this.addCommand({
				id: 'reset-game',
				name: 'Reset game',
				callback: async () => {
					await this.resetGame();
				},

			});
		}


		// command: rate note maturity
		this.addCommand({
			id: 'rate-note-maturity',
			name: 'Rate note maturity',
			checkCallback: (checking: boolean) => {
				const view = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (view) {
					if (!checking) {
						this.calculateNotematurity().then(() => {if(debugLogs) console.log('Note Maturity calculated')});
					}
					return true;
				}
				return false;
			}
		});


		// command: change progressive summarization symbols
		this.addCommand({
			id: 'change-progressive-formatting',
			name: 'Toggle progressive summarization formatting',
			checkCallback: (checking: boolean) => {
				const view = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (view) {
					if (!checking) {
						this.replaceFormatStrings(this.mediator.getSettingString('progressiveSumLayer2'),
							this.mediator.getSettingString('progressiveSumLayer3')).then(() =>
						{if(debugLogs) console.log('Format Strings replaced for prog. sum.')});
					}
					return true;
				}
				return false;
			}
		});
	}

	async onEditorChanged() {
		const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!activeView) return;

		const activeFile = activeView.file;
		if (!activeFile) return;

		//this.mediator.getSettingString('folderInclude')
		const foldersToInclude = this.mediator.getSettingString('folderInclude');
		const folderNames = foldersToInclude.split(',').map(folder => folder.trim()).filter(f => f.length > 0);

		// If no include folders defined, process everything
		const isInIncludedFolder = folderNames.length === 0 || folderNames.some(folderName => activeFile.path.includes(folderName));

		if (!isInIncludedFolder) return;  // skip if not in an included folder

		const currentTime = Date.now();

		const fileLastModifiedTime = activeFile.stat.mtime || 0;

		// Check if the file was recently modified by comparing the last modification time
		if (currentTime - fileLastModifiedTime < 900) {
			return;
		}

		// Update last edit time for the file
		this.lastEditTimes[activeFile.path] = currentTime;

		// Clear previous timer if exists
		if (this.editTimers[activeFile.path]) {
			clearTimeout(this.editTimers[activeFile.path]);
		}

		this.editTimers[activeFile.path] = setTimeout(() => {
			// Check if no further edits happened within the delay
			if (this.lastEditTimes[activeFile.path] === currentTime) {
				// Trigger your action here
				this.triggerAction();
			}
		}, this.mediator.getSettingNumber('autoRateOnChangeDelayTime') * mil2sec);
	}


	onFileRenamed(newPath: string) {
		if (debugLogs) console.log(`${newPath}`);

		// Get include settings
		const foldersToInclude = this.mediator.getSettingString('folderInclude');
		const tagsToInclude = this.mediator.getSettingString('tagsInclude');

		const folderNames = foldersToInclude.split(',')
			.map(folder => folder.trim() + '/')
			.filter(f => f.length > 0);

		const tagNames = tagsToInclude.split(',')
			.map(tag => tag.trim())
			.filter(t => t.length > 0);

		// Folder condition
		const inIncludedFolder =
			folderNames.length === 0 || folderNames.some(folderName => newPath.includes(folderName));

		// Tag condition (need file cache for tags)
		const file = this.app.vault.getAbstractFileByPath(newPath);
		let hasIncludedTag = false;
		if (file instanceof TFile) {
			const cache = this.app.metadataCache.getFileCache(file);
			if (cache?.tags) {
				const fileTags = cache.tags.map(t => t.tag.replace(/^#/, "")); // strip leading #
				hasIncludedTag =
					tagNames.length === 0 || tagNames.some(tag => fileTags.includes(tag));
			}
		}

		// OR logic: if either folder or tags include, process
		if (!(inIncludedFolder || hasIncludedTag)) {
			if (debugLogs) console.log("Skipped: not in included folder or tags");
			return;
		}

		this.triggerAction();
	}

private triggerAction() {
		// This re-uses the logic from the "Rate note maturity" command,
		// ensuring that automatic updates behave exactly like manual ones.
		this.calculateNotematurity().then(() => {
			if(debugLogs) console.log('Automatic note maturity update triggered and completed.');
		});
	}

	private async migrateMaturityScale() {
		const files = this.app.vault.getMarkdownFiles();
		let migrationNeeded = false;

		for (const file of files) {
			const metadata = this.app.metadataCache.getFileCache(file);
			const frontmatter = metadata?.frontmatter;
			
			if (frontmatter && frontmatter['note maturity'] !== undefined) {
				const oldMaturity = frontmatter['note maturity'];
				if (oldMaturity <= 5) {  // This indicates it's using the old scale
					migrationNeeded = true;
					// Convert from 0-5 to 0-10 scale
					const newMaturity = Math.round(oldMaturity * 2);
					
					await this.app.fileManager.processFrontMatter(file, (fm) => {
						fm['note maturity'] = newMaturity;
					});
				}
			}
		}

		if (migrationNeeded) {
			new Notice('Note maturity scale has been updated to 0-10 scale. Your notes have been automatically migrated.');
		}
	}

	initializeAfterLayoutReady() {
		try {
			// Run migrations first
			this.migrateMaturityScale().then(() => {
				if(debugLogs) console.log('Maturity scale migration completed');
			});

			this.resetDailyGoals().then(() => {if(debugLogs) console.log('Daily Goals resetted')});
			this.updateStatusBar(this.statusbarGamification).then(() =>
				{if(debugLogs) console.log('Daily Goal status bar resettet')});
			this.mediator.updateProfileLeaf();
		} catch (error) {
			console.error('Error during post-layout initialization:', error);
		}
	}


	async actualizeProfileLeaf(){
		const showProfileLeaf = this.mediator.getSettingBoolean('showProfileLeaf');
		if (!showProfileLeaf) {
			return;
		}
		const newPoints = this.mediator.getSettingNumber('statusPoints')
		const level = getLevelForPoints(newPoints);
		await this.profileLeafUpdateLevel(this.mediator.getSettingNumber('statusLevel'),this.mediator.getSettingNumber('statusPoints'),this.mediator.getSettingNumber('xpForNextLevel'),level.points,level.pointsNext)
		await this.profileLeafUpdateBoosterFactor(this.mediator.getSettingNumber('streakbooster'))
		await this.profileLeafUpdateDailyNotes(Math.round(pointsForDailyChallenge * (this.mediator.getSettingNumber('badgeBoosterFactor') + this.mediator.getSettingNumber('streakbooster'))) + 'EP | ' + this.mediator.getSettingNumber('dailyNoteCreationTask') + '/2')
		await this.profileLeafUpdateWeeklyNotes(Math.round(pointsForWeeklyChallenge * (this.mediator.getSettingNumber('badgeBoosterFactor') + this.mediator.getSettingNumber('streakbooster'))) + 'EP | ' + this.mediator.getSettingNumber('weeklyNoteCreationTask') + '/7')
		await this.profileLeafUpdateWeeklyChart(this.mediator.getSettingNumber('weeklyNoteCreationTask'));
		await this.updateChartWeeklyColorReceived(this.mediator.getSettingString('colorBarReceived'));
		await this.updateChartWeeklyColorToGo(this.mediator.getSettingString('colorBarToGo'));
		await this.profileLeafUpdatematurityList()
	}


	async getLeafAndView() {
		const showProfileLeaf = this.mediator.getSettingBoolean('showProfileLeaf');
		if (!showProfileLeaf) {
			return { leaf: null, view: null };
		}

		const { workspace } = this.app;
		let leaf = null;
		const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_GAMIFICATION_PROFILE);

		if (leaves.length > 0) {
			leaf = leaves[0];
		} else {
			leaf = workspace.getRightLeaf(false);
			// @ts-ignore
			await leaf.setViewState({ type: VIEW_TYPE_GAMIFICATION_PROFILE, active: true });
		}

		// @ts-ignore
		return leaf.view;
	}


	async activateView() {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			await this.actualizeProfileLeaf();
		}

		// Optional: reveal the leaf if it's in a collapsed sidebar
		// workspace.revealLeaf(leaf);
	}


	async profileLeafUpdateLevel(newLevel:number, newPoints:number, nextLevel:number, min:number, max:number) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateLevel(newLevel)
			view.updatePoints(newPoints)
			view.updateChartMinMax(newPoints, nextLevel, min, max)
		}else {
			console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async updateChartWeeklyColorReceived(value: string) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateChartWeeklyColorReceived(value)
		}else {
			console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async updateChartWeeklyColorToGo(value: string) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateChartWeeklyColorToGo(value)
		}else {
			console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async profileLeafUpdatePicture() {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateProfilePicture()
		}else {
			console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async profileLeafUpdatePoints(newPoints:number, nextLevel: number) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updatePoints(newPoints)
			view.updateChart(newPoints,nextLevel-newPoints)
		}else {
			if(debugLogs) console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async profileLeafUpdateBoosterFactor(newFactor:number) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateBoosterFactor(newFactor)
		}else {
			if(debugLogs) console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async profileLeafUpdateDailyNotes(dailyString:string) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateDailyNotes(dailyString)
		}else {
			if(debugLogs) console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async profileLeafUpdateWeeklyNotes(weeklyString:string) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateWeeklyNotes(weeklyString)
		}else {
			if(debugLogs) console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async profileLeafUpdateWeeklyChart(days:number) {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateChartWeekly(days)
		}else {
			if(debugLogs) console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	async profileLeafUpdatematurityList() {
		const view = await this.getLeafAndView();

		if (view instanceof GamifiedPkmProfileView) {
			view.updateMaturityCounts();
		} else {
			if (debugLogs) console.log('gamified-pkm-profile is not loaded yet.');
		}
	}


	private async resetGame() {
        await this.removeKeysFromFrontmatter();
        this.mediator.setSettingNumber('statusLevel', 1);
        this.mediator.setSettingNumber('statusPoints', 0);
        this.mediator.setSettingNumber('xpForNextLevel', 1000);
        this.mediator.setSettingBoolean('badgeBoosterState', false);
        this.mediator.setSettingNumber('badgeBoosterFactor', 1);
        await this.giveStatusPoints(0);
        await this.updateStatusBar(this.statusbarGamification);
        this.mediator.updateProfileLeaf();
		new ModalInformationbox(this.app, `Game is now reseted. Please delete the Profile Page: "${this.mediator.getSettingString('avatarPageName')}.md" manually.`).open();
    }


private async initializeGame(statusbarGamification: HTMLSpanElement) {
		this.mediator.setSettingString('gamificationStartDate', format(new Date(), 'yyyy-MM-dd'));
		await this.saveSettings();

		const filesToProcess: TFile[] | null = await this.maturityCalculator.getFileMap(
			this.mediator.getSettingString('tagsInclude'),
			this.mediator.getSettingString('folderInclude')
		);

		if (filesToProcess && filesToProcess.length > 0) {
			new Notice(`Initializing PKM stats for ${filesToProcess.length} notes...`, 4000);

			for (const file of filesToProcess) {
				// The core of the loop is now just one clean call.
				await this.calculateAndWriteNoteMaturity(file);
			}

			new Notice(`Initialization complete! All notes have been updated.`, 5000);
			await this.updateStatusBar(this.statusbarGamification);
			await this.actualizeProfileLeaf();

		} else {
			new Notice('No files found to initialize.');
			console.log("Gamification: No files matched the include criteria for initialization.");
		}
	}

	onunload(): void {
		console.log('obsidian-pkm-gamification unloaded!');

		// Clear the timer when the plugin is unloaded
		if (this.timerId !== null) {
			clearInterval(this.timerId);
			this.timerId = null;
		}

		for (const timerId in this.editTimers) {
			clearTimeout(this.editTimers[timerId]);
		}

		this.app.workspace.detachLeavesOfType(VIEW_TYPE_GAMIFICATION_PROFILE);
		this.isProfileViewOpen = false; // Reset the flag when the plugin is unloaded
	}

	private async calculateAndWriteNoteMaturity(file: TFile): Promise<void> {
    if (!file) {
        console.error("calculateAndWriteNoteMaturity was called with no file.");
        return;
    }

    try {
        const content = await this.app.vault.cachedRead(file);
        const fileCache = this.app.metadataCache.getFileCache(file);

        // --- 1. Gather Raw Data ---
        const charCount = this.maturityCalculator.countCharactersInActiveFile(content, file.basename);
        const outlinks = fileCache?.links?.length || 0;
        // Count inlinks using resolvedLinks - counts how many other files link to this file
        const inlinks = Object.values(this.app.metadataCache.resolvedLinks)
            .reduce((count, links) => count + (links[file.path] || 0), 0);

        // --- 2. Calculate Individual Scores (0-10) ---
        const noteLengthScore = this.maturityCalculator.rateNoteLength(charCount);
        const inlinkScore = this.maturityCalculator.rateInlinks(inlinks);
        const outlinkScore = this.maturityCalculator.rateOutlinks(outlinks);
        const tagScore = this.maturityCalculator.rateTagScore(content);
        const progSumScore = this.maturityCalculator.rateProgressiveSummarizationFromContent(content);

        // --- 3. Calculate Final Aggregated Score ---
        const finalMaturityScore = this.maturityCalculator.rateLevelOfMaturity(
            noteLengthScore, // Pass the already calculated scores
            content,
            inlinkScore,
            outlinkScore,
            progSumScore
        );

        // --- 4. Write to Frontmatter ---
        await this.app.fileManager.processFrontMatter(file, (frontmatter) => {
            frontmatter['note length'] = noteLengthScore;
            frontmatter['inlink score'] = inlinkScore;
            frontmatter['outlink score'] = outlinkScore;
            frontmatter['tag score'] = tagScore;
            frontmatter['progressive summarization'] = progSumScore;
            frontmatter['note maturity'] = finalMaturityScore;
        });

    } catch (e) {
        console.error("Gamification Plugin: Failed to process note maturity for", file.basename, e);
        new Notice(`Failed to update statistics for ${file.basename}`);
    }
}

	
	// --- Process frontmatter for a single file ---
	private async processFrontmatterForFile(file: TFile, content: string): Promise<void> {
		await this.calculateAndWriteNoteMaturity(file);
	}

	async openProfileView() {
		if (this.isProfileViewOpen) {
			return;
		}

		const existingLeaf = this.app.workspace.getLeavesOfType(VIEW_TYPE_GAMIFICATION_PROFILE)[0];

		if (existingLeaf) {
			await this.app.workspace.revealLeaf(existingLeaf);
			if (requireApiVersion("1.7.2")) {
				await existingLeaf.loadIfDeferred();
			}
			if (existingLeaf.view instanceof GamifiedPkmProfileView) {
				this.isProfileViewOpen = true;
				this.mediator.setSettingBoolean('showProfileLeaf', true);
				return;
			}
		}

		const leaf = this.app.workspace.getRightLeaf(false);

		if (!leaf) {
			console.error("Failed to get a right leaf. Cannot open the profile view.");
			return;
		}

		await leaf.setViewState({ type: VIEW_TYPE_GAMIFICATION_PROFILE });

		if (requireApiVersion("1.7.2")) {
			await leaf.loadIfDeferred();
		}

		await this.app.workspace.revealLeaf(leaf);

		if (leaf.view instanceof GamifiedPkmProfileView) {
			this.isProfileViewOpen = true;
			this.mediator.setSettingBoolean('showProfileLeaf', true);
		}
	}


	closeProfileView(): void {
		this.app.workspace.detachLeavesOfType(VIEW_TYPE_GAMIFICATION_PROFILE);
		this.isProfileViewOpen = false; // Set the flag to indicate the view is closed

		// Set the setting to reflect that the profile leaf is closed
		this.mediator.setSettingBoolean('showProfileLeaf', false);
	}

	async calculateNotematurity(): Promise<void> {
		const file: TFile | null = this.app.workspace.getActiveFile();
		if (!file) {
			new Notice('No active file to rate.');
			console.error('calculateNotematurity: No active file found.');
			return;
		}

		// Call our new, centralized function
		await this.calculateAndWriteNoteMaturity(file);

		// Update UI elements
		new Notice('Note maturity updated!');
		await this.updateStatusBar(this.statusbarGamification);
		await this.actualizeProfileLeaf();

		// The old logic for daily/weekly challenges was here but seems disconnected.
		// We will handle that separately if needed. For now, this is cleaner.
		}

async resetDailyGoals() {
    let reset = false;
    await this.mediator.loadSettings();

    // Daily reset check
    if (!isSameDay(window.moment(this.mediator.getSettingString('dailyNoteCreationDate'), 'DD.MM.YYYY'))) {
        this.mediator.setSettingNumber('dailyNoteCreationTask', 0);
        this.mediator.setSettingString('dailyNoteCreationDate', window.moment().format('DD.MM.YYYY'));
        await this.decreaseStreakbooster(); // Part of the core streak system
        reset = true;
    }

    // Weekly reset check
    if (!isOneDayBefore(window.moment(this.mediator.getSettingString('weeklyNoteCreationDate'), 'DD.MM.YYYY'))
        && !isSameDay(window.moment(this.mediator.getSettingString('weeklyNoteCreationDate'), 'DD.MM.YYYY'))) {
        this.mediator.setSettingNumber('weeklyNoteCreationTask', 0);
        this.mediator.setSettingString('weeklyNoteCreationDate', window.moment().format('DD.MM.YYYY'));
        reset = true;
    }

    if (reset) {
        await this.saveSettings();
        await this.updateStatusBar(this.statusbarGamification);
    }
}

	async increaseDailyCreatedNoteCount(){
		let newDailyNoteCreationTask = this.mediator.getSettingNumber('dailyNoteCreationTask');
        if (newDailyNoteCreationTask < 2){
			newDailyNoteCreationTask ++;
			this.mediator.setSettingNumber('dailyNoteCreationTask', newDailyNoteCreationTask);
			await this.saveSettings();

			if(newDailyNoteCreationTask == 1){
				await this.actualizeProfileLeaf();
				if(debugLogs) console.debug(`${newDailyNoteCreationTask}/2 Notes created today.`)
			} else if (newDailyNoteCreationTask == 2) {
				await this.increaseStreakbooster(streakboosterIncreaseDaily)
				await this.saveSettings();
				await this.updateStatusBar(this.statusbarGamification)
				await this.giveStatusPoints(pointsForDailyChallenge)
				if(debugLogs) console.debug(`daily Challenge reached! ${newDailyNoteCreationTask}/2 created.`)
			} else {
				// nothing else to do here
				if(debugLogs) console.debug(`${newDailyNoteCreationTask}/2 Notes created today.`)
			}
		}
	}

	async increaseWeeklyCreatedNoteCount(){
		if(isOneDayBefore(window.moment(this.mediator.getSettingString('weeklyNoteCreationDate'), 'DD.MM.YYYY'))){
			await this.checkForWeeklyNoteChallengeBelow7();
		} else if (isSameDay(window.moment(this.mediator.getSettingString('weeklyNoteCreationDate'), 'DD.MM.YYYY'))){
			// do nothing
			if(debugLogs) console.debug(`daily note creation was rated already today.`)
		} else {
			this.mediator.setSettingString('weeklyNoteCreationDate', window.moment().format('DD.MM.YYYY'))
			this.mediator.setSettingNumber('weeklyNoteCreationTask', 1);
			this.mediator.setSettingNumber('weeklyNoteCreationTaskContinuously', 1);
			await this.saveSettings();
		}
	}


	private async checkForWeeklyNoteChallengeBelow7() {
		let currentWeeklyCreatedNotes = this.mediator.getSettingNumber('weeklyNoteCreationTask');
		let weeklyNoteCreationTaskContinuously = this.mediator.getSettingNumber('weeklyNoteCreationTaskContinuously');
		if (currentWeeklyCreatedNotes < 7) {
			currentWeeklyCreatedNotes++;
			weeklyNoteCreationTaskContinuously++;
			this.mediator.setSettingString('weeklyNoteCreationDate', window.moment().format('DD.MM.YYYY'))
			this.mediator.setSettingNumber('weeklyNoteCreationTask', currentWeeklyCreatedNotes);
			this.mediator.setSettingNumber('weeklyNoteCreationTaskContinuously', weeklyNoteCreationTaskContinuously);
			await this.saveSettings();
			await this.checkForWeeklyNoteChallengeEvaluation(currentWeeklyCreatedNotes);
		}
	}




	private async checkForWeeklyNoteChallengeEvaluation(newWeeklyNoteCreationTask: number) {
		if (newWeeklyNoteCreationTask <= 6) {
			await this.actualizeProfileLeaf();
		} else if (newWeeklyNoteCreationTask == 7) {
			await this.increaseStreakbooster(streakboosterIncreaseWeekly);
			await this.saveSettings();
			await this.updateStatusBar(this.statusbarGamification)
			await this.giveStatusPoints(pointsForWeeklyChallenge)
			new Notice(`Weekly challenge completed! Created 7 notes this week.`, 
				this.mediator.getSettingNumber('timeShowNotice') * mil2sec)
		}
	}


	async updateStatusBar(statusbar: HTMLSpanElement){
		const currentLevel = getLevelForPoints(this.mediator.getSettingNumber('statusPoints'))
		const progressbarPercent = (this.mediator.getSettingNumber('statusPoints') - currentLevel.points)/(currentLevel.pointsNext - currentLevel.points)*100;
		const charNumProgressbar = 10;
		const barLength = Math.round(progressbarPercent / charNumProgressbar)
		const boosterFactor = this.mediator.getSettingNumber('streakbooster')
		statusbar.setText(`🎲|lvl: ${this.mediator.getSettingNumber('statusLevel')} | ${this.createProgressbar(charNumProgressbar, barLength)}|🚀${boosterFactor}${this.rateBoosterDirection()}`)
	}


	private rateBoosterDirection(){
		let direction = '↕️'
		if(this.mediator.getSettingNumber('dailyNoteCreationTask')==1){
			direction = '➡️';
		} else if(this.mediator.getSettingBoolean('streakboosterDate')){
			direction = '⬆️';
		} else if(!this.mediator.getSettingBoolean('streakboosterDate')){
			direction = '⬇️';
		}
		return direction
	}


	private createProgressbar(charNumProgressbar: number, barLength: number) {
		let progressbar = ''
		for (let i = 1; i <= charNumProgressbar; i++) {
			if (i <= barLength) {
				progressbar += '='
			} else {
				progressbar += '-'
			}
		}
		return progressbar;
	}


	async saveSettings() {
		await this.saveData(this.settings);
	}

// @ts-ignore
async giveStatusPoints(pointsToAdd: number): Promise<boolean> {
    const streakbooster = this.mediator.getSettingNumber('streakbooster');

    // Calculate points with streak multiplier
    const pointsToReceived = Math.round(pointsToAdd * (1 + streakbooster));
    const pointsTotal = pointsToReceived + this.mediator.getSettingNumber('statusPoints');
    this.mediator.setSettingNumber('statusPoints', pointsTotal);

    // Level up check
    const level = getLevelForPoints(pointsTotal);
    if (this.mediator.getSettingNumber('statusLevel') < level.level) {
        this.mediator.setSettingNumber('statusLevel', level.level);
        new Notice(`With ${pointsTotal} points, you've reached level ${level.level}!`,
            this.mediator.getSettingNumber('timeShowNotice') * 1000 * 1.2);
    }

    return false; // Return value is no longer used for badge checks
}

	async increaseStreakbooster(increaseValue: number) {
		const oldBoosterFactor = this.mediator.getSettingNumber('streakbooster');
		let newBoosterFactor = parseFloat((oldBoosterFactor + increaseValue).toFixed(1));

		if (newBoosterFactor > 80) {
			newBoosterFactor = 80;
		}

		// Send message if newBoosterFactor crosses a multiple of 5
		const oldIntegerPart = Math.floor(oldBoosterFactor);
		const newIntegerPart = Math.floor(newBoosterFactor);


		if (debugLogs) console.debug(`newBoosterFakfor: ${newBoosterFactor}`);

		this.mediator.setSettingNumber('streakbooster', newBoosterFactor);
		this.mediator.setSettingBoolean('streakboosterDate', true);
	}


	async decreaseStreakbooster(){
		//let newBoosterFakfor = parseFloat((this.mediator.getSettingNumber('streakbooster') - decreaseValue * streakboosterDecrease).toFixed(1))
		const currentValue = this.mediator.getSettingNumber('streakbooster');
		let newBoosterFakfor;
		if (streakboosterDecrease >= currentValue % 5) {
			// If streakboosterDecrease is greater than or equal to the difference to the next multiple of 5
			newBoosterFakfor = Math.floor(currentValue / 5) * 5; // Round down to the nearest multiple of 5
		} else {
			// If streakboosterDecrease is smaller than the difference to the next multiple of 5
			newBoosterFakfor = currentValue - (currentValue % 5 - streakboosterDecrease); // Subtract the difference
		}

		this.mediator.setSettingNumber('streakbooster', newBoosterFakfor)
		if (newBoosterFakfor < 0){
			newBoosterFakfor = 0
		}
		this.mediator.setSettingNumber('streakbooster', newBoosterFakfor)
		this.mediator.setSettingBoolean('streakboosterDate', false);
	}


	// --- Remove old keys safely ---
	async removeKeysFromFrontmatter() {
		const fileCountMap = await this.maturityCalculator.getFileCountMap(
			this.mediator.getSettingString('tagsInclude'),
			this.mediator.getSettingString('folderInclude')
		);

		if (!fileCountMap) return;

		for (const fileName of fileCountMap.keys()) {
			const file = this.app.vault.getFiles().find(f => f.basename === fileName);
			if (!file) {
				console.warn(`File ${fileName} not found.`);
				continue;
			}

			try {
				await this.app.fileManager.processFrontMatter(file, (frontmatter) => {
					const keysToDelete = [
						// --- New & Current Metric Keys to be deleted before rewrite ---
                        'note length',
                        'note maturity',
                        'tag score',
                        'inlink score',
                        'outlink score',
                        'progressive summarization',

                        // --- Old/Deprecated Keys to be permanently purged ---
						'title-class', 
						'note-length-class', 
						'inlink-class',
						'outlink-class', 
						'progressive-summarization-maturity', 
						'note-maturity', // Old maturity key
                        'title-length' // Old metric key
					];
                    
                    for (const key of keysToDelete) {
                        // Using 'in' check for safety, though 'delete' handles undefined
						if (key in frontmatter) {
                            delete frontmatter[key];
                        }
					}
                    
                    // Logic to write the new frontmatter follows here...
				});
			} catch (e) {
				if (e?.name === 'YAMLParseError') {
					const errorMessage = `Malformed frontmatter in file: ${file.path} ${e.message}`;
					new Notice(errorMessage, this.mediator.getSettingNumber('timeShowNotice') * mil2sec);
					console.error(errorMessage);
				} else {
					console.error('Error processing file:', file.path, e);
					new Notice(`Error processing file: ${file.path}`, this.mediator.getSettingNumber('timeShowNotice') * mil2sec);
				}
			}
		}
	}

	private async replaceFormatStrings(layer2: string, layer3: string) {
		const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);

		if (!activeView) {
			console.error("No active Markdown view found.");
			return;
		}

		const editor = activeView.editor;
		const selectedText = editor.getSelection();

		if (!selectedText) {
			console.error("No text selected (for progressive summarization switch Layer 2 & 3).");
			return;
		}

		let replacedText = selectedText.replaceAll(layer2, "§§§§");
		replacedText = replacedText.replaceAll(layer3, "€€€€")
		replacedText = replacedText.replaceAll("€€€€", layer2)
		replacedText = replacedText.replaceAll("§§§§", layer3)

		editor.replaceSelection(replacedText);
}
}