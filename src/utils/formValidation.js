// Правила проверки формы заявки. Каждая функция возвращает текст ошибки
// или пустую строку, если значение корректно.

export const MAX_COMMENT = 300

export function validateName(value) {
  const name = value.trim()
  if (!name) return 'Введите имя'
  if (name.length < 2) return 'Имя должно содержать минимум 2 символа'
  if (!/^[A-Za-zА-Яа-яЁё\s'-]+$/.test(name)) return 'Имя может содержать только буквы, пробел и дефис'
  return ''
}

export function validateEmail(value) {
  const email = value.trim()
  if (!email) return 'Введите e-mail'
  const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  return looksValid && email.length <= 254 ? '' : 'Введите e-mail в формате name@example.ru'
}

export function validatePhone(value) {
  const phone = value.trim()
  if (!phone) return 'Введите телефон'
  if (!/^\+?[\d\s\-()]+$/.test(phone)) return 'Телефон может содержать только цифры, пробелы, скобки, + и дефис'
  const digits = phone.replace(/\D/g, '')
  const isRussian = digits.length === 11 && (digits[0] === '7' || digits[0] === '8')
  return isRussian || digits.length === 10 ? '' : 'Введите телефон полностью, например +7 900 000-00-00'
}

export function validateProduct(value, products) {
  if (!value) return 'Выберите букет'
  const product = products.find((item) => String(item.id) === String(value))
  if (!product) return 'Выберите букет из списка'
  return product.isAvailable ? '' : 'Этот букет сейчас недоступен'
}

export function validateQuantity(value) {
  const number = Number(value)
  if (value === '' || value === null) return 'Укажите количество'
  if (!Number.isInteger(number)) return 'Количество должно быть целым числом'
  if (number < 1 || number > 20) return 'Количество — от 1 до 20'
  return ''
}

export function validateComment(value) {
  return value.length <= MAX_COMMENT ? '' : `Комментарий не длиннее ${MAX_COMMENT} символов`
}

export function validateAgreement(value) {
  return value ? '' : 'Подтвердите согласие на обработку данных'
}

// Проверяет всю форму и возвращает объект { поле: 'текст ошибки' } только для ошибочных полей.
// requireProduct = false, когда состав заказа берётся из корзины.
export function validateOrderForm(form, { products, requireProduct }) {
  const checks = {
    name: validateName(form.name),
    email: validateEmail(form.email),
    phone: validatePhone(form.phone),
    comment: validateComment(form.comment),
    agreement: validateAgreement(form.agreement),
  }
  if (requireProduct) {
    checks.product = validateProduct(form.product, products)
    checks.quantity = validateQuantity(form.quantity)
  }

  const errors = {}
  for (const [field, message] of Object.entries(checks)) {
    if (message) errors[field] = message
  }
  return errors
}
