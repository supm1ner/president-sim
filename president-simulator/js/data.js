// ============================================================
// DATA — законы, предприятия, имена, события
// ============================================================

const LAWS = [
  { id: 'tax_cut',      name: 'Снижение налогов',          desc: 'Уменьшить налоги для бизнеса',          eco: +5,  app: +5,  cost: 100 },
  { id: 'pensions',     name: 'Повышение пенсий',           desc: 'Увеличить выплаты пенсионерам',          eco: -2,  app: +10, cost: 200 },
  { id: 'military',     name: 'Военная реформа',            desc: 'Укрепление армии',                       eco: +3,  app: -5,  cost: 150 },
  { id: 'eco_tax',      name: 'Экологический сбор',         desc: 'Налог на выбросы',                       eco: -3,  app: -2,  cost: 50  },
  { id: 'education',    name: 'Образовательная программа',  desc: 'Инвестиции в школы',                     eco: +1,  app: +8,  cost: 120 },
  { id: 'amnesty',      name: 'Коррупционная амнистия',     desc: 'Прощение коррупционерам',                eco: -5,  app: -15, cost: 0   },
  { id: 'sme',          name: 'Поддержка малого бизнеса',   desc: 'Гранты предпринимателям',                eco: +4,  app: +6,  cost: 180 },
  { id: 'roads',        name: 'Строительство дорог',        desc: 'Инфраструктурный проект',                eco: +2,  app: +4,  cost: 150 },
  { id: 'salaries',     name: 'Повышение зарплат',          desc: 'Увеличение окладов бюджетников',         eco: -1,  app: +12, cost: 250 },
  { id: 'anticorrupt',  name: 'Жёсткая антикоррупция',      desc: 'Аресты чиновников',                      eco: 0,   app: +20, cost: 100 },
  { id: 'visa',         name: 'Либерализация виз',          desc: 'Открытые границы',                       eco: +2,  app: -8,  cost: 50  },
  { id: 'protect',      name: 'Протекционизм',              desc: 'Защита местного производителя',          eco: +1,  app: +2,  cost: 80  },
  { id: 'privat',       name: 'Приватизация',               desc: 'Продажа госактивов',                     eco: +6,  app: -10, cost: 300 },
  { id: 'national',     name: 'Национализация',             desc: 'Возврат в госсобственность',             eco: -3,  app: +5,  cost: 200 },
  { id: 'digital',      name: 'Цифровизация госуслуг',      desc: 'Электронное правительство',              eco: +2,  app: +7,  cost: 120 },
  { id: 'space',        name: 'Космическая программа',      desc: 'Запуск спутников',                       eco: 0,   app: +15, cost: 400 },
  { id: 'olympics',     name: 'Олимпиада в стране',         desc: 'Спортивный праздник',                    eco: -5,  app: +25, cost: 500 },
  { id: 'tax_rich',     name: 'Повышение налогов',          desc: 'Увеличить налоги для богатых',           eco: +10, app: -20, cost: 50  },
  { id: 'cannabis',     name: 'Легализация марихуаны',      desc: 'Мягкие наркотики',                       eco: +8,  app: -30, cost: 10  },
  { id: 'dry_law',      name: 'Сухой закон',                desc: 'Запрет алкоголя',                        eco: -5,  app: -25, cost: 20  },
  { id: 'migration',    name: 'Миграционная реформа',       desc: 'Упрощение въезда',                       eco: +3,  app: -10, cost: 70  },
  { id: 'nuclear',      name: 'Ядерная программа',          desc: 'Разработка оружия',                      eco: +2,  app: -15, cost: 500 },
  { id: 'alliance',     name: 'Вступление в союз',          desc: 'Международный альянс',                   eco: +4,  app: +10, cost: 300 },
  { id: 'isolation',    name: 'Выход из союза',             desc: 'Изоляция',                               eco: -2,  app: -5,  cost: 100 },
  { id: 'it_support',   name: 'Господдержка IT',            desc: 'Развитие технологий',                    eco: +3,  app: +5,  cost: 150 },
  { id: 'plastic_ban',  name: 'Запрет пластика',            desc: 'Экологическая инициатива',               eco: -1,  app: +4,  cost: 80  },
  { id: 'medicine',     name: 'Медицинская реформа',        desc: 'Бесплатная медицина',                    eco: -2,  app: +15, cost: 300 },
  { id: 'tariffs',      name: 'Повышение пошлин',           desc: 'Защита рынка',                           eco: +2,  app: -3,  cost: 60  },
  { id: 'npp',          name: 'Строительство АЭС',          desc: 'Энергетика',                             eco: +4,  app: -5,  cost: 400 },
  { id: 'army_cut',     name: 'Сокращение армии',           desc: 'Мирные инициативы',                      eco: -2,  app: +8,  cost: 100 },
  { id: 'army_grow',    name: 'Увеличение армии',           desc: 'Милитаризация',                          eco: +1,  app: -3,  cost: 200 },
  { id: 'jobs',         name: 'Борьба с безработицей',      desc: 'Создание рабочих мест',                  eco: +3,  app: +10, cost: 220 },
];

