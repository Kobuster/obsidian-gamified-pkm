import { App, PluginSettingTab, Setting } from 'obsidian';
import { debugLogs } from './constants';
import { GamificationMediator } from './GamificationMediator';
import gamification from './main'


// --- 1. DEFAULT SETTINGS (CLEANED) ---
// Kept: All core XP/Streak, file tracking, UI colors, and core plugin settings.
// Removed: All badge, booster, and ingredient keys (e.g., receivedBadges, nexusNode, temporalTweaker, boosterFactor...).
// Added: Keys for new Progressive Summarization toggles (useCursive, useBold, etc.).
export const defaultSettings: Partial<ISettings> = {
  enableInitCommand: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  bindEnter: "U2FsdGVkX18RzGkyLEaTSnYuglT9lfhjvsi1mmI8BLo=",
  bindTab: "U2FsdGVkX18hvqMohlkOlQWRrDXthNh0Y6iIU31+fgM=",
  avatarPageName: "U2FsdGVkX19tx7HOhFe//jFZyT7M8iP/57yVK108QS6jyjHSUe6mc5Wqzpt2vdiQ",
  tagsInclude: "U2FsdGVkX1/1DDLTq+emYSwMYdTdLfZtFMEy+v+2lTM=",
  folderInclude: "U2FsdGVkX18h451OSiDtzWciseuXbr1aiod52D/Zthw=",
  numAllFiles: "U2FsdGVkX19++peid8UuEoUaRBuVZ57oNlmyBRDXgyQ=",
  numAllFilesCount: "U2FsdGVkX197NvA1/++DqTNGdBenzqKkxolb82XlHUE=",
  chartReduzierungMonate: "U2FsdGVkX1+iuJzyKJMnwYqJkkDD/qMMOhfF6gIT0r4=",
  statusPoints: "U2FsdGVkX19q1aAW1mbu07SLecx4hhLoGuU2xsOYLQo=",
  statusLevel: "U2FsdGVkX1+mrW9/+xmKESLksN/U8suua6whHcompmc=",
  xpForNextLevel: "U2FsdGVkX198I4j+ZJHYvW39SLG8f9rtQELYITZ+jw0=",
  gamificationStartDate: "U2FsdGVkX1/iQSlDZzeISa2rUzwbueZhL88bjrwwgA=",
  debug: "U2FsdGVkX1+ThRKdv5UnXteNWll21exiEj5bVw+Zq0g=",
  dailyNoteCreationTask: "U2FsdGVkX1/hAj1ZZ9VK0nFlJh+m/r8B3Lrg2tQoPi4=",
  dailyNoteCreationDate: "U2FsdGVkX195v33EhTQvoQtR2/xfbC2Iag2Ly1UFSj8=",
  weeklyNoteCreationTask: "U2FsdGVkX1/MYfi0r0Btn2J7PmdQcWodJawC/uZAUSQ=",
  weeklyNoteCreationDate: "U2FsdGVkX18OX530OPOaURg/bv8xrM17hE0Y6641e30=",
  weeklyNoteCreationTaskContinuously: "U2FsdGVkX1/MYfi0r0Btn2J7PmdQcWodJawC/uZAUSQ=",
  streakbooster: "U2FsdGVkX1/lU8z1269GCh/eAbXcmvMeI8MyfL7nzEI=",
  streakboosterDate: "U2FsdGVkX1+DBUBmrzXuSiZlRp1jO9/UJv8sTTfeSNI=",
  countermaturityCalc: "U2FsdGVkX19TLndonGY4Y8vHuZFfLJ5gZ2t/CLprh0o=",
  countermaturityCalcInitial: "U2FsdGVkX1+2Qii8qhFSqrNqmKR1Wh6saEjYbwPdi8Q=",
  delayLoadTime: "U2FsdGVkX19TLndonGY4Y8vHuZFfLJ5gZ2t/CLprh0o=",
  timeShowNotice: "U2FsdGVkX190u8cOsylOs1cQ8MeZFq+i+Wv4ox6qq0k=",
  showNewVersionNotification: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  autoRateOnChange: "U2FsdGVkX1/KT5I5txOiZ+r6Aa1F5RuE5b4eqpaZAqQ=",
  autoRateOnChangeDelayTime: "U2FsdGVkX1/RiGtHePLD9og+g+w+DL31vVK02vCSkQQ=",
  previousRelease: "U2FsdGVkX1+z55uCXdMxdGtgg5oBmTGQPDroIP0PDIk=",
  showReleaseNotes: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  avatarPicture: "U2FsdGVkX18zJk4m8pNboYxTAVmT5KytaqxAsTw/50I=",
  colorBarReceived: "U2FsdGVkX19GLvJtvLLriVKTDDLMVt+P7ysHKoOcIb0=",
  colorBarToGo: "U2FsdGVkX1/8uFFZ/kZeDb2YWMKM8h8rzssbPWBGZ7c=",
  showProfileLeaf: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  // New Progressive Summarization Toggles (Default: true)
  useCursive: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  useBold: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  useHighlight: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  useComment: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
  useCallout: "U2FsdGVkX1+7lWe/h95uqzgl27JBGW2iki7sBwk44YQ=",
};

