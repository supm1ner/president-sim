import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { LAWS, LAW_TAGS } from '../../data/laws';

export function LawsTab() {
  const { gameState, adoptLaw, selectedLawId, selectLaw } = useGameStore();
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState('all');
  const [toast, setToast] = useState(null);

  const adopted = gameState.adoptedLaws;

  const filtered = LAWS.filter(l => {
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.desc.toLowerCase().includes(search.toLowerCase());
    const matchTag = filterTag === 'all' || l.tag === filterTag;
    return matchSearch && matchTag;
  });

  const handleAdopt = (lawId) => {
    const res = adoptLaw(lawId);
    if (!res.ok) {
      setToast({ msg: res.msg, type: 'error' });
      setTimeout(() => setToast(null), 3000);
    } else {
      setToast({ msg: 'Закон принят!', type: 'success' });
      setTimeout(() => setToast(null), 2000);
    }
  };

  const selectedLaw = selectedLawId ? LAWS.find(l => l.id === selectedLawId) : null;

  return (
    <div className="laws-tab">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div className="laws-layout">
        {/* Список */}
        <div className="card laws-list-card">
          <div className="laws-filters">
            <input
              className="search-input"
              placeholder="🔍 Поиск..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <div className="tag-filters">
              <button className={`tag-btn ${filterTag === 'all' ? 'active' : ''}`} onClick={() => setFilterTag('all')}>Все</button>
              {Object.entries(LAW_TAGS).map(([key, t]) => (
                <button
                  key={key}
                  className={`tag-btn ${filterTag === key ? 'active' : ''}`}
                  style={filterTag === key ? { background: t.color, color: '#000' } : {}}
                  onClick={() => setFilterTag(key)}
                >{t.label}</button>
              ))}
            </div>
          </div>

          <div className="laws-list">
            {filtered.map(law => {
              const isAdopted = adopted.includes(law.id);
              const isSelected = selectedLawId === law.id;
              const tagInfo = LAW_TAGS[law.tag];
              return (
                <div
                  key={law.id}
                  className={`law-card ${isAdopted ? 'adopted' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => selectLaw(isSelected ? null : law.id)}
                >
                  <div className="law-card-top">
                    <span className="law-icon">{law.icon}</span>
                    <div className="law-card-info">
                      <span className="law-name">{law.name}</span>
                      <span className="law-desc">{law.desc}</span>
                    </div>
                    {isAdopted && <span className="adopted-badge">✅</span>}
                  </div>
                  <div className="law-card-stats">
                    <span className="law-tag" style={{ background: tagInfo?.color + '22', color: tagInfo?.color }}>{tagInfo?.label}</span>
                    <span className="law-stat cost">💰 {law.cost}$</span>
                    <span className={`law-stat ${law.eco >= 0 ? 'pos' : 'neg'}`}>📈 {law.eco >= 0 ? '+' : ''}{law.eco}</span>
                    <span className={`law-stat ${law.app >= 0 ? 'pos' : 'neg'}`}>📊 {law.app >= 0 ? '+' : ''}{law.app}</span>
                  </div>
                  {!isAdopted && isSelected && (
                    <button className="btn btn-primary btn-sm law-adopt-btn" onClick={e => { e.stopPropagation(); handleAdopt(law.id); }}>
                      ✅ Принять закон
                    </button>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && <div className="empty-state">Ничего не найдено</div>}
          </div>
        </div>

        {/* Принятые */}
        <div className="card adopted-laws-card">
          <h3 className="card-title">✅ Принятые законы <span className="card-title-meta">({adopted.length})</span></h3>
          {adopted.length === 0 ? (
            <div className="empty-state">Нет принятых законов</div>
          ) : (
            <div className="adopted-list">
              {adopted.map(id => {
                const law = LAWS.find(l => l.id === id);
                if (!law) return null;
                return (
                  <div key={id} className="adopted-item">
                    <span>{law.icon} {law.name}</span>
                    <div className="adopted-effects">
                      <span className={law.eco >= 0 ? 'pos' : 'neg'}>{law.eco >= 0 ? '+' : ''}{law.eco}/мес</span>
                      <span className={law.app >= 0 ? 'pos' : 'neg'}>{law.app >= 0 ? '+' : ''}{law.app}/мес</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {adopted.length > 0 && (
            <div className="adopted-total">
              <span>Суммарный эффект:</span>
              <div>
                {(() => {
                  const totalEco = adopted.reduce((s, id) => s + (LAWS.find(l => l.id === id)?.eco || 0), 0);
                  const totalApp = adopted.reduce((s, id) => s + (LAWS.find(l => l.id === id)?.app || 0), 0);
                  return <>
                    <span className={totalEco >= 0 ? 'pos' : 'neg'}>📈 {totalEco >= 0 ? '+' : ''}{totalEco}/мес</span>
                    {' '}
                    <span className={totalApp >= 0 ? 'pos' : 'neg'}>📊 {totalApp >= 0 ? '+' : ''}{totalApp}/мес</span>
                  </>;
                })()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
