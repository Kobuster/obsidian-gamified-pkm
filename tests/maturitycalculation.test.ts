import { App } from 'obsidian';
import { MaturityCalculator } from '../src/maturitycalculation';
import { GamificationMediator } from '../src/GamificationMediator';

// Mock the GamificationMediator
jest.mock('../src/GamificationMediator');

describe('MaturityCalculator', () => {
    let calculator: MaturityCalculator;
    let mockApp: Partial<App>;
    let mockMediator: jest.Mocked<GamificationMediator>;

    beforeEach(() => {
        // Reset all mocks
        jest.clearAllMocks();

        // Create mock App
        mockApp = {
            // Add any required App properties here
        };

        // Create mock Mediator with default settings
        mockMediator = {
            getSettingBoolean: jest.fn().mockImplementation((setting: string) => {
                switch (setting) {
                    case 'useBold': return true;
                    case 'useCursive': return true;
                    case 'useHighlight': return true;
                    case 'useComment': return true;
                    case 'useCallout': return true;
                    default: return false;
                }
            }),
            // Add other required mediator methods here
        } as unknown as jest.Mocked<GamificationMediator>;

        // Create calculator instance
        calculator = new MaturityCalculator(mockApp as App, mockMediator);
    });

    describe('rateNoteLength', () => {
        test('should return 0 for content length < 100', () => {
            expect(calculator.rateNoteLength(50)).toBe(0);
            expect(calculator.rateNoteLength(99)).toBe(0);
        });

        test('should scale between 0-5 for content length 100-1500', () => {
            expect(calculator.rateNoteLength(100)).toBeGreaterThan(0);
            expect(calculator.rateNoteLength(750)).toBeCloseTo(2.5, 1);
            expect(calculator.rateNoteLength(1500)).toBe(5);
        });

        test('should scale between 5-10 for content length 1500-5000', () => {
            expect(calculator.rateNoteLength(1501)).toBeGreaterThan(5);
            expect(calculator.rateNoteLength(3250)).toBeCloseTo(7.5, 1);
            expect(calculator.rateNoteLength(5000)).toBe(10);
        });

        test('should return 10 for content length > 5000', () => {
            expect(calculator.rateNoteLength(5001)).toBe(10);
            expect(calculator.rateNoteLength(10000)).toBe(10);
        });
    });

    describe('rateInlinks and rateOutlinks', () => {
        test('should handle 0 links', () => {
            expect(calculator.rateInlinks(0)).toBe(0);
            expect(calculator.rateOutlinks(0)).toBe(0);
        });

        test('should scale appropriately for 10 links', () => {
            expect(calculator.rateInlinks(10)).toBe(5);
            expect(calculator.rateOutlinks(10)).toBe(5);
        });

        test('should return 10 for 20 or more links', () => {
            expect(calculator.rateInlinks(20)).toBe(10);
            expect(calculator.rateOutlinks(20)).toBe(10);
            expect(calculator.rateInlinks(30)).toBe(10);
            expect(calculator.rateOutlinks(30)).toBe(10);
        });
    });

    describe('rateTagScore', () => {
        test('should return 0 for content with no tags', () => {
            expect(calculator.rateTagScore('No tags here')).toBe(0);
        });

        test('should count basic tags correctly', () => {
            const content = '#tag1 #tag2 #tag3';
            expect(calculator.rateTagScore(content)).toBe(1.5); // 3 tags = 1.5 score
        });

        test('should handle nested tags', () => {
            const content = '#tag1 #tag2/subtag #tag3/sub/subsub';
            expect(calculator.rateTagScore(content)).toBe(1.5);
        });

        test('should return 10 for 20 or more tags', () => {
            const content = Array(25).fill(0).map((_, i) => `#tag${i}`).join(' ');
            expect(calculator.rateTagScore(content)).toBe(10);
        });
    });

    describe('countAnnotations', () => {
        test('should count all annotation types when enabled', () => {
            const content = `
                **bold text** **bold2**
                *italic text* *italic2*
                ==highlighted== ==highlight2==
                %%comment%% %%comment2%%
                >[!note] callout1
                >[!warning] callout2
            `;

            const result = calculator.countAnnotations(content);
            expect(result.bold).toBe(2);
            expect(result.cursive).toBe(2);
            expect(result.highlight).toBe(2);
            expect(result.comment).toBe(2);
            expect(result.callout).toBe(2);
        });

        test('should respect disabled settings', () => {
            mockMediator.getSettingBoolean.mockImplementation((setting: string) => {
                return setting === 'useBold'; // Only bold is enabled
            });

            const content = `
                **bold text**
                *italic text*
                ==highlighted==
            `;

            const result = calculator.countAnnotations(content);
            expect(result.bold).toBe(1);
            expect(result.cursive).toBe(0);
            expect(result.highlight).toBe(0);
        });

        test('should cap counts at 10', () => {
            const content = Array(15).fill('**bold**').join('\n');
            const result = calculator.countAnnotations(content);
            expect(result.bold).toBe(10);
        });
    });

    describe('rateProgressiveSummarizationFromContent', () => {
        test('should return 0 when all settings are disabled', () => {
            mockMediator.getSettingBoolean.mockReturnValue(false);
            const content = '**bold** *italic* ==highlight==';
            expect(calculator.rateProgressiveSummarizationFromContent(content)).toBe(0);
        });

        test('should calculate score based on enabled annotations', () => {
            // Enable only bold and highlight
            mockMediator.getSettingBoolean.mockImplementation((setting: string) => {
                return ['useBold', 'useHighlight'].includes(setting);
            });

            const content = `
                **bold1** **bold2**
                *italic1* *italic2*
                ==highlight1== ==highlight2==
            `;

            // Should only count bold and highlight annotations
            const score = calculator.rateProgressiveSummarizationFromContent(content);
            expect(score).toBeGreaterThan(0);
            expect(score).toBeLessThanOrEqual(10);
        });
    });

    describe('rateLevelOfMaturity', () => {
        test('should calculate correct average for equal components', () => {
            const result = calculator.rateLevelOfMaturity(
                1000, // noteLength that should rate as 5
                '#tag1 #tag2 #tag3', // content with some tags
                10, // inlinks that should rate as 5
                10, // outlinks that should rate as 5
                5 // progressive sum maturity
            );
            expect(result).toBe(5);
        });

        test('should handle mix of high and low scores', () => {
            const result = calculator.rateLevelOfMaturity(
                5000, // noteLength that should rate as 10
                '#tag1 #tag2 #tag3 #tag4', // content with more tags
                16, // inlinks that should rate as 8
                8, // outlinks that should rate as 4
                2 // progressive sum maturity
            );
            expect(result).toBe(6); // (10 + 2 + 8 + 4 + 2) / 5 = 5.2 → 5
        });

        test('should handle all minimum components', () => {
            const result = calculator.rateLevelOfMaturity(
                50, // very short note
                '', // no tags
                0, // no inlinks
                0, // no outlinks
                0 // no progressive summarization
            );
            expect(result).toBe(0);
        });

        test('should handle all maximum components', () => {
            const result = calculator.rateLevelOfMaturity(
                6000, // very long note
                Array(25).fill(0).map((_, i) => `#tag${i}`).join(' '), // many tags
                20, // many inlinks
                20, // many outlinks
                10 // full progressive summarization
            );
            expect(result).toBe(10);
        });

        test('should round the final average to nearest integer', () => {
            const result = calculator.rateLevelOfMaturity(
                3250, // noteLength that should rate as 7.5
                '#tag1 #tag2 #tag3', // some tags
                14, // inlinks that should rate as 7
                14, // outlinks that should rate as 7
                8 // progressive sum maturity
            );
            expect(result).toBe(7);
        });
    });
});
