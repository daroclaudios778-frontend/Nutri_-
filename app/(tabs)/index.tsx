import { useColorScheme } from "@/hooks/use-color-scheme";
import { useState } from "react";
import {
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";

const { width } = Dimensions.get("window");
import ScannerModal from "@/components/ScannerModal";
import NutritionDonutChart from "@/components/NutritionDonutChart";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [macroIndex, setMacroIndex] = useState(0);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showScanner, setShowScanner] = useState(false);
  const [showNutrition, setShowNutrition] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [nutrition, setNutrition] = useState<{ calories: number; protein: number; carbs: number; fat: number } | null>(null);
  const [lastBarcode, setLastBarcode] = useState<string | null>(null);

  const macros = [
    {
      name: "Carbohidratos",
      value: 65,
      total: 165,
      left: 100,
      color: "#1BB8A0",
    },
    { name: "Grasas", value: 34, total: 85, left: 51, color: "#9D4EDD" },
    { name: "Proteína", value: 65, total: 165, left: 100, color: "#FF9D3D" },
  ];

  const currentMacro = macros[macroIndex];

  const handleCalendarPress = () => {
    setShowCalendar(true);
  };

  const handleDateSelect = (day) => {
    const newDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      day,
    );
    setSelectedDate(newDate);
    Alert.alert(
      "Fecha seleccionada",
      `${day}/${selectedDate.getMonth() + 1}/${selectedDate.getFullYear()}`,
    );
    setShowCalendar(false);
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  const fetchNutritionByBarcode = async (code: string) => {
    setIsFetching(true);
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json`);
      const json = await res.json();
      const product = json?.product;
      if (!product) {
        Alert.alert("No encontrado", "No se encontró información para este código de barras.");
        setNutrition(null);
        setShowNutrition(false);
        return;
      }
      const nutr = product.nutriments || {};
      const calories = Number(nutr["energy-kcal_100g"]) || Number(nutr["energy-kcal"]) || 0;
      const protein = Number(nutr["proteins_100g"]) || 0;
      const carbs = Number(nutr["carbohydrates_100g"]) || 0;
      const fat = Number(nutr["fat_100g"]) || 0;
      setNutrition({ calories, protein, carbs, fat });
      setShowNutrition(true);
    } catch (e) {
      Alert.alert("Error", "Ocurrió un error obteniendo información nutricional.");
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={[
          styles.container,
          { backgroundColor: isDark ? "#000000" : "#FFFFFF" },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerCenter}>
            <View style={styles.profileImage}>
              <Text style={styles.profileInitial}>N</Text>
            </View>
            <View style={styles.titleContainer}>
              <Text
                style={[
                  styles.appTitle,
                  { color: "#1DB854" },
                ]}
              >
                Nutri+
              </Text>
              <Text
                style={[
                  styles.premium,
                  { color: isDark ? "#CCCCCC" : "#666666" },
                ]}
              >
                PREMIUM 👑
              </Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton}>
              <Text style={styles.icon}>🔔</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => setShowCalendar(true)}>
              <Text style={styles.icon}>📅</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Today Section */}
        <View style={styles.sectionHeader}>
          <Text
            style={[
              styles.sectionTitle,
              { color: isDark ? "#FFFFFF" : "#000000" },
            ]}
          >
            Hoy
          </Text>
          <TouchableOpacity>
            <Text style={styles.editButton}>Editar</Text>
          </TouchableOpacity>
        </View>

        {/* Macros Section */}
        <View
          style={[
            styles.macrosCard,
            { backgroundColor: isDark ? "#1A1A1A" : "#F5F5F5" },
          ]}
        >
          <Text
            style={[
              styles.cardTitle,
              { color: isDark ? "#FFFFFF" : "#000000" },
            ]}
          >
            Macros
          </Text>

          {/* Macro Circles */}
          <View style={styles.macroCircles}>
            {macros.map((macro, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setMacroIndex(index)}
                style={styles.macroItem}
              >
                <View
                  style={[
                    styles.circle,
                    {
                      borderColor: macro.color,
                      borderWidth: 12,
                    },
                  ]}
                >
                  <Text style={styles.macroValue}>{macro.value}</Text>
                  <Text style={styles.macroTotal}>/{macro.total}g</Text>
                </View>
                <Text
                  style={[
                    styles.macroLabel,
                    { color: isDark ? "#FFFFFF" : "#666666" },
                  ]}
                >
                  {macro.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Macro Info */}
          <View style={styles.macroInfo}>
            <Text
              style={[
                styles.macroName,
                { color: currentMacro.color, fontWeight: "bold" },
              ]}
            >
              {currentMacro.name}
            </Text>
            <Text
              style={[
                styles.macroLeft,
                { color: isDark ? "#CCCCCC" : "#999999" },
              ]}
            >
              {currentMacro.left}g restante
            </Text>
          </View>

          {/* Dots */}
          <View style={styles.dotsContainer}>
            {macros.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      index === macroIndex ? "#1DB854" : "#CCCCCC",
                  },
                ]}
              />
            ))}
          </View>
        </View>



        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: isDark ? "#1A1A1A" : "#F5F5F5" },
            ]}
          >
            <Text style={styles.statIcon}>👟</Text>
            <Text
              style={[
                styles.statValue,
                { color: isDark ? "#FFFFFF" : "#000000" },
              ]}
            >
              6,342
            </Text>
            <Text
              style={[
                styles.statLabel,
                { color: isDark ? "#CCCCCC" : "#666666" },
              ]}
            >
              Pasos
            </Text>
            <Text
              style={[
                styles.statGoal,
                { color: isDark ? "#999999" : "#999999" },
              ]}
            >
              Meta: 10,000
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: "63%", backgroundColor: "#1DB854" },
                ]}
              />
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: isDark ? "#1A1A1A" : "#F5F5F5" },
            ]}
          >
            <Text style={styles.statIcon}>🔥</Text>
            <Text
              style={[
                styles.statValue,
                { color: isDark ? "#FFFFFF" : "#000000" },
              ]}
            >
              400 cal
            </Text>
            <Text
              style={[
                styles.statLabel,
                { color: isDark ? "#CCCCCC" : "#666666" },
              ]}
            >
              Ejercicio
            </Text>
            <View style={styles.exerciseRow}>
              <View style={styles.exerciseItem}>
                <Text style={styles.checkmark}>✓</Text>
                <Text
                  style={[
                    styles.exerciseTime,
                    { color: isDark ? "#FFFFFF" : "#000000" },
                  ]}
                >
                  1:01 hr
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: isDark ? "#1A1A1A" : "#F5F5F5" },
            ]}
          >
            <Text style={styles.statIcon}>🍬</Text>
            <Text
              style={[
                styles.statValue,
                { color: isDark ? "#FFFFFF" : "#000000" },
              ]}
            >
              47
            </Text>
            <Text
              style={[
                styles.statLabel,
                { color: isDark ? "#CCCCCC" : "#666666" },
              ]}
            >
              Azúcar
            </Text>
            <Text
              style={[
                styles.statGoal,
                { color: isDark ? "#999999" : "#999999" },
              ]}
            >
              Meta: 78g
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: "60%", backgroundColor: "#1DB854" },
                ]}
              />
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: isDark ? "#1A1A1A" : "#F5F5F5" },
            ]}
          >
            <Text style={styles.statIcon}>🧬</Text>
            <Text
              style={[
                styles.statValue,
                { color: isDark ? "#FFFFFF" : "#000000" },
              ]}
            >
              180
            </Text>
            <Text
              style={[
                styles.statLabel,
                { color: isDark ? "#CCCCCC" : "#666666" },
              ]}
            >
              Colesterol
            </Text>
            <Text
              style={[
                styles.statGoal,
                { color: isDark ? "#999999" : "#999999" },
              ]}
            >
              Meta: 300 mg
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: "60%", backgroundColor: "#1DB854" },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={[
              styles.searchInput,
              {
                backgroundColor: isDark ? "#2A2A2A" : "#FFFFFF",
                color: isDark ? "#FFFFFF" : "#000000",
              },
            ]}
            placeholder="Buscar un alimento"
            placeholderTextColor={isDark ? "#999999" : "#CCCCCC"}
          />
          <TouchableOpacity style={styles.barcodeButton}>
            <Text style={styles.barcodeIcon}>📱</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Navigation */}
        <View style={[styles.bottomNav, { backgroundColor: "#1DB854" }]}>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>📊</Text>
            <Text style={styles.navLabel}>Inicio</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>📔</Text>
            <Text style={styles.navLabel}>Diario</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => setShowScanner(true)}>
            <MaterialCommunityIcons name="barcode-scan" size={24} color="#FFFFFF" />
            <Text style={styles.navLabel}>Escanear</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>📰</Text>
            <Text style={styles.navLabel}>Noticias</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>📋</Text>
            <Text style={styles.navLabel}>Planes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>⋯</Text>
            <Text style={styles.navLabel}>Más</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Calendar Modal */}
      <Modal
        visible={showCalendar}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCalendar(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.calendarContainer,
              { backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF" },
            ]}
          >
            <View style={styles.calendarHeader}>
              <TouchableOpacity
                onPress={() => {
                  const prevMonth = new Date(
                    selectedDate.getFullYear(),
                    selectedDate.getMonth() - 1,
                  );
                  setSelectedDate(prevMonth);
                }}
              >
                <Text
                  style={[
                    styles.navArrow,
                    { color: isDark ? "#FFFFFF" : "#000000" },
                  ]}
                >
                  ←
                </Text>
              </TouchableOpacity>
              <Text
                style={[
                  styles.calendarMonthYear,
                  { color: isDark ? "#FFFFFF" : "#000000" },
                ]}
              >
                {monthNames[selectedDate.getMonth()]}{" "}
                {selectedDate.getFullYear()}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const nextMonth = new Date(
                    selectedDate.getFullYear(),
                    selectedDate.getMonth() + 1,
                  );
                  setSelectedDate(nextMonth);
                }}
              >
                <Text
                  style={[
                    styles.navArrow,
                    { color: isDark ? "#FFFFFF" : "#000000" },
                  ]}
                >
                  →
                </Text>
              </TouchableOpacity>
            </View>

            {/* Days of week */}
            <View style={styles.daysOfWeekContainer}>
              {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"].map((day) => (
                <Text
                  key={day}
                  style={[
                    styles.dayOfWeek,
                    { color: isDark ? "#FFFFFF" : "#666666" },
                  ]}
                >
                  {day}
                </Text>
              ))}
            </View>

            {/* Calendar Days */}
            <View style={styles.calendarDays}>
              {Array.from({
                length:
                  getFirstDayOfMonth(selectedDate) +
                  getDaysInMonth(selectedDate),
              }).map((_, index) => {
                const day = index - getFirstDayOfMonth(selectedDate) + 1;
                const isValid = day > 0 && day <= getDaysInMonth(selectedDate);
                const isToday =
                  isValid &&
                  day === new Date().getDate() &&
                  selectedDate.getMonth() === new Date().getMonth() &&
                  selectedDate.getFullYear() === new Date().getFullYear();

                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dayCell,
                      isToday && { backgroundColor: "#1DB854" },
                    ]}
                    onPress={() => isValid && handleDateSelect(day)}
                    disabled={!isValid}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: isValid
                            ? isToday
                              ? "#FFFFFF"
                              : isDark
                                ? "#FFFFFF"
                                : "#000000"
                            : "#CCCCCC",
                        },
                      ]}
                    >
                      {isValid ? day : ""}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.closeCalendarButton}
              onPress={() => setShowCalendar(false)}
            >
              <Text style={styles.closeCalendarText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Scanner Modal */}
      <ScannerModal
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onScanned={(code) => {
          setShowScanner(false);
          setLastBarcode(code);
          fetchNutritionByBarcode(code);
        }}
      />

      {/* Nutrition Result Modal */}
      <Modal
        visible={showNutrition || isFetching}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNutrition(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.calendarContainer, { backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF" }]}>
            {isFetching ? (
              <View style={{ padding: 20, alignItems: "center" }}>
                <ActivityIndicator size="large" color="#1DB854" />
                <Text style={{ marginTop: 12, color: isDark ? "#FFFFFF" : "#000000" }}>Buscando información nutricional...</Text>
              </View>
            ) : nutrition ? (
              <View>
                <Text style={[styles.calendarMonthYear, { textAlign: "center", marginBottom: 12, color: isDark ? "#FFFFFF" : "#000000" }]}>Resultado del escaneo{lastBarcode ? ` (${lastBarcode})` : ""}</Text>
                <NutritionDonutChart calories={nutrition.calories} protein={nutrition.protein} carbs={nutrition.carbs} fat={nutrition.fat} />
                <View style={{ marginTop: 12 }}>
                  <Text style={{ color: isDark ? "#FFFFFF" : "#000000", marginBottom: 4 }}>Calorías: {Math.round(nutrition.calories)} kcal</Text>
                  <Text style={{ color: isDark ? "#FFFFFF" : "#000000", marginBottom: 4 }}>Proteínas: {nutrition.protein} g</Text>
                  <Text style={{ color: isDark ? "#FFFFFF" : "#000000", marginBottom: 4 }}>Carbohidratos: {nutrition.carbs} g</Text>
                  <Text style={{ color: isDark ? "#FFFFFF" : "#000000", marginBottom: 8 }}>Grasas: {nutrition.fat} g</Text>
                </View>
                <TouchableOpacity style={styles.closeCalendarButton} onPress={() => setShowNutrition(false)}>
                  <Text style={styles.closeCalendarText}>Cerrar</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  titleContainer: {
    alignItems: "center",
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FF6B6B",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInitial: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  appTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1DB854",
  },
  premium: {
    fontSize: 10,
    fontWeight: "600",
    color: "#666666",
    letterSpacing: 0.5,
  },
  headerIcons: {
    flexDirection: "row",
    gap: 20,
    alignItems: "center",
  },
  iconButton: {
    padding: 8,
    borderRadius: 8,
  },
  icon: {
    fontSize: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: "700",
  },
  editButton: {
    color: "#1DB854",
    fontSize: 14,
    fontWeight: "600",
  },
  macrosCard: {
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  macroCircles: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  macroItem: {
    alignItems: "center",
    gap: 8,
  },
  circle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
  },
  macroValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
  },
  macroTotal: {
    fontSize: 10,
    color: "#666666",
  },
  macroLabel: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  macroInfo: {
    alignItems: "center",
    gap: 4,
    marginBottom: 12,
  },
  macroName: {
    fontSize: 14,
  },
  macroLeft: {
    fontSize: 12,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  statGoal: {
    fontSize: 11,
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E5E5E5",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
  },
  exerciseRow: {
    flexDirection: "row",
    gap: 8,
  },
  exerciseItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  checkmark: {
    fontSize: 16,
    color: "#1DB854",
  },
  exerciseTime: {
    fontSize: 12,
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1DB854",
    justifyContent: "center",
    alignItems: "center",
  },
  filterIcon: {
    fontSize: 18,
  },
  barcodeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1DB854",
    justifyContent: "center",
    alignItems: "center",
  },
  barcodeIcon: {
    fontSize: 20,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 16,
  },
  navItem: {
    alignItems: "center",
    gap: 4,
  },
  navIcon: {
    fontSize: 24,
  },
  navLabel: {
    fontSize: 11,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  calendarContainer: {
    borderRadius: 16,
    padding: 20,
    width: "85%",
    maxWidth: 400,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  navArrow: {
    fontSize: 24,
    fontWeight: "bold",
  },
  calendarMonthYear: {
    fontSize: 18,
    fontWeight: "700",
  },
  daysOfWeekContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
  dayOfWeek: {
    fontSize: 12,
    fontWeight: "600",
    width: "14.28%",
    textAlign: "center",
  },
  calendarDays: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginBottom: 8,
  },
  dayText: {
    fontSize: 14,
    fontWeight: "500",
  },
  closeCalendarButton: {
    backgroundColor: "#1DB854",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  closeCalendarText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
