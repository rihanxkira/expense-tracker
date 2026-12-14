import React, { useMemo, useState } from 'react';

const CATEGORIES = ['Food & Drink', 'Transport', 'Shopping', 'Housing', 'Health', 'Entertainment', 'Salary', 'Freelance', 'Other'];
const EXPENSE_COLORS = ['#b2d878', '#f2b28f', '#a8b8ec', '#e4cf78', '#d2a7d8', '#81c5ba', '#e59099', '#9cabb2', '#d4a985'];
const STORAGE_KEY = 'ledger-transactions-v1';

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function makeSamples() {
  const today = new Date();
  const date = (daysAgo) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo);
    return localDate(d);
  };
  return [
    { id: 'sample-1', title: 'Monthly salary', category: 'Salary', type: 'income', amount: 4250, date: date(2) },
    { id: 'sample-2', title: 'Weekly groceries', category: 'Food & Drink', type: 'expense', amount: 86.4, date: date(1) },
    { id: 'sample-3', title: 'Metro card', category: 'Transport', type: 'expense', amount: 32, date: date(2) },
    { id: 'sample-4', title: 'Coffee with Maya', category: 'Food & Drink', type: 'expense', amount: 14.5, date: date(3) },
    { id: 'sample-5', title: 'Freelance project', category: 'Freelance', type: 'income', amount: 680, date: date(5) },
    { id: 'sample-6', title: 'New running shoes', category: 'Shopping', type: 'expense', amount: 124.99, date: date(6) },
    { id: 'sample-7', title: 'Electricity bill', category: 'Housing', type: 'expense', amount: 74.2, date: date(9) },
    { id: 'sample-8', title: 'Dinner out', category: 'Food & Drink', type: 'expense', amount: 48, date: date(12) },
  ];
}

function readTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return makeSamples();
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error('Stored transactions are not a list.');
    return parsed;
  } catch (error) {
    console.error('Could not load saved transactions.', error);
    return makeSamples();
  }
}

function money(value, compact = false) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: compact ? 0 : 2,
  }).format(value);
}

function monthKey(date) {
  return date.slice(0, 7);
}

function monthLabel(value, options = { month: 'long', year: 'numeric' }) {
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', options).format(new Date(year, month - 1, 1));
}

function dateLabel(value) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(`${value}T12:00:00`));
}

function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    wallet: <><path d="M4 6.5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13" /><path d="M21 12h-5a2 2 0 0 0 0 4h5" /><path d="M16 14h.01" /></>,
    chart: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.9Z" transform="translate(-1 -1)" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    arrowUp: <><path d="m7 14 5-5 5 5" /><path d="M12 19V9" /></>,
    arrowDown: <><path d="m7 10 5 5 5-5" /><path d="M12 5v10" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></>,
    filter: <><path d="M4 6h16M7 12h10m-7 6h4" /><circle cx="8" cy="6" r="1.5" /><circle cx="15" cy="12" r="1.5" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function SummaryCard({ label, value, note, icon, variant, trend }) {
  return (
    <article className={`summary-card ${variant}`}>
      <div className="summary-top">
        <span className="summary-label">{label}</span>
        <span className={`summary-icon ${variant}`}><Icon name={icon} size={18} /></span>
      </div>
      <strong className="summary-value">{typeof value === 'number' ? money(value) : value}</strong>
      <div className="summary-note">
        {trend && <span className="trend-pill">{trend}</span>}
        <span>{note}</span>
      </div>
    </article>
  );
}

function DonutChart({ data, total }) {
  if (!total) return <div className="chart-empty">No expenses in this month yet.</div>;
  let offset = 0;
  const segments = data.map((item, index) => {
    const length = (item.amount / total) * 100;
    const segment = { ...item, color: EXPENSE_COLORS[index % EXPENSE_COLORS.length], offset, length };
    offset += length;
    return segment;
  });
  return (
    <div className="donut-wrap">
      <div className="donut-chart">
        <svg viewBox="0 0 120 120" role="img" aria-label="Expenses by category">
          <circle cx="60" cy="60" r="46" fill="none" stroke="#edf0e9" strokeWidth="15" />
          {segments.map((segment) => (
            <circle key={segment.category} cx="60" cy="60" r="46" fill="none" stroke={segment.color} strokeWidth="15"
              strokeDasharray={`${segment.length} ${100 - segment.length}`} strokeDashoffset={-segment.offset}
              pathLength="100" transform="rotate(-90 60 60)" />
          ))}
        </svg>
        <div className="donut-center"><strong>{money(total, true)}</strong><span>spent</span></div>
      </div>
      <div className="legend">
        {segments.slice(0, 5).map((segment) => (
          <div className="legend-row" key={segment.category}>
            <span className="legend-dot" style={{ background: segment.color }} />
            <span className="legend-name">{segment.category}</span>
            <strong>{Math.round((segment.amount / total) * 100)}%</strong>
          </div>
        ))}
        {segments.length > 5 && <div className="legend-more">+ {segments.length - 5} more categories</div>}
      </div>
    </div>
  );
}

