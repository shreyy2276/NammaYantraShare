package com.example.nammayantrashare.data.repository

import com.example.nammayantrashare.data.local.MachineDao
import com.example.nammayantrashare.data.local.RequestDao
import com.example.nammayantrashare.data.local.UserDao
import com.example.nammayantrashare.data.model.Machine
import com.example.nammayantrashare.data.model.RentalRequest
import com.example.nammayantrashare.data.model.User
import kotlinx.coroutines.flow.Flow

class MainRepository(
    private val machineDao: MachineDao,
    private val userDao: UserDao,
    private val requestDao: RequestDao
) {
    fun getAllMachines(): Flow<List<Machine>> = machineDao.getAllMachines()
    
    suspend fun getMachineById(id: Int) = machineDao.getMachineById(id)
    
    suspend fun addMachine(machine: Machine) = machineDao.insertMachine(machine)

    suspend fun getUser(id: String) = userDao.getUserById(id)
    
    suspend fun saveUser(user: User) = userDao.insertUser(user)

    fun getRequests(userId: String): Flow<List<RentalRequest>> = requestDao.getRequestsForUser(userId)
    
    fun getAllRequests(): Flow<List<RentalRequest>> = requestDao.getAllRequests()

    suspend fun submitRequest(request: RentalRequest) = requestDao.insertRequest(request)
    
    suspend fun updateRequestStatus(request: RentalRequest) = requestDao.updateRequest(request)
}
