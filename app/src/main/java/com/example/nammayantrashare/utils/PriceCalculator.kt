package com.example.nammayantrashare.utils

object PriceCalculator {
    fun calculateTotalPrice(pricePerHour: Double, durationHours: Int): Double {
        return pricePerHour * durationHours
    }

    fun getPriceInsight(price: Double, averagePrice: Double): String {
        return when {
            price < averagePrice * 0.8 -> "Low"
            price > averagePrice * 1.2 -> "High"
            else -> "Average"
        }
    }
}
