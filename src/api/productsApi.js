export async function getProducts() {
  const response = await fetch('/products.json')
  if (!response.ok) throw new Error('Не удалось загрузить каталог.')
  const products = await response.json()
  if (!Array.isArray(products) || !products.every(product =>
    product && Number.isSafeInteger(product.id) && typeof product.title === 'string'
    && Number.isFinite(product.price) && Array.isArray(product.specs)
  )) throw new Error('Некорректный формат каталога.')
  return products
}

export async function getProductById(id) {
  return (await getProducts()).find(product => String(product.id) === String(id)) ?? null
}
