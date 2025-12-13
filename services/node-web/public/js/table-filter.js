/**
 * Universal Table Filter & Sort Library
 */

class TableFilter {
  constructor(tableId, options = {}) {
    this.table = document.getElementById(tableId);
    if (!this.table) {
      console.error(`Table with id "${tableId}" not found`);
      return;
    }

    this.tbody = this.table.querySelector('tbody');
    this.thead = this.table.querySelector('thead');
    this.rows = Array.from(this.tbody.querySelectorAll('tr'));
    this.originalRows = [...this.rows];
    
    this.options = {
      searchInputId: options.searchInputId || null,
      dateFromId: options.dateFromId || null,
      dateToId: options.dateToId || null,
      statusFilterId: options.statusFilterId || null,
      ...options
    };

    this.currentSort = {
      column: -1,
      direction: 'asc'
    };

    this.init();
  }

  init() {
    // Make headers sortable
    if (this.thead) {
      const headers = this.thead.querySelectorAll('th');
      headers.forEach((th, index) => {
        if (!th.classList.contains('no-sort')) {
          th.classList.add('sortable');
          th.style.cursor = 'pointer';
          th.addEventListener('click', () => this.sortByColumn(index));
        }
      });
    }

    // Setup search filter
    if (this.options.searchInputId) {
      const searchInput = document.getElementById(this.options.searchInputId);
      if (searchInput) {
        searchInput.addEventListener('input', () => this.applyFilters());
      }
    }

    // Setup date filters
    if (this.options.dateFromId) {
      const dateFrom = document.getElementById(this.options.dateFromId);
      if (dateFrom) {
        dateFrom.addEventListener('change', () => this.applyFilters());
      }
    }

    if (this.options.dateToId) {
      const dateTo = document.getElementById(this.options.dateToId);
      if (dateTo) {
        dateTo.addEventListener('change', () => this.applyFilters());
      }
    }

    // Setup status filter
    if (this.options.statusFilterId) {
      const statusFilter = document.getElementById(this.options.statusFilterId);
      if (statusFilter) {
        statusFilter.addEventListener('change', () => this.applyFilters());
      }
    }
  }

  sortByColumn(columnIndex) {
    const headers = this.thead.querySelectorAll('th');
    const currentHeader = headers[columnIndex];

    // Update sort direction
    if (this.currentSort.column === columnIndex) {
      this.currentSort.direction = this.currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.currentSort.column = columnIndex;
      this.currentSort.direction = 'asc';
    }

    // Update header classes
    headers.forEach(h => {
      h.classList.remove('sort-asc', 'sort-desc');
    });

    currentHeader.classList.add(
      this.currentSort.direction === 'asc' ? 'sort-asc' : 'sort-desc'
    );

    // Get visible rows
    const visibleRows = Array.from(this.tbody.querySelectorAll('tr:not([style*="display: none"])'));

    // Sort rows
    visibleRows.sort((a, b) => {
      const aCell = a.cells[columnIndex];
      const bCell = b.cells[columnIndex];

      if (!aCell || !bCell) return 0;

      let aValue = aCell.textContent.trim();
      let bValue = bCell.textContent.trim();

      // Try to parse as number
      const aNum = parseFloat(aValue.replace(/[^\d.-]/g, ''));
      const bNum = parseFloat(bValue.replace(/[^\d.-]/g, ''));

      if (!isNaN(aNum) && !isNaN(bNum)) {
        return this.currentSort.direction === 'asc' ? aNum - bNum : bNum - aNum;
      }

      // Try to parse as date
      const aDate = new Date(aValue);
      const bDate = new Date(bValue);

      if (!isNaN(aDate.getTime()) && !isNaN(bDate.getTime())) {
        return this.currentSort.direction === 'asc' 
          ? aDate - bDate 
          : bDate - aDate;
      }

      // String comparison
      const result = aValue.localeCompare(bValue, 'ru', { numeric: true });
      return this.currentSort.direction === 'asc' ? result : -result;
    });

    // Rebuild tbody
    this.tbody.innerHTML = '';
    visibleRows.forEach(row => {
      this.tbody.appendChild(row);
      // Re-trigger animation
      row.style.animation = 'none';
      setTimeout(() => {
        row.style.animation = '';
      }, 10);
    });
  }

