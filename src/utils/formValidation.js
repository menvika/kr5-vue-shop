// Правила проверки форм (заявка и обратная связь). Каждая функция возвращает текст ошибки
// или пустую строку, если значение корректно.

export const MAX_COMMENT = 300

export function validateName(value) {
  const name = value.trim()
  if (!name) return 'Введите имя'
  if (name.length < 2) return 'Имя должно содержать минимум 2 символа'
  if (!/^[A-Za-zА-Яа-яЁё\s'-]+$/.test(name)) return 'Имя может содержать только буквы, пробел и дефис'
  return ''
}

// В заявке e-mail необязателен (required: false), в форме обратной связи — обязателен.
export function validateEmail(value, { required = true } = {}) {
  const email = value.trim()
  if (!email) return required ? 'Введите e-mail' : ''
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

// Дата не раньше сегодняшнего дня (значение вида «2026-12-20» из <input type="date">)
export function validateDate(value, { required = true, requiredMessage = 'Выберите дату доставки', pastMessage = 'Дата доставки не может быть в прошлом' } = {}) {
  if (!value) return required ? requiredMessage : ''
  const picked = new Date(`${value}T00:00:00`)
  if (Number.isNaN(picked.getTime())) return 'Выберите корректную дату'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return picked < today ? pastMessage : ''
}

// Сегодняшняя дата в формате «ГГГГ-ММ-ДД» — для атрибута min у поля даты
export function todayIso() {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
}

export function validateAddress(value) {
  const address = value.trim()
  if (!address) return 'Укажите адрес доставки'
  return address.length >= 5 ? '' : 'Укажите адрес подробнее: город, улица, дом'
}

export function validateComment(value) {
  return value.length <= MAX_COMMENT ? '' : `Комментарий не длиннее ${MAX_COMMENT} символов`
}

export function validateAgreement(value) {
  return value ? '' : 'Подтвердите согласие на обработку данных'
}

function collectErrors(checks) {
  const errors = {}
  for (const [field, message] of Object.entries(checks)) {
    if (message) errors[field] = message
  }
  return errors
}

// Проверяет форму заявки и возвращает объект { поле: 'текст ошибки' } только для ошибочных полей.
// requireProduct = false, когда состав заказа берётся из корзины.
export function validateOrderForm(form, { products, requireProduct }) {
  const checks = {
    name: validateName(form.name),
    phone: validatePhone(form.phone),
    email: validateEmail(form.email, { required: false }),
  }
  if (requireProduct) {
    checks.product = validateProduct(form.product, products)
    checks.quantity = validateQuantity(form.quantity)
  }
  checks.date = validateDate(form.date)
  // адрес нужен только при доставке курьером
  if (form.delivery === 'courier') checks.address = validateAddress(form.address)
  checks.comment = validateComment(form.comment)
  checks.agreement = validateAgreement(form.agreement)
  return collectErrors(checks)
}

// Форма обратной связи на странице «Контакты»
export function validateContactForm(form) {
  return collectErrors({
    name: validateName(form.name),
    email: validateEmail(form.email),
    phone: validatePhone(form.phone),
    date: validateDate(form.date, { required: false, pastMessage: 'Дата связи не может быть в прошлом' }),
    comment: validateComment(form.comment),
    agreement: validateAgreement(form.agreement),
  })
}
