package com.example.nammayantrashare.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.*
import com.example.nammayantrashare.ai.GeminiService
import com.example.nammayantrashare.data.model.Machine
import com.example.nammayantrashare.data.model.RentalRequest
import com.example.nammayantrashare.data.repository.MainRepository
import com.example.nammayantrashare.viewmodel.*

@Composable
fun MainScreen(repository: MainRepository) {
    val navController = rememberNavController()
    
    Scaffold(
        bottomBar = {
            BottomNavigationBar(navController)
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = "home",
            modifier = Modifier.padding(innerPadding)
        ) {
            composable("home") { HomeScreen(navController, HomeViewModel(repository)) }
            composable("search") { SearchScreen(navController, SearchViewModel(repository)) }
            composable("chatbot") { ChatbotScreen(ChatbotViewModel(GeminiService())) }
            composable("profile") { ProfileScreen() }
            composable("add_machine") { AddMachineScreen(AddMachineViewModel(repository)) }
            composable("machine_details/{machineId}") { backStackEntry ->
                val machineId = backStackEntry.arguments?.getString("machineId")?.toIntOrNull()
                MachineDetailsScreen(machineId, repository)
            }
        }
    }
}

@Composable
fun BottomNavigationBar(navController: NavHostController) {
    NavigationBar {
        val navBackStackEntry by navController.currentBackStackEntryAsState()
        val currentDestination = navBackStackEntry?.destination?.route

        val items = listOf(
            NavigationItem("Home", "home", Icons.Default.Home),
            NavigationItem("Search", "search", Icons.Default.Search),
            NavigationItem("AI Chat", "chatbot", Icons.Default.Chat),
            NavigationItem("Profile", "profile", Icons.Default.Person)
        )

        items.forEach { item ->
            NavigationBarItem(
                icon = { Icon(item.icon, contentDescription = item.title) },
                label = { Text(item.title) },
                selected = currentDestination == item.route,
                onClick = {
                    navController.navigate(item.route) {
                        popUpTo(navController.graph.startDestinationId)
                        launchSingleTop = true
                    }
                }
            )
        }
    }
}

data class NavigationItem(val title: String, val route: String, val icon: ImageVector)

@Composable
fun HomeScreen(navController: NavHostController, viewModel: HomeViewModel) {
    val machines by viewModel.machines.collectAsState()
    val requests by viewModel.requests.collectAsState()

    LazyColumn(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        item {
            Text("Namma-Yantra Share", style = MaterialTheme.typography.headlineMedium)
            Spacer(modifier = Modifier.height(8.dp))
            Text("Empowering Farmers through Shared Machinery", style = MaterialTheme.typography.bodyMedium)
            Spacer(modifier = Modifier.height(16.dp))
        }

        item {
            DashboardStats(machines.size, requests.size)
            Spacer(modifier = Modifier.height(24.dp))
        }

        item {
            SectionHeader("Quick Actions")
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                ActionCard("Add Machine", Icons.Default.Add) { navController.navigate("add_machine") }
                ActionCard("Recent Requests", Icons.Default.List) { /* TODO */ }
            }
            Spacer(modifier = Modifier.height(24.dp))
        }

        item {
            SectionHeader("Featured Machinery")
        }

        items(machines.take(3)) { machine ->
            MachineCard(machine) {
                navController.navigate("machine_details/${machine.id}")
            }
        }
    }
}

@Composable
fun DashboardStats(machineCount: Int, requestCount: Int) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Row(modifier = Modifier.padding(16.dp), horizontalArrangement = Arrangement.SpaceAround) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(machineCount.toString(), style = MaterialTheme.typography.titleLarge)
                Text("Total Machines")
            }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(requestCount.toString(), style = MaterialTheme.typography.titleLarge)
                Text("Active Requests")
            }
        }
    }
}

@Composable
fun ActionCard(title: String, icon: ImageVector, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .size(120.dp)
            .clickable { onClick() },
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(icon, contentDescription = null, size = 32.dp)
            Spacer(modifier = Modifier.height(8.dp))
            Text(title, style = MaterialTheme.typography.labelSmall)
        }
    }
}

@Composable
fun SectionHeader(title: String) {
    Text(title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(vertical = 8.dp))
}

@Composable
fun MachineCard(machine: Machine, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp)
            .clickable { onClick() }
    ) {
        Row(modifier = Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Default.Agriculture, contentDescription = null, modifier = Modifier.size(48.dp))
            Spacer(modifier = Modifier.width(16.dp))
            Column {
                Text(machine.name, style = MaterialTheme.typography.titleMedium)
                Text("${machine.type} • ₹${machine.pricePerHour}/hr", style = MaterialTheme.typography.bodySmall)
                Text(machine.location, style = MaterialTheme.typography.labelSmall)
            }
        }
    }
}

@Composable
fun SearchScreen(navController: NavHostController, viewModel: SearchViewModel) {
    val query by viewModel.searchQuery.collectAsState()
    val machines by viewModel.filteredMachines.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        TextField(
            value = query,
            onValueChange = { viewModel.updateSearchQuery(it) },
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text("Search machinery...") },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) }
        )
        
        Spacer(modifier = Modifier.height(16.dp))
        
        LazyColumn {
            items(machines) { machine ->
                MachineCard(machine) {
                    navController.navigate("machine_details/${machine.id}")
                }
            }
        }
    }
}

