package com.example.nammayantrashare.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.nammayantrashare.ai.GeminiService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class ChatMessage(val text: String, val isUser: Boolean)

class ChatbotViewModel(private val geminiService: GeminiService) : ViewModel() {
    private val _chatHistory = MutableStateFlow<List<ChatMessage>>(listOf(
        ChatMessage("Namaskara! I am your Agri AI assistant. How can I help you today?", false)
    ))
    val chatHistory = _chatHistory.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading = _isLoading.asStateFlow()

    fun sendMessage(text: String) {
        if (text.isBlank()) return
        
        _chatHistory.value = _chatHistory.value + ChatMessage(text, true)
        _isLoading.value = true
        
        viewModelScope.launch {
            val response = geminiService.getChatResponse(text)
            _chatHistory.value = _chatHistory.value + ChatMessage(response, false)
            _isLoading.value = false
        }
    }
}
