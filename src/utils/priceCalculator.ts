export const PriceCalculator = {
  calculateTotalPrice: (pricePerHour: number, durationHours: number): number => {
    return pricePerHour * durationHours;
  },

  getPriceInsight: (price: number, averagePrice: number): 'Low' | 'Average' | 'High' => {
    if (price < averagePrice * 0.8) return 'Low';
    if (price > averagePrice * 1.2) return 'High';
    return 'Average';
  }
};