function BarChart({ transactions }) {
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const key = monthKey(localDate(date));
    const values = transactions.filter((item) => monthKey(item.date) === key);
    return {
      label: monthLabel(key, { month: 'short' }),
      income: values.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0),
      expense: values.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0),
    };
  });
  const max = Math.max(...months.flatMap((item) => [item.income, item.expense]), 100);
  const chartHeight = 142;
  return (
    <div className="bar-chart">
      <div className="bar-axis">
        {[1, 0.5, 0].map((fraction) => <div className="axis-line" key={fraction}><span>{fraction === 0 ? '$0' : money(max * fraction, true)}</span><i /></div>)}
      </div>
      <div className="bar-columns">
        {months.map((item) => (
          <div className="bar-group" key={item.label}>
            <div className="bar-pair" style={{ height: chartHeight }}>
              <span className="bar income-bar" style={{ height: `${Math.max((item.income / max) * 100, item.income ? 3 : 0)}%` }} title={`Income ${money(item.income)}`} />
              <span className="bar expense-bar" style={{ height: `${Math.max((item.expense / max) * 100, item.expense ? 3 : 0)}%` }} title={`Expenses ${money(item.expense)}`} />
            </div>
            <span className="bar-month">{item.label}</span>
          </div>
        ))}
      </div>
      <div className="chart-legend"><span><i className="legend-swatch income-swatch" />Income</span><span><i className="legend-swatch expense-swatch" />Expenses</span></div>
    </div>
  );
}

