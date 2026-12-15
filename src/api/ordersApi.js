// Заготовка под backend: «отправка» заявки. Сейчас это имитация ответа сервера.
// При подключении настоящего API здесь будет fetch('/api/orders', { method: 'POST', ... }).

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function submitOrder(payload) {
  await wait(900)
  if (!payload || !payload.customer) {
    throw new Error('Пустая заявка')
  }
  return { orderNumber: String(Date.now()).slice(-6) }
}