export interface DynamicSettings {
  [key: string]: number | string | boolean;
}

// --- 2. ISETTINGS INTERFACE (CLEANED) ---
// Reflects the defaultSettings cleanup.
export interface ISettings extends DynamicSettings{
  enableInitCommand: string;
  bindEnter: string;
  bindTab: string;
  avatarPageName: string;
  tagsInclude: string;
  folderInclude: string;
  numAllFiles: string;
  numAllFilesCount: string;
  chartReduzierungMonate: string;
  statusPoints: string;
  statusLevel: string;
  xpForNextLevel: string;
  gamificationStartDate: string;
  debug: string;
  dailyNoteCreationTask: string;
  dailyNoteCreationDate: string;
  weeklyNoteCreationTask: string;
  weeklyNoteCreationTaskContinuously: string;
  weeklyNoteCreationDate: string;
  streakbooster: string;
  streakboosterDate: string;
  countermaturityCalc: string;
  countermaturityCalcInitial: string;
  delayLoadTime: string;
  timeShowNotice: string;
  showNewVersionNotification: string
  autoRateOnChange: string
  autoRateOnChangeDelayTime: string
  previousRelease: string
  showReleaseNotes: string
  avatarPicture: string
  colorBarReceived: string
  colorBarToGo: string
  showProfileLeaf: string
  // New Progressive Summarization Toggles
  useCursive: string;
  useBold: string;
  useHighlight: string;
  useComment: string;
  useCallout: string;
}


// --- 3. PLUGIN SETTINGS CLASS (CLEANED) ---
export class GamificationPluginSettings extends PluginSettingTab {
	private readonly plugin: gamification;
	private readonly mediator: GamificationMediator;
	public settings: ISettings;
    
    // Properties are simplified to only include existing and new keys
	public enableInitCommand: string;
	public bindEnter: string;
	public bindTab: string;
	public avatarPageName: string;
	public tagsInclude: string;
	public folderInclude: string;
	public numAllFiles: string;
	public numAllFilesCount: string;
	public chartReduzierungMonate: string;
	public statusPoints: string;
	public statusLevel: string;
	public xpForNextLevel: string;
	public gamificationStartDate: string;
	public debug: string;
	public dailyNoteCreationTask: string;
	public dailyNoteCreationDate: string;
	public weeklyNoteCreationTask: string;
	public weeklyNoteCreationTaskContinuously: string;
	public weeklyNoteCreationDate: string;
	public streakbooster: string;
	public streakboosterDate: string;
	public countermaturityCalc: string;
	public countermaturityCalcInitial: string;
	public delayLoadTime: string;
	public timeShowNotice: string;
	public showNewVersionNotification: string;
	public autoRateOnChange: string;
	public autoRateOnChangeDelayTime: string;
	public previousRelease: string;
	public showReleaseNotes: string;
	public avatarPicture: string;
	public colorBarReceived: string;
	public colorBarToGo: string;
    public showProfileLeaf: string;
    // New Progressive Summarization Toggles Properties
    public useCursive: string;
    public useBold: string;
    public useHighlight: string;
    public useComment: string;
    public useCallout: string;


