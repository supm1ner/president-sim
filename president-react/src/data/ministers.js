export const MINISTER_NAMES = [
  'Иванов','Петров','Сидоров','Кузнецов','Смирнов',
  'Михайлов','Борисов','Волков','Соколов','Лебедев',
  'Козлов','Новиков','Морозов','Попов','Фёдоров',
];

export const MINISTER_POSTS = [
  { id: 'pm',      title: 'Премьер-министр', icon: '👑' },
  { id: 'finance', title: 'Министр финансов', icon: '💰' },
  { id: 'defense', title: 'Министр обороны',  icon: '⚔️' },
  { id: 'foreign', title: 'МИД',              icon: '🌍' },
  { id: 'interior',title: 'МВД',              icon: '🚔' },
  { id: 'health',  title: 'Минздрав',         icon: '🏥' },
  { id: 'edu',     title: 'Минобр',           icon: '📚' },
  { id: 'economy', title: 'Минэкономики',     icon: '📈' },
];

export function createMinister(postIdx) {
  const post = MINISTER_POSTS[postIdx % MINISTER_POSTS.length];
  return {
    id: Math.random().toString(36).slice(2),
    name: MINISTER_NAMES[Math.floor(Math.random() * MINISTER_NAMES.length)],
    postId: post.id,
    postTitle: post.title,
    postIcon: post.icon,
    loyalty: 30 + Math.floor(Math.random() * 60),
    competence: 30 + Math.floor(Math.random() * 60),
  };
}

export function ministerAdvice(minister, situation) {
  if (minister.competence > 70)
    return `Рекомендую действовать решительно — ситуация "${situation}" под контролем.`;
  if (minister.competence > 40)
    return `Ситуация "${situation}" требует осторожности. Нужно обдумать.`;
  return `Я затрудняюсь дать совет по ситуации "${situation}".`;
}
