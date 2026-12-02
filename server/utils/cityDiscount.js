
const normalizeCity= (city) =>
  typeof city === 'string' ? city.trim().toLowerCase() : '';
export const getCityDiscountRule = () =>({
  city : process.env.CITY_DISCOUNT_CITY || 'Mumbai',
  type : process.env.CITY_DISCOUNT_TYPE === 'flat' ? 'flat' : 'percent',
  value : Number(process.env.CITY_DISCOUNT_VALUE ?? 20),
  categories: (process.env.CITY_DISCOUNT_CATEGORIES || 'sport')
      .split(',')
      .map(c => c.trim().toLowerCase())
      .filter(Boolean),
});


export const applyCityDiscount = (price ,city, category, rule = getCityDiscountRule()) =>{
  const originalPrice=Math.max(0,Math.round(Number(price) || 0));

  const value=Number(rule.value);
  const matches= normalizeCity(city) !== '' && normalizeCity(city) === 
  normalizeCity(rule.city) && rule.categories.includes(String(category).toLowerCase())
  && Number.isFinite(value) && value > 0;

  if(!matches){
    return { originalPrice, finalPrice: originalPrice, discount:0, discountApplied: false, city: rule.city};
  }
  const rawDiscount= rule.type ==='flat' ? value : (originalPrice * Math.min(value,100)) / 100;

  const discount=Math.min(originalPrice, Math.round(rawDiscount));
  const finalPrice=Math.max(0, originalPrice - discount);

  return {originalPrice, finalPrice, discount, discountApplied: discount > 0, city: rule.city};

};