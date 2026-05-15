package com.example.nammayantrashare.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "machines")
data class Machine(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val name: String,
    val type: String,
    val description: String,
    val pricePerHour: Double,
    val location: String,
    val availability: Boolean = true,
    val condition: String,
    val ownerName: String,
    val imageUrl: String
)

@Entity(tableName = "users")
data class User(
    @PrimaryKey val id: String,
    val name: String,
    val phone: String,
    val role: String // OWNER or FARMER
)

@Entity(tableName = "rental_requests")
data class RentalRequest(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val machineId: Int,
    val userId: String,
    val durationHours: Int,
    val totalPrice: Double,
    val status: String, // Pending, Approved, Rejected, Completed
    val requestDate: Long = System.currentTimeMillis()
)
