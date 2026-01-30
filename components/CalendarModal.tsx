import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import { Calendar } from "react-native-calendars";

export default function CalendarModal({
  visible,
  onClose,
  onSelectDate,
}: {
  visible: boolean;
  onClose: () => void;
  onSelectDate: (date: string) => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.close} onPress={onClose}>
            <Ionicons name="close-circle" size={28} color="#4CAF50" />
          </TouchableOpacity>

          <Calendar
            onDayPress={(day) => {
              onSelectDate(day.dateString);
              onClose();
            }}
            theme={{
              todayTextColor: "#4CAF50",
              selectedDayBackgroundColor: "#4CAF50",
              arrowColor: "#4CAF50",
              monthTextColor: "#222",
              textDayFontWeight: "500",
              textMonthFontWeight: "bold",
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 16,
    elevation: 10,
  },
  close: {
    alignSelf: "flex-end",
    marginBottom: 8,
  },
});
