import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Fixture from './fast-group-scroll.test.svelte';

describe('FastGroupScroll', () => {
  it('renders grouped items and accessible index controls', () => {
    render(Fixture);
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Section index' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jump to G' })).toBeInTheDocument();
  });

  it('supports keyboard navigation between index buttons', async () => {
    render(Fixture);
    const first = screen.getByRole('button', { name: 'Jump to A' });
    first.focus();
    await fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(screen.getByRole('button', { name: 'Jump to G' })).toHaveFocus();
  });

  it('exposes a single tab stop that follows the active section', async () => {
    render(Fixture);
    const a = screen.getByRole('button', { name: 'Jump to A' });
    const g = screen.getByRole('button', { name: 'Jump to G' });
    expect(a).toHaveAttribute('tabindex', '0');
    expect(g).toHaveAttribute('tabindex', '-1');

    await fireEvent.click(g);
    expect(g).toHaveAttribute('tabindex', '0');
    expect(a).toHaveAttribute('tabindex', '-1');
  });

  it('keeps the live region mounted so jumps are announced', async () => {
    render(Fixture);
    const status = screen.getByRole('status');
    expect(status).toBeInTheDocument();
    expect(status).toHaveTextContent('');

    await fireEvent.click(screen.getByRole('button', { name: 'Jump to L' }));
    expect(status).toHaveTextContent('Section L');
  });

  // Scoped styles are not applied under jsdom, so this covers the toggle only; that the
  // list still scrolls with the bar hidden is verified in a real browser.
  it('marks the viewport when the scrollbar is hidden', () => {
    const { unmount } = render(Fixture);
    expect(screen.getByTestId('viewport')).not.toHaveClass('no-scrollbar');
    unmount();

    render(Fixture, { showScrollbar: false });
    expect(screen.getByTestId('viewport')).toHaveClass('no-scrollbar');
  });

  it('applies custom grouping options', () => {
    render(Fixture, { grouping: { sectionMap: () => 'All' } });
    expect(screen.getByRole('button', { name: 'Jump to All' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Jump to A' })).not.toBeInTheDocument();
  });

  describe('filtering', () => {
    it('keeps filtered-out sections in the rail but marks them disabled', () => {
      render(Fixture, { filter: (entry: { name: string }) => entry.name === 'Ada' });

      expect(screen.getByText('Ada')).toBeInTheDocument();
      expect(screen.queryByText('Grace')).not.toBeInTheDocument();

      // The alphabet does not collapse — G is still there, just inert.
      expect(screen.getByRole('button', { name: 'Jump to A' })).not.toHaveAttribute('aria-disabled');
      expect(screen.getByRole('button', { name: 'Jump to G' })).toHaveAttribute('aria-disabled', 'true');
    });

    it('disables a letter whose every visible item is disabled', () => {
      render(Fixture, { disabled: (entry: { name: string }) => entry.name === 'Grace' });

      expect(screen.getByText('Grace')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Jump to G' })).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('button', { name: 'Jump to A' })).not.toHaveAttribute('aria-disabled');
    });
  });

  describe('selection', () => {
    it('renders a plain list with no listbox semantics by default', () => {
      render(Fixture);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(screen.queryAllByRole('option')).toHaveLength(0);
    });

    it('selects one at a time in single mode', async () => {
      const changes: unknown[][] = [];
      render(Fixture, { selectionMode: 'single', onSelectionChange: (keys: unknown[]) => changes.push(keys) });

      const [ada, grace] = screen.getAllByRole('option');
      expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-multiselectable');

      await fireEvent.click(ada);
      expect(ada).toHaveAttribute('aria-selected', 'true');

      await fireEvent.click(grace);
      expect(grace).toHaveAttribute('aria-selected', 'true');
      expect(ada).toHaveAttribute('aria-selected', 'false');
      expect(changes).toEqual([[1], [2]]);
    });

    it('accumulates and toggles in multiple mode', async () => {
      render(Fixture, { selectionMode: 'multiple' });
      const [ada, grace] = screen.getAllByRole('option');
      expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');

      await fireEvent.click(ada);
      await fireEvent.click(grace);
      expect(ada).toHaveAttribute('aria-selected', 'true');
      expect(grace).toHaveAttribute('aria-selected', 'true');

      await fireEvent.click(ada);
      expect(ada).toHaveAttribute('aria-selected', 'false');
      expect(grace).toHaveAttribute('aria-selected', 'true');
    });

    it('refuses to select a disabled row', async () => {
      render(Fixture, { selectionMode: 'multiple', disabled: (entry: { name: string }) => entry.name === 'Grace' });
      const grace = screen.getAllByRole('option')[1];

      expect(grace).toHaveAttribute('aria-disabled', 'true');
      await fireEvent.click(grace);
      expect(grace).toHaveAttribute('aria-selected', 'false');
    });

    it('moves between options with the arrow keys and toggles with space', async () => {
      render(Fixture, { selectionMode: 'multiple' });
      const options = screen.getAllByRole('option');

      options[0].focus();
      await fireEvent.keyDown(options[0], { key: 'ArrowDown' });
      expect(options[1]).toHaveFocus();

      await fireEvent.keyDown(options[1], { key: ' ' });
      expect(options[1]).toHaveAttribute('aria-selected', 'true');

      await fireEvent.keyDown(options[1], { key: 'End' });
      expect(options[2]).toHaveFocus();
    });

    it('makes rows activatable via onItemClick without any selection', async () => {
      const clicked: string[] = [];
      render(Fixture, { onItemClick: (entry: { name: string }) => clicked.push(entry.name) });

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      const rows = screen.getAllByRole('button').filter((node) => !node.getAttribute('aria-label'));

      await fireEvent.click(rows[0]);
      await fireEvent.keyDown(rows[1], { key: 'Enter' });
      expect(clicked).toEqual(['Ada', 'Grace']);
    });

    it('does not fire onItemClick for a disabled row', async () => {
      const clicked: string[] = [];
      render(Fixture, {
        onItemClick: (entry: { name: string }) => clicked.push(entry.name),
        disabled: (entry: { name: string }) => entry.name === 'Ada'
      });

      const rows = screen.getAllByRole('button').filter((node) => !node.getAttribute('aria-label'));
      await fireEvent.click(rows[0]);
      expect(clicked).toEqual([]);
    });

    it('fires onItemClick alongside a selection toggle', async () => {
      const clicked: string[] = [];
      render(Fixture, {
        selectionMode: 'multiple',
        onItemClick: (entry: { name: string }) => clicked.push(entry.name)
      });

      const ada = screen.getAllByRole('option')[0];
      await fireEvent.click(ada);
      expect(ada).toHaveAttribute('aria-selected', 'true');
      expect(clicked).toEqual(['Ada']);
    });

    it('exposes selection state to the item snippet', async () => {
      render(Fixture, { selectionMode: 'single' });
      await fireEvent.click(screen.getAllByRole('option')[0]);
      expect(screen.getByText('Ada ✓')).toBeInTheDocument();
    });
  });
});