function LineChart({ transactions, selectedMonth }) {
  const [year, month] = selectedMonth.split('-').map(Number);
  const days = new Date(year, month, 0).getDate();
  const daily = Array.from({ length: days }, (_, index) => transactions
    .filter((item) => item.type === 'expense' && item.date === `${selectedMonth}-${String(index + 1).padStart(2, '0')}`)
    .reduce((sum, item) => sum + item.amount, 0));
  const max = Math.max(...daily, 20);
  const points = daily.map((amount, index) => `${(index / Math.max(days - 1, 1)) * 100},${82 - (amount / max) * 68}`).join(' ');
  const area = `0,82 ${points} 100,82`;
  const labels = [1, Math.ceil(days / 4), Math.ceil(days / 2), Math.ceil((days * 3) / 4), days];
  return (
    <div className="line-chart">
      <div className="line-y-labels"><span>{money(max, true)}</span><span>{money(max / 2, true)}</span><span>$0</span></div>
      <svg viewBox="0 0 100 90" preserveAspectRatio="none" role="img" aria-label={`Daily expenses for ${monthLabel(selectedMonth)}`}>
        <defs><linearGradient id="lineFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#92bb62" stopOpacity=".25" /><stop offset="100%" stopColor="#92bb62" stopOpacity="0" /></linearGradient></defs>
        {[14, 48, 82].map((y) => <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#e9ede5" strokeDasharray="1.5 2" vectorEffect="non-scaling-stroke" />)}
        <polygon points={area} fill="url(#lineFill)" />
        <polyline points={points} fill="none" stroke="#789d4c" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="line-x-labels">{labels.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
    </div>
  );
}

function App() {
  const [transactions, setTransactions] = useState(readTransactions);
  const [selectedMonth, setSelectedMonth] = useState(monthKey(localDate()));
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All categories');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', type: 'expense', category: 'Food & Drink', date: localDate() });
  const [formError, setFormError] = useState('');
  const [storageError, setStorageError] = useState('');

  const persist = (next) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setTransactions(next);
      setStorageError('');
    } catch (error) {
      console.error('Could not save transactions.', error);
      setStorageError('Could not save your changes. Check available browser storage and try again.');
    }
  };

  const monthTransactions = useMemo(
    () => transactions.filter((item) => monthKey(item.date) === selectedMonth),
    [transactions, selectedMonth],
  );
  const totalIncome = monthTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = monthTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpenses;
  const categoryTotals = useMemo(() => {
    const totals = new Map();
    monthTransactions.filter((item) => item.type === 'expense').forEach((item) => {
      totals.set(item.category, (totals.get(item.category) || 0) + item.amount);
    });
    return [...totals.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  }, [monthTransactions]);

  const filteredTransactions = useMemo(() => transactions
    .filter((item) => monthKey(item.date) === selectedMonth)
    .filter((item) => categoryFilter === 'All categories' || item.category === categoryFilter)
    .filter((item) => typeFilter === 'All types' || item.type === typeFilter)
    .filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)), [transactions, selectedMonth, categoryFilter, typeFilter, search]);

  const changeMonth = (amount) => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const next = new Date(year, month - 1 + amount, 1);
    setSelectedMonth(monthKey(localDate(next)));
  };

  const addTransaction = (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !form.date || !Number.isFinite(amount) || amount <= 0) {
      setFormError('Add a description, a valid date, and an amount greater than zero.');
      return;
    }
    const next = [{ ...form, title: form.title.trim(), amount, id: crypto.randomUUID() }, ...transactions];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error('Could not save transactions.', error);
      setFormError('Your browser could not save this transaction. Check available storage and try again.');
      return;
    }
    setTransactions(next);
    setStorageError('');
    setForm({ title: '', amount: '', type: 'expense', category: 'Food & Drink', date: localDate() });
    setFormError('');
    setShowForm(false);
    setSelectedMonth(monthKey(form.date));
  };

  const deleteTransaction = (id) => persist(transactions.filter((item) => item.id !== id));

  const exportCsv = () => {
    const rows = [['Date', 'Description', 'Type', 'Category', 'Amount'], ...filteredTransactions.map((item) => [item.date, item.title, item.type, item.category, item.amount.toFixed(2)])];
    const csv = rows.map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `ledger-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Ledger home"><span className="brand-mark"><span /></span><span>ledger<span className="brand-period">.</span></span></a>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#overview"><Icon name="grid" /><span>Overview</span></a>
          <a className="nav-item" href="#transactions"><Icon name="wallet" /><span>Transactions</span><span className="nav-count">{transactions.length}</span></a>
          <a className="nav-item" href="#insights"><Icon name="chart" /><span>Insights</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-spark">✳</span>
            <strong>Small steps add up.</strong>
            <p>Every dollar tracked is a step toward your goals.</p>
            <div className="tip-progress"><span /></div>
            <span className="tip-caption">YOU'RE BUILDING GREAT HABITS</span>
          </div>
          <button className="profile-button" type="button" aria-label="Account settings">
            <span className="avatar">J</span><span className="profile-copy"><strong>Jamie Parker</strong><small>Personal account</small></span><Icon name="settings" size={17} />
          </button>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={14} /><strong>Overview</strong></div>
          <div className="topbar-actions"><span className="today-label">{new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date())}</span><button className="avatar small-avatar" type="button" aria-label="Jamie Parker account">J</button></div>
        </header>

        <div className="page-content">
          {storageError && <p className="storage-alert" role="alert">{storageError}</p>}
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR MONEY, IN FOCUS</div><h1>Good afternoon, Jamie <span className="wave">✳</span></h1><p className="welcome-subtitle">Here's what's happening with your finances.</p></div>
            <div className="month-picker">
              <button type="button" className="month-arrow" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
              <label><span className="sr-only">Select month</span><input type="month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} /></label>
              <button type="button" className="month-arrow" onClick={() => changeMonth(1)} aria-label="Next month">›</button>
            </div>
          </section>

          <section className="summary-grid" aria-label="Monthly summary">
            <SummaryCard label="Total balance" value={balance} note={`${monthLabel(selectedMonth)} · income minus expenses`} icon="wallet" variant="balance-card" />
            <SummaryCard label="Total income" value={totalIncome} note="Money in this month" icon="arrowDown" variant="income-card" trend="↗  Income" />
            <SummaryCard label="Total expenses" value={totalExpenses} note="Money out this month" icon="arrowUp" variant="expense-card" trend="↘  Expenses" />
            <SummaryCard label="Savings rate" value={totalIncome ? `${Math.max(0, Math.round((balance / totalIncome) * 100))}%` : '—'} note={totalIncome ? 'Of your monthly income' : 'Add income to calculate'} icon="chart" variant="savings-card" />
          </section>

          <section className="charts-grid" id="insights">
            <article className="panel category-panel">
              <div className="panel-heading"><div><h2>Spending by category</h2><p>Where your money went this month</p></div><button className="subtle-select" type="button" aria-label="Showing expenses">This month <span>⌄</span></button></div>
              <DonutChart data={categoryTotals} total={totalExpenses} />
            </article>
            <article className="panel bar-panel">
              <div className="panel-heading"><div><h2>Income vs expenses</h2><p>A six-month overview</p></div><span className="chart-menu" aria-hidden="true">···</span></div>
              <BarChart transactions={transactions} />
            </article>
            <article className="panel trend-panel">
              <div className="panel-heading"><div><h2>Spending trend</h2><p>Daily expenses · {monthLabel(selectedMonth)}</p></div><span className="trend-unit">DAILY</span></div>
              <LineChart transactions={monthTransactions} selectedMonth={selectedMonth} />
            </article>
          </section>

          <section className="panel transactions-panel" id="transactions">
            <div className="transactions-heading">
              <div><div className="title-line"><h2>Recent transactions</h2><span className="transaction-count">{filteredTransactions.length}</span></div><p>Your income and expenses at a glance</p></div>
              <div className="transaction-actions">
                <button className="button button-outline" type="button" onClick={exportCsv}><Icon name="download" size={16} /><span>Export CSV</span></button>
                <button className="button button-primary" type="button" onClick={() => { setFormError(''); setShowForm(true); }}><Icon name="plus" size={17} /><span>Add transaction</span></button>
              </div>
            </div>
            <div className="filters-row">
              <label className="search-field"><Icon name="search" size={17} /><input type="search" placeholder="Search transactions..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
              <label className="filter-field"><Icon name="filter" size={16} /><span className="sr-only">Filter by category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="filter-field type-filter"><span className="sr-only">Filter by type</span><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="All types">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select></label>
            </div>
            <div className="table-scroll">
              <table>
                <thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>TYPE</th><th className="amount-heading">AMOUNT</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {filteredTransactions.map((item) => (
                    <tr key={item.id}>
                      <td><div className="transaction-name"><span className={`transaction-icon ${item.type}`}>{item.type === 'income' ? <Icon name="arrowDown" size={17} /> : <Icon name="arrowUp" size={17} />}</span><strong>{item.title}</strong></div></td>
                      <td><span className="category-chip"><i className={`category-dot dot-${CATEGORIES.indexOf(item.category)}`} />{item.category}</span></td>
                      <td className="date-cell">{dateLabel(item.date)}</td>
                      <td><span className={`type-pill ${item.type}`}>{item.type === 'income' ? 'Income' : 'Expense'}</span></td>
                      <td className={`amount-cell ${item.type}`}>{item.type === 'income' ? '+' : '−'}{money(item.amount)}</td>
                      <td className="delete-cell"><button type="button" onClick={() => deleteTransaction(item.id)} className="delete-button" aria-label={`Delete ${item.title}`}><Icon name="trash" size={16} /></button></td>
                    </tr>
                  ))}
                  {!filteredTransactions.length && <tr><td className="empty-row" colSpan="6"><span className="empty-icon"><Icon name="search" size={21} /></span><strong>No transactions found</strong><span>Try adjusting your filters or add a new transaction.</span></td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing <strong>{filteredTransactions.length}</strong> transaction{filteredTransactions.length === 1 ? '' : 's'} for {monthLabel(selectedMonth)}</span><button type="button" className="footer-link" onClick={() => { setSearch(''); setCategoryFilter('All categories'); setTypeFilter('All types'); }}>Clear filters <Icon name="chevron" size={14} /></button></div>
          </section>
          <footer className="page-footer"><span>Made for a little more financial clarity.</span><span>All data stays on this device <i className="privacy-dot" /></span></footer>
        </div>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}>
        <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-heading"><div><span className="eyebrow">KEEP YOUR LEDGER UP TO DATE</span><h2 id="modal-title">Add a transaction</h2></div><button type="button" className="close-button" onClick={() => setShowForm(false)} aria-label="Close dialog"><Icon name="close" size={20} /></button></div>
          <form onSubmit={addTransaction}>
            <div className="form-type-toggle" role="group" aria-label="Transaction type"><button type="button" className={form.type === 'expense' ? 'selected expense' : ''} onClick={() => setForm({ ...form, type: 'expense', category: 'Food & Drink' })}><Icon name="arrowUp" size={16} />Expense</button><button type="button" className={form.type === 'income' ? 'selected income' : ''} onClick={() => setForm({ ...form, type: 'income', category: 'Salary' })}><Icon name="arrowDown" size={16} />Income</button></div>
            <label className="form-label">Description<input autoFocus type="text" placeholder="e.g. Weekly groceries" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength="80" /></label>
            <div className="form-two-col"><label className="form-label">Amount<input type="number" placeholder="0.00" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label><label className="form-label">Date<input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label></div>
            <label className="form-label">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{CATEGORIES.filter((category) => form.type === 'income' ? ['Salary', 'Freelance', 'Other'].includes(category) : !['Salary', 'Freelance'].includes(category)).map((category) => <option key={category}>{category}</option>)}</select></label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="button button-primary"><Icon name="plus" size={16} />Save transaction</button></div>
          </form>
        </section>
      </div>}
    </div>
  );
}

export default App;
