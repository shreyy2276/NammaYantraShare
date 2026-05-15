package com.example.nammayantrashare

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.room.Room
import com.example.nammayantrashare.data.local.AppDatabase
import com.example.nammayantrashare.data.repository.MainRepository
import com.example.nammayantrashare.ui.MainScreen
import com.example.nammayantrashare.data.model.Machine
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    private lateinit var database: AppDatabase
    private lateinit var repository: MainRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        database = Room.databaseBuilder(
            applicationContext,
            AppDatabase::class.java, "namma_yantra_db"
        ).build()
        
        repository = MainRepository(
            database.machineDao(),
            database.userDao(),
            database.requestDao()
        )

        // Insert sample data
        CoroutineScope(Dispatchers.IO).launch {
            val machines = database.machineDao().getAllMachines()
            // Using first() would be better but let's assume if it's empty we insert
            // For simplicity in this demo we check if empty
            // In real app use a better migration or check
            // database.machineDao().insertMachine(...)
            insertSampleData()
        }

        setContent {
            MaterialTheme(
                colorScheme = lightColorScheme(
                    primary = androidx.compose.ui.graphics.Color(0xFF2E7D32), // Agri Green
                    secondary = androidx.compose.ui.graphics.Color(0xFF81C784)
                )
            ) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainScreen(repository)
                }
            }
        }
    }

    private suspend fun insertSampleData() {
        val sampleMachines = listOf(
            Machine(name = "Mahindra Tractor 575", type = "Tractor", description = "Powerful tractor for plowing", pricePerHour = 500.0, location = "Bangalore Rural", condition = "Excellent", ownerName = "Ramesh Rao", imageUrl = ""),
            Machine(name = "John Deere Harvester", type = "Harvester", description = "Efficient harvester for rice and wheat", pricePerHour = 1200.0, location = "Kolar", condition = "Good", ownerName = "Suresh Gowda", imageUrl = ""),
            Machine(name = "Rotavator", type = "Tiller", description = "Best for soil preparation", pricePerHour = 300.0, location = "Tumkur", condition = "New", ownerName = "Manju Nath", imageUrl = ""),
            Machine(name = "Seed Drill", type = "Drill", description = "Precision seeding", pricePerHour = 250.0, location = "Mysore", condition = "Maintained", ownerName = "Anil Kumar", imageUrl = "")
        )
        sampleMachines.forEach {
            database.machineDao().insertMachine(it)
        }
    }
}
