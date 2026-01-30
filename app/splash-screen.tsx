import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";

export default function SplashScreen() {
  console.log("Rendering splash screen");
  return (
    <View style={styles.container}>
      <Animated.View entering={FadeIn.duration(1200)}>
        <View style={styles.contentContainer}>
          <Animated.View entering={ZoomIn.duration(1200).springify()}>
            <Image
              source={require("@/assets/images/nutri-splash.png")}
              style={styles.logo}
              contentFit="contain"
              priority="high"
            />
          </Animated.View>

          <Animated.View
            style={styles.titleContainer}
            entering={FadeIn.duration(1200).delay(400)}
          >
            <Text style={styles.title}>Nutri</Text>
            <Text style={styles.titlePlus}>+</Text>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1DB854",
  },
  contentContainer: {
    alignItems: "center",
    gap: 20,
  },
  logo: {
    width: 250,
    height: 250,
    borderRadius: 125,
    overflow: "hidden",
  },
  titleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 48,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 2,
    fontStyle: "italic",
  },
  titlePlus: {
    fontSize: 56,
    fontWeight: "900",
    color: "#FFD700",
    marginLeft: -5,
    marginTop: -5,
  },
});
