/* ==========================================================================
   FORGET-ME-NOT PLANNER — NOTES & PERSONAL JOURNAL MODULE
   Luxury Digital Journal, Mood Selectors, Pinned Notes, Tags & Search
   ========================================================================== */

class JournalModule {
  constructor() {
    this.selectedEntryId = null;
    this.searchQuery = '';
    this.selectedMood = 'all';
    this.init();
  }

  init() {
    const entries = this.getEntries();
    if (entries.length > 0 && !this.selectedEntryId) {
      this.selectedEntryId = entries[0].id;
    }
    this.render();
    window.Store.subscribe('journalEntries', () => this.render());
  }

  getEntries() {
    return window.Store.get('journalEntries') || [];
  }

  saveEntries(arr) {
    window.Store.set('journalEntries', arr);
  }

  selectEntry(id) {
    this.selectedEntryId = id;
    this.render();
  }

  createEntry() {
    const entries = this.getEntries();
    const newEntry = {
      id: 'j-' + Date.now(),
      title: 'Untitled Reflections',
      date: new Date().toISOString().split('T')[0],
      mood: '✨ Inspired',
      tags: ['Personal'],
      pinned: false,
      body: 'Write your thoughts, reflections, or notes here...'
    };

    entries.unshift(newEntry);
    this.selectedEntryId = newEntry.id;
    this.saveEntries(entries);

    window.Gamification && window.Gamification.addXP(20, 'Penned a journal reflection');
    window.App.showToast('New journal page opened', 'success', 'Journal Ready');
  }

  deleteCurrentEntry() {
    if (!this.selectedEntryId) return;
    if (!confirm('Are you sure you want to delete this journal entry?')) return;

    const entries = this.getEntries().filter(e => e.id !== this.selectedEntryId);
    this.selectedEntryId = entries.length > 0 ? entries[0].id : null;
    this.saveEntries(entries);
    window.App.showToast('Entry deleted', 'info', 'Removed');
  }

  togglePinCurrentEntry() {
    if (!this.selectedEntryId) return;
    const entries = this.getEntries();
    const entry = entries.find(e => e.id === this.selectedEntryId);
    if (!entry) return;

    entry.pinned = !entry.pinned;
    this.saveEntries(entries);
    window.App.showToast(entry.pinned ? 'Entry pinned to top 📌' : 'Entry unpinned', 'info', 'Updated');
  }

  updateCurrentTitle(val) {
    if (!this.selectedEntryId) return;
    const entries = this.getEntries();
    const entry = entries.find(e => e.id === this.selectedEntryId);
    if (entry) {
      entry.title = val;
      this.saveEntries(entries);
    }
  }

  updateCurrentBody(val) {
    if (!this.selectedEntryId) return;
    const entries = this.getEntries();
    const entry = entries.find(e => e.id === this.selectedEntryId);
    if (entry) {
      entry.body = val;
      this.saveEntries(entries);
    }
  }

  updateCurrentMood(val) {
    if (!this.selectedEntryId) return;
    const entries = this.getEntries();
    const entry = entries.find(e => e.id === this.selectedEntryId);
    if (entry) {
      entry.mood = val;
      this.saveEntries(entries);
    }
  }

  exportCurrentEntry() {
    const entries = this.getEntries();
    const entry = entries.find(e => e.id === this.selectedEntryId);
    if (!entry) return;

    const text = `🌸 Forget-Me-Not Planner Journal\n\nTitle: ${entry.title}\nDate: ${entry.date}\nMood: ${entry.mood}\nTags: ${(entry.tags || []).join(', ')}\n\n${entry.body}\n`;
    navigator.clipboard.writeText(text);
    window.App.showToast('Journal entry copied to clipboard!', 'success', 'Exported');
  }

  render() {
    const listContainer = document.getElementById('journal-entries-sidebar');
    if (!listContainer) return;

    let entries = this.getEntries();

    // Filtering
    if (this.selectedMood !== 'all') {
      entries = entries.filter(e => e.mood.includes(this.selectedMood));
    }
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      entries = entries.filter(e => 
        (e.title || '').toLowerCase().includes(q) || 
        (e.body || '').toLowerCase().includes(q)
      );
    }

    // Sort: pinned first, then by date descending
    entries.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.date || '').localeCompare(a.date || '');
    });

    // Render Sidebar List
    listContainer.innerHTML = entries.map(e => `
      <div class="journal-entry-preview ${e.id === this.selectedEntryId ? 'active' : ''}" 
           onclick="window.JournalModule.selectEntry('${e.id}')">
        <div class="journal-entry-date">
          <span>${e.date}</span>
          <span>${e.pinned ? '📌' : ''} ${e.mood ? e.mood.split(' ')[0] : '🌸'}</span>
        </div>
        <div class="journal-entry-title">${escapeHTML(e.title)}</div>
        <div class="journal-entry-snippet">${escapeHTML(e.body || 'No text content...')}</div>
      </div>
    `).join('');

    if (entries.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem 1rem; color: var(--text-muted); font-size: 0.85rem;">
          No journal entries match your search.
        </div>
      `;
    }

    // Render Active Entry Editor
    const allEntries = this.getEntries();
    const current = allEntries.find(e => e.id === this.selectedEntryId);

    const titleInput = document.getElementById('journal-editor-title');
    const bodyInput = document.getElementById('journal-editor-body');
    const moodSelect = document.getElementById('journal-editor-mood');
    const dateLabel = document.getElementById('journal-editor-date');
    const wordCountLabel = document.getElementById('journal-editor-wordcount');
    const pinBtn = document.getElementById('journal-pin-btn');

    if (current) {
      if (titleInput) titleInput.value = current.title;
      if (bodyInput) bodyInput.value = current.body;
      if (moodSelect) moodSelect.value = current.mood || '✨ Inspired';
      if (dateLabel) dateLabel.textContent = `Penned on ${current.date}`;
      if (pinBtn) pinBtn.textContent = current.pinned ? '📌 Pinned' : '📍 Pin';

      if (wordCountLabel) {
        const words = (current.body || '').trim().split(/\s+/).filter(Boolean).length;
        wordCountLabel.textContent = `${words} words · ~${Math.ceil(words / 200)} min read`;
      }
    } else {
      if (titleInput) titleInput.value = '';
      if (bodyInput) bodyInput.value = '';
      if (dateLabel) dateLabel.textContent = '';
      if (wordCountLabel) wordCountLabel.textContent = '';
    }
  }
}

window.JournalModule = new JournalModule();
