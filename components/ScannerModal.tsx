import React, { useEffect, useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, StyleProp, ViewStyle, Platform } from "react-native";

export type ScannerModalProps = {
  visible: boolean;
  onClose: () => void;
  onScanned: (barcode: string) => void;
  containerStyle?: StyleProp<ViewStyle>;
};

export default function ScannerModal({ visible, onClose, onScanned, containerStyle }: ScannerModalProps) {
  const [hasPermission, setHasPermission] = useState<null | boolean>(null);
  const [scanned, setScanned] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [Scanner, setScanner] = useState<any>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const request = async () => {
      setRequesting(true);
      try {
        setLoadError(null);
        if (Platform.OS === "web") {
          if (mounted) {
            setHasPermission(false);
            setLoadError("El escáner no está soportado en la web.");
          }
          return;
        }
        const mod = await import("expo-barcode-scanner");
        if (mounted) {
          // Guardamos el componente para renderizarlo dinámicamente
          // @ts-ignore
          setScanner(() => mod.BarCodeScanner);
        }
        const { status } = await mod.BarCodeScanner.requestPermissionsAsync();
        if (mounted) {
          setHasPermission(status === "granted");
        }
      } catch (e) {
        if (mounted) {
          setHasPermission(false);
          setLoadError("Módulo nativo del escáner no disponible. Si usas Expo Go, verifica que la app esté actualizada y el SDK coincida. Si usas un build nativo, ejecuta prebuild + run.");
        }
      } finally {
        if (mounted) {
          setRequesting(false);
          setScanned(false);
        }
      }
    };

    if (visible) {
      request();
    } else {
      setScanned(false);
    }

    return () => {
      mounted = false;
    };
  }, [visible]);

  const handleScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;
    setScanned(true);
    try {
      onScanned(data);
    } finally {
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, containerStyle]}>
          <Text style={styles.title}>Escanear producto</Text>
          {hasPermission === null || requesting ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#1DB854" />
              <Text style={styles.info}>Solicitando permisos de cámara...</Text>
            </View>
          ) : hasPermission === false ? (
            <View style={styles.center}>
              <Text style={styles.error}>{loadError ?? "Sin permisos de cámara."}</Text>
              <Text style={styles.info}>Concede permisos desde ajustes y vuelve a intentarlo.</Text>
            </View>
          ) : (
            <View style={styles.scannerBox}>
              {Scanner ? (
                <Scanner
                  onBarCodeScanned={scanned ? undefined : handleScanned}
                  style={StyleSheet.absoluteFillObject}
                />
              ) : (
                <View style={[styles.center, { flex: 1 }]}>
                  <ActivityIndicator size="large" color="#1DB854" />
                  <Text style={styles.info}>Cargando escáner...</Text>
                </View>
              )}
              <View style={styles.guide} />
            </View>
          )}

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  container: { width: "90%", maxWidth: 480, backgroundColor: "#fff", borderRadius: 16, padding: 16 },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 12, color: "#000" },
  center: { alignItems: "center", justifyContent: "center", paddingVertical: 24, gap: 8 },
  scannerBox: { width: "100%", height: 300, borderRadius: 12, overflow: "hidden", backgroundColor: "#000", marginBottom: 12 },
  guide: { position: "absolute", left: "10%", top: "20%", width: "80%", height: "60%", borderWidth: 2, borderColor: "#1DB854", borderRadius: 8 },
  info: { color: "#666", fontSize: 13, marginTop: 8, textAlign: "center" },
  error: { color: "#c00", fontWeight: "600" },
  cancelBtn: { marginTop: 8, backgroundColor: "#1DB854", paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  cancelText: { color: "#fff", fontWeight: "700" },
});
