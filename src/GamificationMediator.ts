export interface GamificationMediator {
	getSettingNumber(key: string):number;
	getSettingString(key: string): string;
	getSettingBoolean(key: string):boolean;

	// New getters for Progressive Summarization settings
	// (These will be used by the MaturityCalculator to check which annotation types to count)
	getUseHighlight(): boolean;
	getUseCallout(): boolean;
	getUseBold(): boolean;
	getUseCursive(): boolean;
	getUseComment(): boolean;


	setSettingString(key: string, value: string): void;
	setSettingNumber(key: string, value: number): void;
	setSettingBoolean(key: string, value: boolean): void;

	// Removed: acquireIngredients(chance:number, min:number, max:number): void;

	saveSettings(): Promise<void>;

	updateProfileLeaf(): void;

	updateProfileLeafPic(): void;

	updateChartWeeklyColorReceived(value: string): void

	updateChartWeeklyColorToGo(value: string): void

	closeProfileView(): void
}