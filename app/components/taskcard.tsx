import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

interface TaskCardProps {
  task: Task;
  toggleTask: () => void;
  removeTask: () => void;
}

const TaskCard = ({ task, toggleTask, removeTask }: TaskCardProps) => {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={toggleTask}
      style={[styles.container, task.completed && styles.containerCompleted]}
    >
      <View
        style={[
          styles.statusIndicator,
          task.completed && styles.statusCompleted,
        ]}
      />

      <View style={styles.content}>
        <Text
          style={[styles.title, task.completed && styles.completedText]}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        <Text style={styles.subtitle}>
          {task.completed ? "Completed" : "Tap to complete"}
        </Text>
      </View>

      <TouchableOpacity style={styles.deleteButton} onPress={removeTask}>
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
    marginVertical: 6,
    marginHorizontal: 16,
    borderRadius: 14,

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
  },

  containerCompleted: {
    backgroundColor: "#f0f7ef",
  },

  statusIndicator: {
    width: 8,
    height: 40,
    borderRadius: 4,
    backgroundColor: "#FFB74D",
    marginRight: 12,
  },

  statusCompleted: {
    backgroundColor: "#4CAF50",
  },

  content: {
    flex: 1,
    flexDirection: "column",
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 4,
  },

  completedText: {
    textDecorationLine: "line-through",
    color: "#9ca3af",
  },

  subtitle: {
    color: "#6b7280",
    fontSize: 12,
  },

  deleteButton: {
    backgroundColor: "#ef4444",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },

  deleteText: {
    color: "white",
    fontSize: 12,
    fontWeight: "700",
  },
});
export default TaskCard;
