import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";

export type Nutrition = {
  calories: number;
  protein: number; // g
  carbs: number; // g
  fat: number; // g
};

const COLORS = {
  calories: "#FF9D3D",
  protein: "#4CAF50",
  carbs: "#1BB8A0",
  fat: "#9D4EDD",
};

function polarToCartesian(cx: number, cy: number, r: number, angle: number) {
  const a = ((angle - 90) * Math.PI) / 180.0;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arcLengthToDasharray(radius: number, startAngle: number, sweepAngle: number) {
  const circumference = 2 * Math.PI * radius;
  const length = (sweepAngle / 360) * circumference;
  return `${length} ${circumference - length}`;
}

export default function NutritionDonutChart({ calories, protein, carbs, fat }: Nutrition) {
  const size = 180;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;

  // Normalizamos proteína, carbohidrato, grasa para el donut (macros). Dejamos calorías como etiqueta.
  const totalMacros = Math.max(protein + carbs + fat, 1);
  const segments = [
    { key: "protein", value: protein, color: COLORS.protein },
    { key: "carbs", value: carbs, color: COLORS.carbs },
    { key: "fat", value: fat, color: COLORS.fat },
  ];

  let currentAngle = 0;

  return (
    <View style={styles.wrapper}>
      <Svg width={size} height={size}>
        {/* Fondo */}
        <Circle cx={cx} cy={cy} r={radius} stroke="#eee" strokeWidth={strokeWidth} fill="none" />
        {segments.map((seg, idx) => {
          const sweep = (seg.value / totalMacros) * 360;
          const dasharray = arcLengthToDasharray(radius, 0, sweep);
          const circle = (
            <Circle
              key={seg.key}
              cx={cx}
              cy={cy}
              r={radius}
              stroke={seg.color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={dasharray}
              strokeDashoffset={0}
              transform={`rotate(${currentAngle} ${cx} ${cy})`}
              strokeLinecap="butt"
            />
          );
          currentAngle += sweep;
          return circle;
        })}
      </Svg>

      <View style={styles.centerLabel}>
        <Text style={styles.kcal}>{Math.round(calories)} kcal</Text>
        <Text style={styles.subLabel}>por 100g</Text>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendRow}>
          <View style={[styles.swatch, { backgroundColor: COLORS.protein }]} />
          <Text style={styles.legendText}>Proteína: {protein}g</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.swatch, { backgroundColor: COLORS.carbs }]} />
          <Text style={styles.legendText}>Carbohidratos: {carbs}g</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.swatch, { backgroundColor: COLORS.fat }]} />
          <Text style={styles.legendText}>Grasas: {fat}g</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", justifyContent: "center" },
  centerLabel: { position: "absolute", alignItems: "center" },
  kcal: { fontSize: 18, fontWeight: "800", color: "#000" },
  subLabel: { fontSize: 11, color: "#666" },
  legend: { marginTop: 12, gap: 6 },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  swatch: { width: 12, height: 12, borderRadius: 2 },
  legendText: { fontSize: 13, color: "#000" },
});
