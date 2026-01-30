import NutritionDonutChart from "@/components/NutritionDonutChart";
import ScannerModal from "@/components/ScannerModal";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";

export default function DiaryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [date, setDate] = useState(new Date());
  const [showScanner, setShowScanner] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [showNutrition, setShowNutrition] = useState(false);
  const [nutrition, setNutrition] = useState<{
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  } | null>(null);
  const [lastBarcode, setLastBarcode] = useState<string | null>(null);

  // Estado para comidas y formulario de agregar alimento
  const [meals, setMeals] = useState([
    {
      name: "Desayuno",
      icon: "coffee-outline" as const,
      time: "7:00 - 10:00 AM",
      kcal: 400,
      goal: 500,
      items: [
        {
          name: "Avena con frutas",
          time: "8:30 AM",
          kcal: 320,
          protein: 12,
          carbs: 54,
          fat: 8,
        },
        {
          name: "Café con leche",
          time: "8:35 AM",
          kcal: 80,
          protein: 4,
          carbs: 12,
          fat: 3,
        },
      ],
    },
    {
      name: "Media Tarde",
      icon: "coffee-outline" as const,
      time: "3:00 - 5:00 PM",
      kcal: 0,
      goal: 300,
      items: [],
    },
    {
      name: "Cena",
      icon: "food-variant" as const,
      time: "7:00 - 9:00 PM",
      kcal: 0,
      goal: 700,
      items: [],
    },
  ]);
  const [showAddFood, setShowAddFood] = useState(false);
  const [selectedMealIndex, setSelectedMealIndex] = useState(0);
  const [foodForm, setFoodForm] = useState({
    name: "",
    kcal: "",
    protein: "",
    carbs: "",
    fat: "",
  });
  const [weeklyCalories, setWeeklyCalories] = useState<number[]>([1800, 1950, 2000, 2100, 1900, 2200, 1750]);

  const changeDay = (offset: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + offset);
    setDate(d);
  };

  const fetchNutritionByBarcode = async (code: string) => {
    setIsFetching(true);
    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${code}.json`,
      );
      const json = await res.json();
      const product = json?.product;
      if (!product) {
        setNutrition(null);
        setShowNutrition(false);
        return;
      }
      const nutr = product.nutriments || {};
      const calories =
        Number(nutr["energy-kcal_100g"]) || Number(nutr["energy-kcal"]) || 0;
      const protein = Number(nutr["proteins_100g"]) || 0;
      const carbs = Number(nutr["carbohydrates_100g"]) || 0;
      const fat = Number(nutr["fat_100g"]) || 0;
      setNutrition({ calories, protein, carbs, fat });
      setShowNutrition(true);
    } catch (e) {
      // Silenciar en diario
    } finally {
      setIsFetching(false);
    }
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
  const weekdayNames = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];

  // helpers para actualizar kcal por comida
  const recalcMealKcal = (items: any[]) =>
    items.reduce((sum, it) => sum + (Number(it.kcal) || 0), 0);

  const totalCalories = meals.reduce((acc, m) => acc + m.kcal, 0);
  const totalProtein = meals.reduce(
    (acc, m) =>
      acc + m.items.reduce((s, it) => s + (Number(it.protein) || 0), 0),
    0,
  );
  const totalCarbs = meals.reduce(
    (acc, m) => acc + m.items.reduce((s, it) => s + (Number(it.carbs) || 0), 0),
    0,
  );
  const goalCalories = 2000; // objetivo demo
  const goalProtein = 80; // g demo
  const goalCarbs = 250; // g demo

  const alerts: { type: "warn" | "ok" | "info"; text: string }[] = [];
  if (totalProtein < goalProtein * 0.6)
    alerts.push({ type: "warn", text: "⚠️ Proteína baja en el día" });
  if (totalCalories >= goalCalories)
    alerts.push({ type: "ok", text: "✔️ Objetivo de calorías alcanzado" });
  if (totalCarbs < goalCarbs * 0.6)
    alerts.push({ type: "info", text: "🍌 Te faltan carbohidratos" });

  // Métricas semanales
  const weeklyMax = Math.max(...weeklyCalories, 1);
  const weeklyAvg = Math.round(weeklyCalories.reduce((a, b) => a + b, 0) / weeklyCalories.length);
  const weekLabels = ["L", "M", "X", "J", "V", "S", "D"];
  const currentWeekIndex = (date.getDay() + 6) % 7; // Domingo=0 -> 6

  // Sincroniza kcal del día actual con el arreglo semanal
  useEffect(() => {
    const idx = (date.getDay() + 6) % 7;
    setWeeklyCalories((prev) => {
      const copy = [...prev];
      copy[idx] = totalCalories;
      return copy;
    });
  }, [totalCalories, date]);

  const dayStr = `${weekdayNames[date.getDay()]}, ${date.getDate()} de ${monthNames[date.getMonth()]}`;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Header verde con fecha */}
        <View style={[styles.headerCard, { backgroundColor: "#1db825" }]}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => changeDay(-1)}>
              <MaterialCommunityIcons
                name="chevron-left"
                size={28}
                color="#FFFFFF"
              />
            </TouchableOpacity>
            <View style={{ alignItems: "center" }}>
              <Text style={styles.headerDate}>{dayStr}</Text>
              <Text style={styles.headerSubtitle}>Mi Diario</Text>
            </View>
            <TouchableOpacity onPress={() => changeDay(1)}>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>

          {/* Resumen con donut */}
          <View style={styles.summaryRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryTitle}>Calorías Totales</Text>
              <Text style={styles.summaryGoal}>Objetivo: 2000 kcal</Text>
              <View style={styles.summaryGrid}>
                <View style={styles.summaryGridItem}>
                  <Text style={styles.metricNumber}>510</Text>
                  <Text style={styles.metricLabel}>Restantes</Text>
                </View>
                <View style={styles.summaryGridItem}>
                  <Text style={[styles.metricNumber, { color: "#4be280" }]}>
                    300
                  </Text>
                  <Text style={styles.metricLabel}>Ejercicio</Text>
                </View>
                <View style={styles.summaryGridItem}>
                  <Text style={styles.metricNumber}>75%</Text>
                  <Text style={styles.metricLabel}>Completado</Text>
                </View>
              </View>
            </View>
            <View style={styles.donutBox}>
              <NutritionDonutChart
                calories={1490}
                protein={60}
                carbs={180}
                fat={45}
              />
            </View>
          </View>
        </View>

        {/* Banner de imagen */}
        <View style={styles.imageBannerContainer}>
          <Image
            source={require("@/assets/images/menuecomidas.png")}
            style={styles.imageBanner}
            resizeMode="cover"
          />
        </View>

        {/* Modo semanal */}
        <View style={[styles.weeklyCard, { backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF" }]}>
          <View style={styles.weeklyHeader}>
            <Text style={[styles.weeklyTitle, { color: isDark ? "#FFFFFF" : "#000000" }]}>Modo semanal 📊</Text>
            <Text style={[styles.weeklySubtitle, { color: isDark ? "#BBBBBB" : "#666666" }]}>Promedio: {weeklyAvg} kcal</Text>
          </View>
          <View style={styles.barsContainer}>
            {weeklyCalories.map((val, i) => {
              const h = Math.max(8, Math.round((val / weeklyMax) * 120));
              const active = i === currentWeekIndex;
              return (
                <View key={i} style={styles.barWrapper}>
                  <Text style={styles.barValue}>{val}</Text>
                  <View style={[styles.bar, { height: h, backgroundColor: active ? "#1DB854" : "#A7F3D0", borderColor: active ? "#059669" : "transparent", borderWidth: active ? 1 : 0 }]} />
                  <Text style={styles.weekLabel}>{weekLabels[i]}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Alertas inteligentes */}
        <View style={styles.alertsCard}>
          <Text style={styles.alertsTitle}>Alertas inteligentes 🧠</Text>
          {alerts.length === 0 ? (
            <Text style={styles.alertText}>
              Sin alertas por ahora. ¡Vas bien!
            </Text>
          ) : (
            alerts.map((a, i) => (
              <View
                key={i}
                style={[
                  styles.alertRow,
                  a.type === "warn"
                    ? styles.alertWarn
                    : a.type === "ok"
                      ? styles.alertOk
                      : styles.alertInfo,
                ]}
              >
                <Text style={styles.alertText}>{a.text}</Text>
              </View>
            ))
          )}
        </View>

        {/* Tarjeta de comida */}
        {meals.map((meal, idx) => (
          <View
            key={idx}
            style={[
              styles.mealCard,
              { backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF" },
            ]}
          >
            <View style={styles.mealHeader}>
              <View style={styles.mealHeaderLeft}>
                <View style={styles.mealIconCircle}>
                  <MaterialCommunityIcons
                    name={meal.icon}
                    size={18}
                    color="#FFFFFF"
                  />
                </View>
                <View>
                  <Text
                    style={[
                      styles.mealTitle,
                      { color: isDark ? "#FFFFFF" : "#000000" },
                    ]}
                  >
                    {meal.name}
                  </Text>
                  <Text
                    style={[
                      styles.mealTime,
                      { color: isDark ? "#BBBBBB" : "#666666" },
                    ]}
                  >
                    {meal.time}
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text
                  style={[
                    styles.mealKcal,
                    { color: isDark ? "#FFFFFF" : "#000000" },
                  ]}
                >
                  {meal.kcal} kcal
                </Text>
                <Text
                  style={[
                    styles.mealGoal,
                    { color: isDark ? "#BBBBBB" : "#666666" },
                  ]}
                >
                  de {meal.goal} kcal
                </Text>
              </View>
            </View>
            <View style={styles.mealProgressBar}>
              <View
                style={[
                  styles.mealProgressFill,
                  { width: `${Math.min(100, (meal.kcal / meal.goal) * 100)}%` },
                ]}
              />
            </View>

            {/* Lista de alimentos */}
            {meal.items.map((it, i) => (
              <View
                key={i}
                style={[
                  styles.foodRow,
                  { backgroundColor: isDark ? "#111" : "#F9FAFB" },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.foodName,
                      { color: isDark ? "#FFFFFF" : "#000000" },
                    ]}
                  >
                    {it.name}
                  </Text>
                  <Text
                    style={[
                      styles.foodTime,
                      { color: isDark ? "#BBBBBB" : "#666666" },
                    ]}
                  >
                    {it.time}
                  </Text>
                </View>
                <View style={styles.chipsRow}>
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{it.kcal} kcal</Text>
                  </View>
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{it.protein}g Proteína</Text>
                  </View>
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{it.carbs}g Carbos</Text>
                  </View>
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{it.fat}g Grasas</Text>
                  </View>
                </View>
                <View style={styles.foodActions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => {
                      setSelectedMealIndex(idx);
                      setShowAddFood(true);
                      setFoodForm({
                        name: it.name,
                        kcal: String(it.kcal),
                        protein: String(it.protein),
                        carbs: String(it.carbs),
                        fat: String(it.fat),
                      });
                    }}
                  >
                    <MaterialCommunityIcons
                      name="pencil"
                      size={18}
                      color="#4B5563"
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => {
                      setMeals((prev) => {
                        const copy = [...prev];
                        const list = [...copy[idx].items];
                        list.splice(i, 1);
                        copy[idx] = {
                          ...copy[idx],
                          items: list,
                          kcal: recalcMealKcal(list),
                        };
                        return copy;
                      });
                    }}
                  >
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color="#EF4444"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>

      {/* Botones inferiores */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: "#1DB854" }]}
          onPress={() => {
            setSelectedMealIndex(0);
            setFoodForm({
              name: "",
              kcal: "",
              protein: "",
              carbs: "",
              fat: "",
            });
            setShowAddFood(true);
          }}
        >
          <MaterialCommunityIcons name="plus" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Agregar Alimento</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.scanBtn]}
          onPress={() => setShowScanner(true)}
        >
          <MaterialCommunityIcons
            name="barcode-scan"
            size={18}
            color="#1DB854"
          />
          <Text style={styles.scanBtnText}>Escanear</Text>
        </TouchableOpacity>
      </View>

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
          <View
            style={[
              styles.resultContainer,
              { backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF" },
            ]}
          >
            {isFetching ? (
              <View style={{ padding: 20, alignItems: "center" }}>
                <ActivityIndicator size="large" color="#1DB854" />
                <Text
                  style={{
                    marginTop: 12,
                    color: isDark ? "#FFFFFF" : "#000000",
                  }}
                >
                  Buscando información nutricional...
                </Text>
              </View>
            ) : nutrition ? (
              <View>
                <Text
                  style={[
                    styles.resultTitle,
                    { color: isDark ? "#FFFFFF" : "#000000" },
                  ]}
                >
                  Resultado del escaneo{lastBarcode ? ` (${lastBarcode})` : ""}
                </Text>
                <NutritionDonutChart
                  calories={nutrition.calories}
                  protein={nutrition.protein}
                  carbs={nutrition.carbs}
                  fat={nutrition.fat}
                />
                <View style={{ marginTop: 12 }}>
                  <Text
                    style={{
                      color: isDark ? "#FFFFFF" : "#000000",
                      marginBottom: 4,
                    }}
                  >
                    Calorías: {Math.round(nutrition.calories)} kcal
                  </Text>
                  <Text
                    style={{
                      color: isDark ? "#FFFFFF" : "#000000",
                      marginBottom: 4,
                    }}
                  >
                    Proteínas: {nutrition.protein} g
                  </Text>
                  <Text
                    style={{
                      color: isDark ? "#FFFFFF" : "#000000",
                      marginBottom: 4,
                    }}
                  >
                    Carbohidratos: {nutrition.carbs} g
                  </Text>
                  <Text
                    style={{
                      color: isDark ? "#FFFFFF" : "#000000",
                      marginBottom: 8,
                    }}
                  >
                    Grasas: {nutrition.fat} g
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setShowNutrition(false)}
                >
                  <Text style={styles.closeBtnText}>Cerrar</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
      {/* Add Food Modal */}
      <Modal
        visible={showAddFood}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddFood(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.resultContainer,
              { backgroundColor: isDark ? "#1A1A1A" : "#FFFFFF" },
            ]}
          >
            <Text
              style={[
                styles.resultTitle,
                { color: isDark ? "#FFFFFF" : "#000000" },
              ]}
            >
              Agregar alimento
            </Text>

            {/* Selector de comida destino */}
            <View
              style={{
                flexDirection: "row",
                gap: 8,
                marginBottom: 8,
                flexWrap: "wrap",
              }}
            >
              {meals.map((m, idx) => (
                <TouchableOpacity
                  key={m.name}
                  onPress={() => setSelectedMealIndex(idx)}
                  style={[
                    styles.mealPill,
                    {
                      backgroundColor:
                        selectedMealIndex === idx ? "#E8FFF2" : "#F3F4F6",
                      borderColor:
                        selectedMealIndex === idx ? "#1DB854" : "#E5E7EB",
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selectedMealIndex === idx ? "#1DB854" : "#111827",
                      fontWeight: "700",
                      fontSize: 12,
                    }}
                  >
                    {m.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ gap: 8 }}>
              <TextInput
                placeholder="Nombre"
                placeholderTextColor={isDark ? "#AAAAAA" : "#999999"}
                value={foodForm.name}
                onChangeText={(t) => setFoodForm((f) => ({ ...f, name: t }))}
                style={[
                  styles.input,
                  {
                    color: isDark ? "#FFFFFF" : "#000000",
                    borderColor: "#E5E7EB",
                  },
                ]}
              />
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  placeholder="kcal"
                  placeholderTextColor={isDark ? "#AAAAAA" : "#999999"}
                  keyboardType="numeric"
                  value={foodForm.kcal}
                  onChangeText={(t) => setFoodForm((f) => ({ ...f, kcal: t }))}
                  style={[
                    styles.inputHalf,
                    {
                      color: isDark ? "#FFFFFF" : "#000000",
                      borderColor: "#E5E7EB",
                    },
                  ]}
                />
                <TextInput
                  placeholder="Proteína (g)"
                  placeholderTextColor={isDark ? "#AAAAAA" : "#999999"}
                  keyboardType="numeric"
                  value={foodForm.protein}
                  onChangeText={(t) =>
                    setFoodForm((f) => ({ ...f, protein: t }))
                  }
                  style={[
                    styles.inputHalf,
                    {
                      color: isDark ? "#FFFFFF" : "#000000",
                      borderColor: "#E5E7EB",
                    },
                  ]}
                />
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  placeholder="Carbos (g)"
                  placeholderTextColor={isDark ? "#AAAAAA" : "#999999"}
                  keyboardType="numeric"
                  value={foodForm.carbs}
                  onChangeText={(t) => setFoodForm((f) => ({ ...f, carbs: t }))}
                  style={[
                    styles.inputHalf,
                    {
                      color: isDark ? "#FFFFFF" : "#000000",
                      borderColor: "#E5E7EB",
                    },
                  ]}
                />
                <TextInput
                  placeholder="Grasas (g)"
                  placeholderTextColor={isDark ? "#AAAAAA" : "#999999"}
                  keyboardType="numeric"
                  value={foodForm.fat}
                  onChangeText={(t) => setFoodForm((f) => ({ ...f, fat: t }))}
                  style={[
                    styles.inputHalf,
                    {
                      color: isDark ? "#FFFFFF" : "#000000",
                      borderColor: "#E5E7EB",
                    },
                  ]}
                />
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                gap: 8,
                marginTop: 12,
              }}
            >
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: "#F3F4F6" }]}
                onPress={() => setShowAddFood(false)}
              >
                <Text style={[styles.smallBtnText, { color: "#111827" }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: "#1DB854" }]}
                onPress={() => {
                  const name = foodForm.name.trim();
                  const kcal = Number(foodForm.kcal) || 0;
                  const protein = Number(foodForm.protein) || 0;
                  const carbs = Number(foodForm.carbs) || 0;
                  const fat = Number(foodForm.fat) || 0;
                  if (!name || kcal <= 0) {
                    setShowAddFood(false);
                    return;
                  }
                  setMeals((prev) => {
                    const copy = [...prev];
                    const list = [...copy[selectedMealIndex].items];
                    list.push({
                      name,
                      time: new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      }),
                      kcal,
                      protein,
                      carbs,
                      fat,
                    });
                    copy[selectedMealIndex] = {
                      ...copy[selectedMealIndex],
                      items: list,
                      kcal: recalcMealKcal(list),
                    };
                    return copy;
                  });
                  setShowAddFood(false);
                }}
              >
                <Text style={[styles.smallBtnText, { color: "#FFFFFF" }]}>
                  Guardar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerDate: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#E6FFEF",
    fontSize: 12,
    textAlign: "center",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  summaryTitle: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  summaryGoal: { color: "#E6FFEF", fontSize: 12, marginBottom: 12 },
  summaryGrid: { flexDirection: "row", gap: 16 },
  summaryGridItem: { alignItems: "center" },
  metricNumber: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
  metricLabel: { color: "#E6FFEF", fontSize: 11 },
  donutBox: { width: 160, alignItems: "center", justifyContent: "center" },

  mealCard: {
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    marginTop: -24,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  mealHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  mealHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  mealIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FF8C42",
    alignItems: "center",
    justifyContent: "center",
  },
  mealTitle: { fontSize: 14, fontWeight: "800" },
  mealTime: { fontSize: 12 },
  mealKcal: { fontSize: 14, fontWeight: "800" },
  mealGoal: { fontSize: 11 },
  mealProgressBar: {
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 10,
  },
  mealProgressFill: { height: 4, backgroundColor: "#FF8C42" },

  foodRow: { borderRadius: 12, padding: 12, marginBottom: 10 },
  foodName: { fontSize: 14, fontWeight: "700" },
  foodTime: { fontSize: 11 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  chip: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  chipText: { fontSize: 11, color: "#111827", fontWeight: "700" },
  foodActions: { flexDirection: "row", gap: 8, marginTop: 8 },

  imageBannerContainer: { marginHorizontal: 16, marginTop: 12, marginBottom: 8 },
  imageBanner: { width: "100%", height: 190, borderRadius: 12 },

  weeklyCard: { marginHorizontal: 16, padding: 12, borderRadius: 12, marginTop: 8, marginBottom: 8, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  weeklyHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  weeklyTitle: { fontSize: 14, fontWeight: "800" },
  weeklySubtitle: { fontSize: 12, fontWeight: "700" },
  barsContainer: { height: 160, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  barWrapper: { alignItems: "center", justifyContent: "flex-end", gap: 4, flex: 1 },
  bar: { width: 18, borderRadius: 6 },
  barValue: { fontSize: 10, color: "#0F172A", fontWeight: "700", marginBottom: 4 },
  weekLabel: { fontSize: 11, color: "#0F172A", fontWeight: "700", marginTop: 4, textTransform: "uppercase" },

  alertsCard: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
  },
  alertsTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },
  alertRow: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  alertWarn: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  alertOk: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#D1FAE5",
  },
  alertInfo: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  alertText: { color: "#0F172A", fontSize: 12, fontWeight: "700" },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  bottomActions: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 24,
  },
  addBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: "#E8FFF2",
  },
  scanBtnText: { color: "#1DB854", fontWeight: "800", fontSize: 13 },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  resultContainer: {
    borderRadius: 16,
    padding: 20,
    width: "85%",
    maxWidth: 400,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  inputHalf: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  smallBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  smallBtnText: { fontWeight: "800" },
  mealPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
});