const ENTERPRISES = [
  { id: 'farm',    name: 'Маленькая ферма',  cost: 200,  income: 30,  upkeep: 10,  icon: '🌾', desc: 'Выращивает овощи, небольшой доход' },
  { id: 'factory', name: 'Завод',            cost: 500,  income: 80,  upkeep: 30,  icon: '🏭', desc: 'Производит товары, хороший доход' },
  { id: 'npp',     name: 'АЭС',              cost: 1500, income: 300, upkeep: 100, icon: '⚛️', desc: 'Атомная электростанция, много энергии' },
  { id: 'gres',    name: 'ГРЭС',             cost: 1200, income: 250, upkeep: 80,  icon: '🔌', desc: 'Государственная районная электростанция' },
  { id: 'mine',    name: 'Шахта',            cost: 800,  income: 150, upkeep: 60,  icon: '⛏️', desc: 'Добыча угля' },
  { id: 'oil',     name: 'Нефтяная вышка',   cost: 1000, income: 200, upkeep: 70,  icon: '🛢️', desc: 'Добыча нефти' },
  { id: 'tech',    name: 'Технопарк',        cost: 900,  income: 180, upkeep: 50,  icon: '💻', desc: 'IT-кластер' },
  { id: 'sawmill', name: 'Лесопилка',        cost: 300,  income: 50,  upkeep: 15,  icon: '🪵', desc: 'Переработка древесины' },
];

const MINISTER_NAMES = ['Иванов','Петров','Сидоров','Кузнецов','Смирнов','Михайлов','Борисов','Волков','Соколов','Лебедев','Козлов','Новиков','Морозов'];
const MINISTER_POSTS = ['Премьер-министр','Минфин','Минобороны','МИД','МВД','Минздрав','Минобр','Минэк'];
const MINISTER_AVATARS = ['👨‍💼','👩‍💼','🧑‍💼','👨‍⚖️','👩‍⚖️','🧑‍⚖️'];

const RANDOM_EVENTS = [
  { name: 'Урожайный год',         desc: 'Экономика растёт',                    type: 'success', apply: s => { s.economy = clamp(s.economy + 5); } },
  { name: 'Засуха',                desc: 'Экономика падает',                    type: 'danger',  apply: s => { s.economy = clamp(s.economy - 5); } },
  { name: 'Скандал в прессе',      desc: 'Рейтинг снижается',                   type: 'danger',  apply: s => { s.approval = clamp(s.approval - 5); } },
  { name: 'Спортивная победа',     desc: 'Рейтинг растёт',                      type: 'success', apply: s => { s.approval = clamp(s.approval + 5); } },
  { name: 'Иностранные инвестиции',desc: '+150 в казну',                         type: 'success', apply: s => { s.treasury += 150; } },
  { name: 'Коррупция',             desc: 'Министры теряют лояльность',           type: 'warning', apply: (s, ms) => ms.forEach(m => m.loyalty = clamp(m.loyalty - 10)) },
  { name: 'Технологический прорыв',desc: 'Экономика +4',                         type: 'success', apply: s => { s.economy = clamp(s.economy + 4); } },
  { name: 'Эпидемия',              desc: 'Экономика -3, рейтинг -5',             type: 'danger',  apply: s => { s.economy = clamp(s.economy - 3); s.approval = clamp(s.approval - 5); } },
  { name: 'Теракт',                desc: 'Рейтинг -10',                          type: 'danger',  apply: s => { s.approval = clamp(s.approval - 10); } },
  { name: 'Новое месторождение',   desc: 'Казна +250',                           type: 'success', apply: s => { s.treasury += 250; } },
  { name: 'Забастовка',            desc: 'Экономика -2, рейтинг -2',             type: 'warning', apply: s => { s.economy = clamp(s.economy - 2); s.approval = clamp(s.approval - 2); } },
  { name: 'Успешные переговоры',   desc: 'Рейтинг +5',                           type: 'success', apply: s => { s.approval = clamp(s.approval + 5); } },
  { name: 'Коррупционный скандал', desc: 'Лояльность всех министров падает',     type: 'danger',  apply: (s, ms) => ms.forEach(m => m.loyalty = clamp(m.loyalty - 15)) },
  { name: 'Природная катастрофа',  desc: 'Казна -100, рейтинг -5',              type: 'danger',  apply: s => { s.treasury = Math.max(0, s.treasury - 100); s.approval = clamp(s.approval - 5); } },
  { name: 'Туристический бум',     desc: 'Казна +80, рейтинг +3',               type: 'success', apply: s => { s.treasury += 80; s.approval = clamp(s.approval + 3); } },
  { name: 'Биржевой кризис',       desc: 'Экономика -8',                         type: 'danger',  apply: s => { s.economy = clamp(s.economy - 8); } },
  { name: 'Рост экспорта',         desc: 'Казна +120, экономика +2',             type: 'success', apply: s => { s.treasury += 120; s.economy = clamp(s.economy + 2); } },
];

function clamp(v, min = 0, max = 100) { return Math.max(min, Math.min(max, v)); }
