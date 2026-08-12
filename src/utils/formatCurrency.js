export const formatIndianCurrency = (amount = 0) => {
  const value = Number(amount) || 0;

  return `₹${value.toLocaleString("en-IN")}`;
};