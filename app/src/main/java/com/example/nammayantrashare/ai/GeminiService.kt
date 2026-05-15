package com.example.nammayantrashare.ai

import com.example.nammayantrashare.BuildConfig
import com.google.ai.client.generativeai.GenerativeModel
import com.google.ai.client.generativeai.type.content
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class GeminiService {
    private val generativeModel = GenerativeModel(
        modelName = "gemini-1.5-flash",
        apiKey = BuildConfig.GEMINI_API_KEY
    )

    suspend fun getChatResponse(prompt: String): String = withContext(Dispatchers.IO) {
        try {
            val response = generativeModel.generateContent(
                content {
                    text(prompt)
                }
            )
            response.text ?: "I'm sorry, I couldn't understand that."
        } catch (e: Exception) {
            "Error: ${e.message}. Please check your internet connection or API key."
        }
    }
    
    fun getInitialAgriculturalAdvice(cropType: String): String {
        return "I can help you with advice for $cropType. Feel free to ask about fertilizers, maintenance, or weather!"
    }
}
