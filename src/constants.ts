// constants.ts

export const PLUGIN_VERSION = '0.0.95';

// Points & multipliers (boosters/badges removed)
export const pointsNoteMaturity = 100;
export const pointsMaturity = 10;
export const pointsForDailyChallenge = 500;
export const pointsForWeeklyChallenge = 2000;
export const streakboosterIncreaseDaily = 0.1;
export const streakboosterIncreaseWeekly = 0.3;
export const streakboosterDecrease = 0.1;
export const FRONTMATTER_KEYS = {
    NOTE_LENGTH: 'note length',
    NOTE_MATURITY: 'note maturity',
    TAG_SCORE: 'tag score',
    INLINK_SCORE: 'inlink score',
    OUTLINK_SCORE: 'outlink score',
    PROG_SUMMARIZATION: 'progressive summarization',
};

// Time constants
export const mil2sec = 1000;
export const milliseconds = 1000;
export const seconds = 1000;
export const minutesTimer = 1000;

// Debugging
export const debugLogs = false;

// CryptoJS
// eslint-disable-next-line @typescript-eslint/no-var-requires
export const CryptoJS = require("crypto-js");
export const secretKey = "2ZU^12y#QmNB5$yEin5^";


// Initial Avatar content
export const avatarInitContent = `# Avatar

\`\`\`gamification-avatar
image: 
description: |-2
  | Metric | Score | 
  | :--- | :--- | 
  | **Level**  | **\${level}** | 
  | Points | \${points} |
  | **Note-Length** | \${noteLength} |
  | **Tag-Score** | \${tagScore} |
  | **Inlink-Score** | \${inlinkScore} |
  | **Outlink-Score** | \${outlinkScore} |
  | **Progressive-Summarization** | \${progressiveSummarization} |
  ^levelAndPoints
\`\`\`chart
type: bar
labels: [Experience]
series:
  - title: points reached
    data: [0]
  - title: points to earn to level up
    data: [1000]
xMin: 0
xMax: 1000
tension: 0.2
width: 40%
labelColors: false
fill: false
beginAtZero: false
stacked: true
indexAxis: y
xTitle: "progress"
legend: false
\`\`\`

| Level | Count |
| :---: | :---: |
| Note Maturity 10 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] >= 10).length\`|
| Note Maturity 9 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 9).length\`|
| Note Maturity 8 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 8).length\`|
| Note Maturity 7 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 7).length\`|
| Note Maturity 6 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 6).length\`|
| Note Maturity 5 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 5).length\`|
| Note Maturity 4 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 4).length\`|
| Note Maturity 3 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 3).length\`|
| Note Maturity 2 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 2).length\`|
| Note Maturity 1 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 1).length\`|
| Note Maturity 0 |\`$=dv.pages().where(p => p.file.frontmatter['${FRONTMATTER_KEYS.NOTE_MATURITY}'] = 0).length\`|
`;