@Composable
fun ChatbotScreen(viewModel: ChatbotViewModel) {
    val history by viewModel.chatHistory.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()
    var text by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Agri AI Assistant", style = MaterialTheme.typography.headlineSmall)
        Spacer(modifier = Modifier.height(8.dp))
        
        LazyColumn(modifier = Modifier.weight(1f)) {
            items(history) { message ->
                ChatBubble(message)
            }
            if (isLoading) {
                item { Text("Typing...", style = MaterialTheme.typography.labelSmall) }
            }
        }
        
        Row(modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) {
            TextField(
                value = text,
                onValueChange = { text = it },
                modifier = Modifier.weight(1f),
                placeholder = { Text("Ask something...") }
            )
            IconButton(onClick = {
                viewModel.sendMessage(text)
                text = ""
            }) {
                Icon(Icons.Default.Send, contentDescription = "Send")
            }
        }
    }
}

@Composable
fun ChatBubble(message: ChatMessage) {
    val alignment = if (message.isUser) Alignment.End else Alignment.Start
    val color = if (message.isUser) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant
    
    Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = alignment) {
        Surface(
            shape = MaterialTheme.shapes.medium,
            color = color,
            modifier = Modifier.padding(vertical = 4.dp, horizontal = 0.dp)
        ) {
            Text(message.text, modifier = Modifier.padding(12.dp))
        }
    }
}

@Composable
fun ProfileScreen() {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(Icons.Default.AccountCircle, contentDescription = null, modifier = Modifier.size(100.dp))
        Spacer(modifier = Modifier.height(16.dp))
        Text("Farmers Name", style = MaterialTheme.typography.headlineSmall)
        Text("+91 9876543210", style = MaterialTheme.typography.bodyMedium)
        
        Spacer(modifier = Modifier.height(32.dp))
        
        val languages = listOf("English", "ಕನ್ನಡ (Kannada)", "हिंदी (Hindi)")
        Text("Select Language", style = MaterialTheme.typography.titleMedium)
        languages.forEach { lang ->
            Row(modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                RadioButton(selected = lang == "English", onClick = {})
                Text(lang)
            }
        }
        
        Spacer(modifier = Modifier.weight(1f))
        Button(onClick = {}, modifier = Modifier.fillMaxWidth()) {
            Text("Logout")
        }
    }
}

@Composable
fun AddMachineScreen(viewModel: AddMachineViewModel) {
    // Simplified add machine form
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("List Your Machinery", style = MaterialTheme.typography.headlineSmall)
        Spacer(modifier = Modifier.height(16.dp))
        var name by remember { mutableStateOf("") }
        var type by remember { mutableStateOf("") }
        var price by remember { mutableStateOf("") }
        
        TextField(value = name, onValueChange = { name = it }, label = { Text("Machine Name") }, modifier = Modifier.fillMaxWidth())
        Spacer(modifier = Modifier.height(8.dp))
        TextField(value = type, onValueChange = { type = it }, label = { Text("Machine Type") }, modifier = Modifier.fillMaxWidth())
        Spacer(modifier = Modifier.height(8.dp))
        TextField(value = price, onValueChange = { price = it }, label = { Text("Price Per Hour (₹)") }, modifier = Modifier.fillMaxWidth())
        
        Spacer(modifier = Modifier.height(24.dp))
        Button(onClick = {
            viewModel.addMachine(Machine(name = name, type = type, description = "", pricePerHour = price.toDoubleOrNull() ?: 0.0, location = "Local", condition = "Good", ownerName = "You", imageUrl = ""))
        }, modifier = Modifier.fillMaxWidth()) {
            Text("Add Machine")
        }
    }
}

@Composable
fun MachineDetailsScreen(machineId: Int?, repository: MainRepository) {
    var machine by remember { mutableStateOf<Machine?>(null) }
    
    LaunchedEffect(machineId) {
        if (machineId != null) {
            machine = repository.getMachineById(machineId)
        }
    }
    
    machine?.let { m ->
        Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
            Icon(Icons.Default.Agriculture, contentDescription = null, modifier = Modifier.size(100.dp).align(Alignment.CenterHorizontally))
            Spacer(modifier = Modifier.height(16.dp))
            Text(m.name, style = MaterialTheme.typography.headlineSmall)
            Text(m.type, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
            Spacer(modifier = Modifier.height(8.dp))
            Text("Price: ₹${m.pricePerHour}/hour", style = MaterialTheme.typography.bodyLarge)
            Text("Location: ${m.location}", style = MaterialTheme.typography.bodyMedium)
            Text("Owner: ${m.ownerName}", style = MaterialTheme.typography.bodyMedium)
            Text("Condition: ${m.condition}", style = MaterialTheme.typography.bodyMedium)
            
            Spacer(modifier = Modifier.height(24.dp))
            Text("Calculate Estimate", style = MaterialTheme.typography.titleMedium)
            var rangeValue by remember { mutableStateOf(5f) }
            Slider(value = rangeValue, onValueChange = { rangeValue = it }, valueRange = 1f..48f)
            Text("Duration: ${rangeValue.toInt()} hours")
            Text("Total Estimate: ₹${(rangeValue.toInt() * m.pricePerHour).toInt()}", style = MaterialTheme.typography.headlineSmall)
            
            Spacer(modifier = Modifier.weight(1f))
            Button(onClick = {}, modifier = Modifier.fillMaxWidth()) {
                Text("Send Rental Request")
            }
        }
    }
}

fun Modifier.size(size: Int): Modifier = this.size(size.dp)
