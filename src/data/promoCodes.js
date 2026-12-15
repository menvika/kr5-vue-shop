// Промокоды (учебные). minTotal — минимальная сумма корзины для применения.
export const promoCodes = {
  SPRING10: { type: 'percent', value: 10, minTotal: 0, label: 'Скидка 10%' },
  FLOWERS500: { type: 'fixed', value: 500, minTotal: 5000, label: 'Скидка 500 руб.' },
}
