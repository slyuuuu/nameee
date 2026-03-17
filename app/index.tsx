import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import TaskCard from "./components/taskcard";
import TaskForm from "./components/taskform";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem("tasks");
      const parsedTasks: Task[] = storedTasks ? JSON.parse(storedTasks) : [];
      setTasks(parsedTasks);
    } catch (error) {
      Alert.alert("Error loading tasks");
    }
  };

  useEffect(() => {
    if (tasks.length > 0) {
      AsyncStorage.setItem("tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Task Manager</Text>
        <Text style={styles.subheader}>
          {tasks.length} task{tasks.length === 1 ? "" : "s"}
        </Text>
      </View>

      <TaskForm onAddTask={(task) => setTasks((prev) => [...prev, task])} />

      {tasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No tasks yet. Add your first one above.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollview}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              toggleTask={() => toggleTask(task.id)}
              removeTask={() => removeTask(task.id)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 12,
    backgroundColor: "#f2f4f8",
  },
  headerContainer: {
    marginBottom: 12,
    marginHorizontal: 4,
  },

  header: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1f2937",
    marginBottom: 4,
  },

  subheader: {
    fontSize: 14,
    color: "#6b7280",
  },

  scrollview: {
    marginTop: 10,
  },

  emptyState: {
    marginTop: 24,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 20,
    marginHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 4,
  },

  emptyText: {
    color: "#6b7280",
    fontSize: 14,
    textAlign: "center",
  },
});
