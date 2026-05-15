package com.example.nammayantrashare.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.nammayantrashare.data.model.Machine
import com.example.nammayantrashare.data.model.RentalRequest
import com.example.nammayantrashare.data.repository.MainRepository
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

class HomeViewModel(private val repository: MainRepository) : ViewModel() {
    val machines: StateFlow<List<Machine>> = repository.getAllMachines()
        .stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    val requests: StateFlow<List<RentalRequest>> = repository.getAllRequests()
        .stateIn(viewModelScope, SharingStarted.Lazily, emptyList())
}

class SearchViewModel(private val repository: MainRepository) : ViewModel() {
    private val _searchQuery = MutableStateFlow("")
    val searchQuery = _searchQuery.asStateFlow()

    private val _filterType = MutableStateFlow<String?>(null)
    val filterType = _filterType.asStateFlow()

    val filteredMachines: StateFlow<List<Machine>> = combine(
        repository.getAllMachines(),
        _searchQuery,
        _filterType
    ) { allMachines, query, type ->
        allMachines.filter {
            (query.isEmpty() || it.name.contains(query, ignoreCase = true)) &&
            (type == null || it.type == type)
        }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    fun updateSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun updateFilterType(type: String?) {
        _filterType.value = type
    }
}

class AddMachineViewModel(private val repository: MainRepository) : ViewModel() {
    fun addMachine(machine: Machine) {
        viewModelScope.launch {
            repository.addMachine(machine)
        }
    }
}

class RequestViewModel(private val repository: MainRepository) : ViewModel() {
    fun submitRequest(request: RentalRequest) {
        viewModelScope.launch {
            repository.submitRequest(request)
        }
    }
}
