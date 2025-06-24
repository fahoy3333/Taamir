import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import * as Animatable from "react-native-animatable";

const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <Animatable.View
        animation="rotate"
        iterationCount="infinite"
        easing="linear"
        duration={1500}
        style={styles.circle}
      >
        <ActivityIndicator size="large" color="#a67c52" />
      </Animatable.View>
    </View>
  );
};

export default LoadingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  circle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#f3e4d6",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#a67c52",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
});
