import { describe, expect, it } from 'vitest';
import { groupItems, groupLabel } from './group.js';

const labels = <T extends { name: string }>(items: T[], options = {}) =>
  groupItems(items, (entry) => entry.name, { locale: 'en', ...options }).map(({ label }) => label);

describe('alphabet grouping', () => {
  it('sorts and groups without mutating the input', () => {
    const input = [{ name: 'Zoë' }, { name: 'Ada' }, { name: 'Alan' }];
    const snapshot = [...input];
    const result = groupItems(input, (entry) => entry.name, { locale: 'en' });

    expect(result.map(({ label }) => label)).toEqual(['A', 'Z']);
    expect(result[0].items.map(({ name }) => name)).toEqual(['Ada', 'Alan']);
    expect(input).toEqual(snapshot);
  });

  it('uses # for empty, symbolic, and digit-leading labels', () => {
    expect(groupLabel('')).toBe('#');
    expect(groupLabel('  !important')).toBe('#');
    expect(groupLabel('42')).toBe('#');
  });

  it('folds diacritics into the base letter by default', () => {
    expect(groupLabel('élise', { locale: 'fr' })).toBe('E');
    expect(labels([{ name: 'ábel' }, { name: 'Ada' }, { name: 'Alan' }])).toEqual(['A']);
  });

  it('supports non-Latin alphabets', () => {
    expect(groupLabel('мария', { locale: 'ru' })).toBe('М');
    expect(groupLabel('ωμέγα', { locale: 'el' })).toBe('Ω');
  });

  it('orders groups by locale with the catch-all last, regardless of item order', () => {
    const items = [{ name: '~tilde' }, { name: 'Bob' }, { name: '!urgent' }, { name: 'Ada' }, { name: '42' }];
    expect(labels(items)).toEqual(['A', 'B', '#']);
  });

  it('keeps diacritics and per-digit groups when asked', () => {
    expect(groupLabel('élise', { locale: 'fr', foldDiacritics: false })).toBe('É');
    expect(groupLabel('42', { groupDigits: false })).toBe('4');
    expect(labels([{ name: 'ábel' }, { name: 'Ada' }], { foldDiacritics: false })).toEqual(['A', 'Á']);
  });

  it('accepts a custom otherLabel', () => {
    expect(groupLabel('42', { otherLabel: '0-9' })).toBe('0-9');
    expect(labels([{ name: '42' }, { name: 'Ada' }], { otherLabel: '0-9' })).toEqual(['A', '0-9']);
  });

  it('remaps labels through a groupMap record or function', () => {
    expect(labels([{ name: 'Ægir' }, { name: 'Ada' }], { groupMap: { Æ: 'A' } })).toEqual(['A']);
    expect(labels([{ name: 'Ada' }, { name: 'Bob' }], { groupMap: () => 'All' })).toEqual(['All']);
  });

  it('buckets by an arbitrary getGroup', () => {
    const team = [
      { name: 'Ada', group: 'Research' },
      { name: 'Bob', group: 'Design' }
    ];
    const result = groupItems(team, (entry) => entry.name, { getGroup: (entry) => entry.group });
    expect(result.map(({ label }) => label)).toEqual(['Design', 'Research']);
  });

  it('honours an explicit groupOrder', () => {
    const team = [
      { name: 'Ada', group: 'Research' },
      { name: 'Bob', group: 'Design' },
      { name: 'Cleo', group: 'Ops' }
    ];
    const result = groupItems(team, (entry) => entry.name, {
      getGroup: (entry) => entry.group,
      groupOrder: ['Research', 'Ops']
    });
    expect(result.map(({ label }) => label)).toEqual(['Research', 'Ops', 'Design']);
  });
});
