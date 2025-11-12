import React, { useRef, useEffect } from "react";
import { View, Animated, StyleSheet } from "react-native";

export default function Loader() {
    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: false }),
                Animated.timing(anim, { toValue: 2, duration: 300, useNativeDriver: false }),
                Animated.timing(anim, { toValue: 3, duration: 300, useNativeDriver: false }),
            ])
        ).start();
    }, []);

    const leftDotColor = anim.interpolate({
        inputRange: [0, 1, 2, 3],
        outputRange: ["#2B60DE", "rgba(179, 179, 249, 1)", "#2B60DE", "#2B60DE"],
    });

    const rightDotColor = anim.interpolate({
        inputRange: [0, 1, 2, 3],
        outputRange: ["rgba(179, 179, 249, 1)", "#2B60DE", "rgba(179, 179, 249, 1)", "#2B60DE"],
    });

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.dot, { backgroundColor: leftDotColor }]} />
            <View style={styles.centerDot} />
            <Animated.View style={[styles.dot, { backgroundColor: rightDotColor }]} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        margin: 20,
        width: 30,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    dot: {
        width: 7,
        height: 7,
        borderRadius: 50,
    },
    centerDot: {
        width: 7,
        height: 7,
        borderRadius: 50,
        backgroundColor: "#2B60DE",
    },
});
