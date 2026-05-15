package com.example.nammayantrashare.data.local

import androidx.room.*
import com.example.nammayantrashare.data.model.Machine
import com.example.nammayantrashare.data.model.RentalRequest
import com.example.nammayantrashare.data.model.User
import kotlinx.coroutines.flow.Flow

@Dao
interface MachineDao {
    @Query("SELECT * FROM machines")
    fun getAllMachines(): Flow<List<Machine>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMachine(machine: Machine)

    @Query("SELECT * FROM machines WHERE id = :id")
    suspend fun getMachineById(id: Int): Machine?
}

@Dao
interface UserDao {
    @Query("SELECT * FROM users WHERE id = :id")
    suspend fun getUserById(id: String): User?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertUser(user: User)
}

@Dao
interface RequestDao {
    @Query("SELECT * FROM rental_requests WHERE userId = :userId")
    fun getRequestsForUser(userId: String): Flow<List<RentalRequest>>

    @Query("SELECT * FROM rental_requests")
    fun getAllRequests(): Flow<List<RentalRequest>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRequest(request: RentalRequest)

    @Update
    suspend fun updateRequest(request: RentalRequest)
}

@Database(entities = [Machine::class, User::class, RentalRequest::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun machineDao(): MachineDao
    abstract fun userDao(): UserDao
    abstract fun requestDao(): RequestDao
}
