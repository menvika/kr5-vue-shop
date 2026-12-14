export function validateOrder(form, validSelection) {
  const errors = {}
  const name = form.name.trim()
  if (!/^\p{L}+(?:[ -]\p{L}+)*$/u.test(name) || name.length < 2)
    errors.name = 'Введите имя из двух или более букв.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = 'Введите e-mail в формате name@example.ru.'
  const digits = form.phone.replace(/\D/g, '')
  if (!/^\+?[\d\s()-]+$/.test(form.phone.trim()) || !/^(?:[78])?\d{10}$/.test(digits))
    errors.phone = 'Введите 10 цифр или 11 цифр с 7 или 8 в начале.'
  if (!validSelection) errors.selection = 'Выберите букет или заказ из корзины.'
  if (form.comment.length > 300) errors.comment = 'Сократите комментарий до 300 символов.'
  if (!form.consent) errors.consent = 'Подтвердите согласие на обработку данных.'
  return errors
}

export function submitOrder() {
  return new Promise(resolve => setTimeout(resolve, 650))
}