	constructor(app: App, plugin: gamification, mediator: GamificationMediator) {
		super(app, plugin as never);
		this.mediator = mediator;
		this.plugin = plugin
	}

	// --- 4. DISPLAY METHOD (CLEANED AND UPDATED) ---
	public display(): void {
		const {containerEl} = this;
		this.containerEl.createEl("div", { cls: "gamification-settings" });
		this.containerEl.empty();


		if (debugLogs) console.debug('settings called')
		
        // General Settings
		new Setting(containerEl)
			.setName('Plugin Update Notification')
			.setDesc('When on, you get informed at startup if there is a newer version.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.mediator.getSettingBoolean('showNewVersionNotification'))
					.onChange(async (value) => {
						this.mediator.setSettingBoolean('showNewVersionNotification', value);
						await this.mediator.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('#tags to whitelist') // Updated Terminology
			.setDesc('Enter tags without # and separate with ", ". Include nested tags.')
			.addText(text =>
				text
					.setPlaceholder('Enter your tag1, tag2/subtag, …')
					.setValue(this.mediator.getSettingString('tagsInclude'))
					.onChange(async (value) => {
						this.mediator.setSettingString('tagsInclude', value);
						await this.mediator.saveSettings();
					}),
			);


		new Setting(containerEl)
			.setName('Folder paths to include') // Updated Terminology
			.setDesc('Folders to include, full path from vault root, use "/" = base only, "/*" = include subfolders, comma-separated') // Updated Description
			.addText(text =>
				text
					.setPlaceholder('/Folder/, /Folder2/* (comma-separated, /* = subfolders)')
					.setValue(this.mediator.getSettingString('folderInclude'))
					.onChange(async (value) => {
						this.mediator.setSettingString('folderInclude', value);
						await this.mediator.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Show profile leaf')
			.setDesc('You can switch on the leaf for the profile.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.mediator.getSettingBoolean('showProfileLeaf'))
					.onChange(async (value) => {
						this.mediator.setSettingBoolean('showProfileLeaf', value);
						await this.mediator.saveSettings();
						if(value) {
							this.mediator.updateProfileLeaf();
						} else {
							this.mediator.closeProfileView();
						}
					}),
			);

		new Setting(containerEl)
			.setName('color bar received')
			.addColorPicker((colorPicker) =>
				colorPicker
					.setValue(this.mediator.getSettingString('colorBarReceived'))
					.onChange(async (value) => {
						console.log(`colorBarReceived: ${value}`)
						this.mediator.setSettingString('colorBarReceived', value);
						await this.mediator.saveSettings();
						this.mediator.updateChartWeeklyColorReceived(value);
					}),
			);

		new Setting(containerEl)
			.setName('color bar to go')
			.addColorPicker((colorPicker) =>
				colorPicker
					.setValue(this.mediator.getSettingString('colorBarToGo'))
					.onChange(async (value) => {
						console.log(`colorBarToGo: ${value}`)
						this.mediator.setSettingString('colorBarToGo', value);
						await this.mediator.saveSettings();
						this.mediator.updateChartWeeklyColorToGo(value);
					}),
			);

		new Setting(containerEl)
			.setName('Path to profile picture')
			.setDesc('You can point here to a picture you would like to use as avatar. Include your vault path.')
			.addText(text =>
				text
					.setPlaceholder('attachment/avatar.png')
					.setValue(this.mediator.getSettingString('avatarPicture'))
					.onChange(async (value) => {
						this.mediator.setSettingString('avatarPicture', value);
						await this.mediator.saveSettings();
						this.mediator.updateProfileLeafPic();
					}),
			);

		containerEl.createEl('h2', {text: 'Other'});
		new Setting(containerEl)
			.setName('Disable init command')
			.setDesc('You can remove the init command from command prompt by switching off.\nrestart needed.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.mediator.getSettingBoolean('enableInitCommand'))
					.onChange((value) => {
						this.mediator.setSettingBoolean('enableInitCommand', value);
						this.mediator.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Enable auto rate after change')
			.setDesc('You can enable here an automatic trigger to rate a note when changed/created.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.mediator.getSettingBoolean('autoRateOnChange'))
					.onChange((value) => {
						this.mediator.setSettingBoolean('autoRateOnChange', value);
						this.mediator.saveSettings();
					}),
			);
		new Setting(containerEl)
			.setName('Wait time for automatic note rating')
			.setDesc('Enter in seconds how long to wait after a change before automatic note rating will be done.')
			.addText(text =>
				text
					.setPlaceholder('5')
					.setValue(this.mediator.getSettingNumber('autoRateOnChangeDelayTime').toString())
					.onChange(async (value) => {
						this.mediator.setSettingNumber('autoRateOnChangeDelayTime', parseInt(value));
						await this.mediator.saveSettings();
					}),
			);


		new Setting(containerEl)
			.setName('Delay load settings at startup')
			.setDesc('Enter in seconds to delay the load time. e.g. when GIT pull is performed before and settings get merge conflicts. Without GIT usage, keep it to 0.')
			.addText(text => text
				.setPlaceholder('0')
				.setValue(this.mediator.getSettingNumber('delayLoadTime').toString())
				.onChange(async (value) => {
					this.mediator.setSettingNumber('delayLoadTime', parseInt(value));
					this.mediator.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Time how long notices are shown')
			.setDesc('Enter in seconds. 4 seconds or more is a good value.')
			.addText(text => text
				.setPlaceholder('4')
				.setValue(this.mediator.getSettingNumber('timeShowNotice').toString())
				.onChange(async (value) => {
					this.mediator.setSettingNumber('timeShowNotice', parseInt(value));
					this.mediator.saveSettings();
				}));

        // Progressive Summarization Settings (New & Corrected)
		containerEl.createEl('h2', {text: 'Progressive Summarization'});
		containerEl.createEl('div', {text: 'Select annotation types to include in progressive summarization (max 10 hits per type will be counted).'});

        new Setting(containerEl)
			.setName('Use Cursive: _cursive_ or *cursive*')
			.addToggle(toggle => toggle
				.setValue(this.mediator.getSettingBoolean("useCursive"))
				.onChange(async (value) => {
                    this.mediator.setSettingBoolean("useCursive", value);
                    await this.mediator.saveSettings();
                }));
                
		new Setting(containerEl)
			.setName('Use Bold: __bold__ or **bold**')
			.addToggle(toggle => toggle
				.setValue(this.mediator.getSettingBoolean("useBold"))
				.onChange(async (value) => {
                    this.mediator.setSettingBoolean("useBold", value);
                    await this.mediator.saveSettings();
                }));

		new Setting(containerEl)
			.setName('Use Highlight: ==highlight==')
			.addToggle(toggle => toggle
				.setValue(this.mediator.getSettingBoolean("useHighlight"))
				.onChange(async (value) => {
                    this.mediator.setSettingBoolean("useHighlight", value);
                    await this.mediator.saveSettings();
                }));

		new Setting(containerEl)
			.setName('Use Comment: %%comment%%')
			.addToggle(toggle => toggle
				.setValue(this.mediator.getSettingBoolean("useComment"))
				.onChange(async (value) => {
                    this.mediator.setSettingBoolean("useComment", value);
                    await this.mediator.saveSettings();
                }));

		new Setting(containerEl)
			.setName('Use Callout: >[!ANYTEXT]')
			.addToggle(toggle => toggle
				.setValue(this.mediator.getSettingBoolean("useCallout"))
				.onChange(async (value) => {
                    this.mediator.setSettingBoolean("useCallout", value);
                    await this.mediator.saveSettings();
                }));
        
        // End of Progressive Summarization Settings

	}
}