  applyFilters() {
    const searchTerm = this.options.searchInputId 
      ? document.getElementById(this.options.searchInputId)?.value.toLowerCase() 
      : '';

    const dateFrom = this.options.dateFromId 
      ? document.getElementById(this.options.dateFromId)?.value 
      : '';

    const dateTo = this.options.dateToId 
      ? document.getElementById(this.options.dateToId)?.value 
      : '';

    const statusFilter = this.options.statusFilterId 
      ? document.getElementById(this.options.statusFilterId)?.value 
      : '';

    let visibleCount = 0;

    this.originalRows.forEach(row => {
      let visible = true;

      // Search filter
      if (searchTerm && visible) {
        const text = row.textContent.toLowerCase();
        visible = text.includes(searchTerm);
      }

      // Status filter
      if (statusFilter && visible) {
        const statusCell = row.querySelector('.status-cell, [data-status]');
        if (statusCell) {
          const status = statusCell.textContent.toLowerCase();
          visible = status.includes(statusFilter.toLowerCase());
        }
      }

      // Date filter
      if ((dateFrom || dateTo) && visible) {
        const dateCell = row.querySelector('.date-cell, [data-date]');
        if (dateCell) {
          const cellDate = new Date(dateCell.getAttribute('data-date') || dateCell.textContent);
          
          if (dateFrom) {
            const fromDate = new Date(dateFrom);
            visible = visible && cellDate >= fromDate;
          }

          if (dateTo) {
            const toDate = new Date(dateTo);
            toDate.setHours(23, 59, 59, 999);
            visible = visible && cellDate <= toDate;
          }
        }
      }

      row.style.display = visible ? '' : 'none';
      if (visible) visibleCount++;
    });

    // Update count if element exists
    const countElement = document.getElementById('table-count');
    if (countElement) {
      countElement.textContent = `Показано: ${visibleCount} из ${this.originalRows.length}`;
    }

    // Re-sort if needed
    if (this.currentSort.column >= 0) {
      this.sortByColumn(this.currentSort.column);
    }
  }

  reset() {
    // Reset filters
    if (this.options.searchInputId) {
      const searchInput = document.getElementById(this.options.searchInputId);
      if (searchInput) searchInput.value = '';
    }

    if (this.options.dateFromId) {
      const dateFrom = document.getElementById(this.options.dateFromId);
      if (dateFrom) dateFrom.value = '';
    }

    if (this.options.dateToId) {
      const dateTo = document.getElementById(this.options.dateToId);
      if (dateTo) dateTo.value = '';
    }

    if (this.options.statusFilterId) {
      const statusFilter = document.getElementById(this.options.statusFilterId);
      if (statusFilter) statusFilter.value = '';
    }

    // Reset sort
    const headers = this.thead?.querySelectorAll('th');
    headers?.forEach(h => {
      h.classList.remove('sort-asc', 'sort-desc');
    });

    this.currentSort = { column: -1, direction: 'asc' };

    // Show all rows
    this.originalRows.forEach(row => {
      row.style.display = '';
    });

    // Update count
    const countElement = document.getElementById('table-count');
    if (countElement) {
      countElement.textContent = `Показано: ${this.originalRows.length} из ${this.originalRows.length}`;
    }
  }

  export(format = 'csv') {
    const visibleRows = Array.from(this.tbody.querySelectorAll('tr:not([style*="display: none"])'));
    const headers = Array.from(this.thead.querySelectorAll('th')).map(th => th.textContent.trim());

    if (format === 'csv') {
      let csv = headers.join(',') + '\n';
      
      visibleRows.forEach(row => {
        const cells = Array.from(row.cells).map(cell => {
          const text = cell.textContent.trim().replace(/"/g, '""');
          return `"${text}"`;
        });
        csv += cells.join(',') + '\n';
      });

      this.downloadFile(csv, 'table-export.csv', 'text/csv');
    } else if (format === 'json') {
      const data = visibleRows.map(row => {
        const obj = {};
        Array.from(row.cells).forEach((cell, index) => {
          obj[headers[index]] = cell.textContent.trim();
        });
        return obj;
      });

      const json = JSON.stringify(data, null, 2);
      this.downloadFile(json, 'table-export.json', 'application/json');
    }
  }

  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TableFilter;
}
