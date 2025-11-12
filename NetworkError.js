import { View, Text, StyleSheet } from "react-native"

const NetworkError = () => {
    return (
        <View>
            <Text style={styles.text}>Network Error...</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    text: {
        color: '#8b8a8aff',
        paddingLeft: 5
    }
})

export default NetworkError;