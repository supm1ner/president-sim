export const ACHIEVEMENTS = [
  { id: 'first_law',    icon: '📜', name: 'Законодатель',      desc: 'Принять первый закон',                check: gs => gs.adoptedLaws.length >= 1 },
  { id: 'five_laws',    icon: '⚖️', name: 'Реформатор',        desc: 'Принять 5 законов',                   check: gs => gs.adoptedLaws.length >= 5 },
  { id: 'first_ent',    icon: '🏭', name: 'Строитель',         desc: 'Построить первое предприятие',        check: gs => gs.builtEnterprises.length >= 1 },
  { id: 'rich',         icon: '💰', name: 'Богатая казна',      desc: 'Накопить 5000$ в казне',              check: gs => gs.treasury >= 5000 },
  { id: 'popular',      icon: '🌟', name: 'Народный любимец',  desc: 'Рейтинг выше 80',                     check: gs => gs.approval >= 80 },
  { id: 'economist',    icon: '📈', name: 'Экономист',         desc: 'Экономика выше 80',                   check: gs => gs.economy >= 80 },
  { id: 'survivor',     icon: '🛡️', name: 'Выживший',          desc: 'Пережить 24 месяца',                  check: gs => gs.month >= 25 },
  { id: 'veteran',      icon: '🎖️', name: 'Ветеран',           desc: 'Пережить 48 месяцев',                 check: gs => gs.month >= 49 },
  { id: 'opposition',   icon: '⚔️', name: 'Железная рука',     desc: 'Снизить оппозицию до 10',             check: gs => gs.opposition <= 10 },
  { id: 'full_cabinet', icon: '👑', name: 'Полный кабинет',    desc: 'Иметь 8 министров одновременно',      check: gs => gs.ministers.length >= 8 },
  { id: 'jackpot',      icon: '🎰', name: 'Удача президента',  desc: 'Выиграть джекпот в слотах',           check: gs => gs.slotJackpot === true },
  { id: 'crisis_surv',  icon: '🔥', name: 'Антикризисный',     desc: 'Пережить 3 кризиса подряд',           check: gs => (gs.crisesWeathered || 0) >= 3 },
];
