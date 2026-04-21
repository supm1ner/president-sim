export const RANDOM_EVENTS = [
  { id: 'harvest',    name: 'Урожайный год',          desc: 'Хороший урожай поднял экономику.',           type: 'good',    apply: s => { s.economy = c(s.economy + 5); } },
  { id: 'drought',    name: 'Засуха',                  desc: 'Неурожай ударил по экономике.',              type: 'bad',     apply: s => { s.economy = c(s.economy - 5); } },
  { id: 'scandal',    name: 'Скандал в прессе',        desc: 'Журналисты раскопали компромат.',            type: 'bad',     apply: s => { s.approval = c(s.approval - 7); } },
  { id: 'sport',      name: 'Спортивная победа',       desc: 'Наши победили на чемпионате мира!',          type: 'good',    apply: s => { s.approval = c(s.approval + 6); } },
  { id: 'invest',     name: 'Иностранные инвестиции',  desc: 'Крупная компания открыла офис в стране.',    type: 'good',    apply: s => { s.treasury += 200; s.economy = c(s.economy + 2); } },
  { id: 'corrupt',    name: 'Коррупционный скандал',   desc: 'Министры попались на взятках.',              type: 'bad',     apply: (s, ms) => { s.approval = c(s.approval - 8); ms.forEach(m => m.loyalty = c(m.loyalty - 12)); } },
  { id: 'tech',       name: 'Технологический прорыв',  desc: 'Учёные совершили открытие.',                 type: 'good',    apply: s => { s.economy = c(s.economy + 4); s.approval = c(s.approval + 3); } },
  { id: 'epidemic',   name: 'Эпидемия',                desc: 'Болезнь распространяется по стране.',        type: 'bad',     apply: s => { s.economy = c(s.economy - 4); s.approval = c(s.approval - 6); s.treasury -= 80; } },
  { id: 'terror',     name: 'Теракт',                  desc: 'Взрыв в столице. Народ в панике.',           type: 'bad',     apply: s => { s.approval = c(s.approval - 10); s.opposition = c(s.opposition + 8); } },
  { id: 'oil_find',   name: 'Новое месторождение',     desc: 'Геологи нашли нефть!',                       type: 'good',    apply: s => { s.treasury += 300; } },
  { id: 'strike',     name: 'Забастовка',              desc: 'Рабочие вышли на улицы.',                    type: 'bad',     apply: s => { s.economy = c(s.economy - 3); s.approval = c(s.approval - 4); s.opposition = c(s.opposition + 5); } },
  { id: 'diplomacy',  name: 'Дипломатический успех',   desc: 'Подписан выгодный договор.',                 type: 'good',    apply: s => { s.approval = c(s.approval + 5); s.treasury += 100; } },
  { id: 'disaster',   name: 'Природная катастрофа',    desc: 'Наводнение разрушило инфраструктуру.',       type: 'bad',     apply: s => { s.treasury -= 150; s.approval = c(s.approval - 5); } },
  { id: 'tourism',    name: 'Туристический бум',       desc: 'Туристы едут со всего мира.',                type: 'good',    apply: s => { s.treasury += 100; s.approval = c(s.approval + 3); } },
  { id: 'crisis',     name: 'Мировой кризис',          desc: 'Глобальная рецессия ударила по экономике.',  type: 'bad',     apply: s => { s.economy = c(s.economy - 8); s.treasury -= 100; } },
  { id: 'export',     name: 'Рост экспорта',           desc: 'Наши товары пользуются спросом за рубежом.', type: 'good',    apply: s => { s.treasury += 150; s.economy = c(s.economy + 3); } },
  { id: 'resign',     name: 'Отставка министра',       desc: 'Один из министров покинул пост.',            type: 'neutral', apply: (s, ms) => { if (ms.length > 1) ms.splice(Math.floor(Math.random() * ms.length), 1); } },
  { id: 'rally',      name: 'Митинг поддержки',        desc: 'Граждане вышли поддержать президента.',      type: 'good',    apply: s => { s.approval = c(s.approval + 8); s.opposition = c(s.opposition - 5); } },
];

function c(v, min = 0, max = 100) { return Math.max(min, Math.min(max, v)); }
