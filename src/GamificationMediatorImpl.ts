import { GamificationMediator } from './GamificationMediator';
import {decryptBoolean, decryptNumber, decryptString, encryptBoolean, encryptNumber, encryptString} from "./encryption";
import {debugLogs, mil2sec} from "./constants"; // Removed elements, listOfUseableIngredientsToBeShown
import {Notice} from 'obsidian';
// import {concatenateStrings} from "./Utils"; // Removed as it was only used by acquireIngredients
import {defaultSettings} from "./settings";
import gamification from "./main";

export class GamificationMediatorImpl implements GamificationMediator {
	private settings: any;
	private plugin: gamification;

	constructor(settings: any, plugin: gamification) {
		this.settings = settings;
		this.plugin = plugin;
	}

	closeProfileView(){
		this.plugin.closeProfileView();
	}

	updateProfileLeaf() {
		this.plugin.actualizeProfileLeaf();
	}

	updateProfileLeafPic() {
		this.plugin.profileLeafUpdatePicture();
	}

	updateChartWeeklyColorReceived(value: string){
		this.plugin.updateChartWeeklyColorReceived(value);
	}

	updateChartWeeklyColorToGo(value: string){
		this.plugin.updateChartWeeklyColorToGo(value);
	}

	getSettingString(key: string): string {
		const decryptedValue = this.settings[key] !== undefined ? this.settings[key].toString() : ''
		//if(debugLogs) console.debug(`String: decrypted ${key} is ${decryptString(decryptedValue)}`)
		return decryptString(decryptedValue);
	}


	getSettingNumber(key: string): number {
    const decryptedValue = this.settings[key]?.toString() || '0';
    const value = decryptNumber(decryptedValue);
    return typeof value === 'number' ? value : 0;
}

	getSettingBoolean(key: string) {
		const decryptedValue = this.settings[key] !== undefined ? this.settings[key].toString() : ''
		//if(debugLogs) console.debug(`Boolean: decrypted ${key} is ${decryptBoolean(decryptedValue)}`)
		return decryptBoolean(decryptedValue);
	}
// Add these new methods to GamificationMediatorImpl.ts
// These methods simply use the existing generic getSettingBoolean to fetch the specific setting.

getUseHighlight(): boolean {
    return this.getSettingBoolean('useHighlight');
}

getUseCallout(): boolean {
    return this.getSettingBoolean('useCallout');
}

getUseBold(): boolean {
    return this.getSettingBoolean('useBold');
}

getUseCursive(): boolean {
    return this.getSettingBoolean('useCursive');
}

getUseComment(): boolean {
    return this.getSettingBoolean('useComment');
}

	setSettingString(key: string, value: string) {
		// Set a specific setting
		this.settings[key] = encryptString(value);
		this.saveSettings();
	}

    // Removed setBadgeSave(newBadge: Badge, date: string, level: string) as it is badge-related.

	setSettingNumber(key: string, value: number) {
		// Set a specific setting
		this.settings[key] = encryptNumber(value);
		this.saveSettings();
	}


	setSettingBoolean(key: string, value: boolean) {
		// Set a specific setting
		this.settings[key] = encryptBoolean(value);
		this.saveSettings();
	}

	async saveSettings(): Promise<void> {
		await this.plugin.saveData(this.settings);
	}

	async loadSettings() {
		this.settings = Object.assign({}, defaultSettings, await this.plugin.loadData());
		if(debugLogs) console.debug('loadSettings()')
	}
    
    // Removed async acquireIngredients(chance:number, min:number, max:number) as it is ingredient-related.

	getRandomInt(min: number, max: number) {
		return Math.floor(Math.random() * (max - min + 1)) + min;
	}
}