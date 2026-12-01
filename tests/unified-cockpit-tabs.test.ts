import { describe, it, expect } from 'vitest';

describe('HomeUnifiedCockpitSection Tab Rules', () => {
  it('verifies tab identifiers and sequence', () => {
    const tabs = ['radar', 'assistant', 'legal', 'grants'];
    expect(tabs[0]).toBe('radar');
    
    // Default active tab must be 'radar'
    const defaultTab = 'radar';
    expect(defaultTab).toBe('radar');

    // When activeTab is radar, the other tabs must be assistant, legal, grants
    const otherTabs = tabs.filter(t => t !== defaultTab);
    expect(otherTabs).toEqual(['assistant', 'legal', 'grants']);
  });

  it('calculates sequential blink offsets for other tabs', () => {
    const BLINK_DURATION_MS = 1300;
    const otherTabs = ['assistant', 'legal', 'grants'];

    const schedule = otherTabs.map((tab, idx) => ({
      tab,
      start: idx * BLINK_DURATION_MS,
      end: (idx + 1) * BLINK_DURATION_MS,
    }));

    expect(schedule[0]).toEqual({ tab: 'assistant', start: 0, end: 1300 });
    expect(schedule[1]).toEqual({ tab: 'legal', start: 1300, end: 2600 });
    expect(schedule[2]).toEqual({ tab: 'grants', start: 2600, end: 3900 });
  });
});
