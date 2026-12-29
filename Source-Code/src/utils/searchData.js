export const PRODUCTS = [
  { label: "Wireless Headphones", category: "Electronics" },
  { label: "14-inch Laptop", category: "Electronics" },
  { label: "Smartphone", category: "Electronics" },
  { label: "Smartwatch", category: "Electronics" },
  { label: "Refrigerator", category: "Appliances" },
  { label: "Washing Machine", category: "Appliances" },
  { label: "Air Conditioner", category: "Appliances" },
  { label: "Microwave Oven", category: "Appliances" },
  { label: "Air Purifier", category: "Appliances" },
  { label: "Office Chair", category: "Home" },
  { label: "Coffee Maker", category: "Appliances" },
  { label: "Robot Vacuum", category: "Appliances" },
];

export const BRANDS = [
  { label: "Sony", hint: "Audio & electronics" },
  { label: "Samsung", hint: "Phones & appliances" },
  { label: "Apple", hint: "Phones & laptops" },
  { label: "LG", hint: "Appliances & electronics" },
  { label: "Bosch", hint: "Home appliances" },
  { label: "Dyson", hint: "Vacuums & purifiers" },
  { label: "Dell", hint: "Laptops & monitors" },
  { label: "Whirlpool", hint: "Appliances" },
];

export const SHOPS = [
  { label: "Amazon.in", hint: "Online marketplace" },
  { label: "Flipkart", hint: "Online marketplace" },
  { label: "Croma", hint: "Electronics retail" },
  { label: "Reliance Digital", hint: "Electronics retail" },
  { label: "Vijay Sales", hint: "Electronics retail" },
  { label: "Tata Neu", hint: "Online marketplace" },
];

function matches(text, q) {
  return (text || "").toLowerCase().includes(q);
}

export function searchAll(query, records = []) {
  const q = query.trim().toLowerCase();
  const hasQuery = q.length > 0;

  const products = PRODUCTS
    .filter((p) => !hasQuery || matches(p.label, q) || matches(p.category, q))
    .slice(0, 6);

  const brands = BRANDS
    .filter((b) => !hasQuery || matches(b.label, q) || matches(b.hint, q))
    .slice(0, 6);

  const shops = SHOPS
    .filter((s) => !hasQuery || matches(s.label, q) || matches(s.hint, q))
    .slice(0, 6);

  const recordMatches = records
    .filter((r) => {
      if (!hasQuery) return true;
      const inProduct = matches(r.product, q) || matches(r.category, q);
      const inOptions = (r.options || []).some(
        (o) => matches(o.seller, q) || matches(o.notes, q)
      );
      return inProduct || inOptions;
    })
    .slice(0, 5);

  return { products, brands, shops, records: recordMatches };
}
