const IMAGES = [
  ['cold coffee', '/products/cold-coffee.jpg'],
  ['masala chai', '/products/masala-chai.jpg'],
  ['paneer sandwich', '/products/paneer-sandwich.jpg'],
  ['brownie sundae', '/products/brownie-sundae.jpg'],
  ['combo meal', '/products/combo-meal.jpg'],
];

// Demo products match by name; custom products fall back to a branded tile.
export function productImage(product) {
  const name = (product?.name || '').toLowerCase();
  return IMAGES.find(([key]) => name.includes(key))?.[1] || null;
}
