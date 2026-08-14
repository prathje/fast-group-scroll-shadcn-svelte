import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import Fixture from './fast-group-scroll.test.svelte';

describe('FastGroupScroll', () => {
  it('renders grouped items and accessible index controls', () => {
    render(Fixture);
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Group index' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jump to G' })).toBeInTheDocument();
  });

  it('supports keyboard navigation between index buttons', async () => {
    render(Fixture);
    const first = screen.getByRole('button', { name: 'Jump to A' });
    first.focus();
    await fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(screen.getByRole('button', { name: 'Jump to G' })).toHaveFocus();
  });

  it('exposes a single tab stop that follows the active group', async () => {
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
    expect(status).toHaveTextContent('Group L');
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

  it('pages through options with PageUp and PageDown', async () => {
    render(Fixture, { selectionMode: 'multiple' });
    const [ada, grace, linus] = screen.getAllByRole('option');

    // jsdom lays nothing out, so a page measures as its floor of a single row. That the
    // step is a real screenful is verified in a browser; this covers the wiring.
    ada.focus();
    await fireEvent.keyDown(ada, { key: 'PageDown' });
    expect(grace).toHaveFocus();

    linus.focus();
    await fireEvent.keyDown(linus, { key: 'PageUp' });
    expect(grace).toHaveFocus();
  });

  it('jumps to a group from the component instance', async () => {
    let instance: { scrollToGroup: (label: string) => Promise<void> } | undefined;
    render(Fixture, { onReady: (api: typeof instance) => (instance = api) });

    await instance!.scrollToGroup('L');
    await tick();
    expect(screen.getByRole('button', { name: 'Jump to L' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('status')).toHaveTextContent('Group L');
  });

  it('ignores a jump to a group the filter has emptied', async () => {
    let instance: { scrollToGroup: (label: string) => Promise<void> } | undefined;
    render(Fixture, {
      filter: (entry: { name: string }) => entry.name === 'Ada',
      onReady: (api: typeof instance) => (instance = api)
    });

    await instance!.scrollToGroup('L');
    await tick();
    expect(screen.getByRole('button', { name: 'Jump to A' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('renders group headings at the requested level', () => {
    const { unmount } = render(Fixture);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3);
    unmount();

    render(Fixture, { headingLevel: 4 });
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 4, name: 'A' })).toHaveLength(1);
  });

  it('names each group by its own heading, whatever the level', () => {
    render(Fixture, { headingLevel: 3, selectionMode: 'multiple' });
    const group = screen.getAllByRole('group')[0];
    const heading = screen.getByRole('heading', { level: 3, name: 'A' });
    expect(group).toHaveAttribute('aria-labelledby', heading.id);
    expect(heading.id).not.toBe('');
  });

  it('applies custom grouping options', () => {
    render(Fixture, { grouping: { groupMap: () => 'All' } });
    expect(screen.getByRole('button', { name: 'Jump to All' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Jump to A' })).not.toBeInTheDocument();
  });

  it('passes unrecognised attributes through to the root element', () => {
    render(Fixture, { id: 'contacts' });
    expect(document.getElementById('contacts')).toHaveClass('fast-group-scroll');
  });

  describe('the empty state', () => {
    it('renders the empty snippet only once nothing survives the filter', async () => {
      const { rerender } = render(Fixture, { withEmpty: true });
      expect(screen.queryByText('Nobody here')).not.toBeInTheDocument();

      await rerender({ withEmpty: true, filter: () => false });
      expect(screen.getByText('Nobody here')).toBeInTheDocument();
    });

    // An empty listbox holding a paragraph is not a listbox; there is nothing to choose.
    it('drops the listbox role when there is nothing left to choose', async () => {
      const { rerender } = render(Fixture, { withEmpty: true, selectionMode: 'single' });
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      await rerender({ withEmpty: true, selectionMode: 'single', filter: () => false });
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('filtering', () => {
    it('keeps filtered-out groups in the rail but marks them disabled', () => {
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

    // The rail and the list are two different things and must not answer to one name.
    it('names the list separately from the index rail', () => {
      render(Fixture, { selectionMode: 'single', listLabel: 'Contacts' });
      expect(screen.getByRole('listbox', { name: 'Contacts' })).toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: 'Group index' })).toBeInTheDocument();
    });

    // The roving tab stop lives on one row; a filter can take that row away, and without
    // clamping the whole listbox drops out of the tab order.
    it('keeps a tab stop when a filter removes the focused row', async () => {
      const { rerender } = render(Fixture, { selectionMode: 'multiple' });
      const last = screen.getAllByRole('option')[2];
      await fireEvent.focus(last);
      expect(last).toHaveAttribute('tabindex', '0');

      await rerender({ selectionMode: 'multiple', filter: (entry: { name: string }) => entry.name === 'Ada' });
      const remaining = screen.getAllByRole('option');
      expect(remaining).toHaveLength(1);
      expect(remaining[0]).toHaveAttribute('tabindex', '0');
    });

    it('exposes selection state to the item snippet', async () => {
      render(Fixture, { selectionMode: 'single' });
      await fireEvent.click(screen.getAllByRole('option')[0]);
      expect(screen.getByText('Ada ✓')).toBeInTheDocument();
    });
  });
});
