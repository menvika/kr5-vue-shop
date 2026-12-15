// Пути к изображениям товара. В products.json лежит имя файла и список ширин:
// { name: 'fl1', widths: [400, 640, 654] } -> images/fl1-400.webp, images/fl1-640.jpg ...
const base = import.meta.env.BASE_URL

export function getFallbackWidth(product) {
  const { widths } = product.image
  return widths.includes(640) ? 640 : widths[widths.length - 1]
}

// «fl1-400.webp 400w, fl1-640.webp 640w, ...»
export function getSrcset(product, ext) {
  const { name, widths } = product.image
  return widths.map((width) => `${base}images/${name}-${width}.${ext} ${width}w`).join(', ')
}

export function getFallbackSrc(product) {
  return `${base}images/${product.image.name}-${getFallbackWidth(product)}.jpg`
}
