import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, KeyboardAvoidingView, Platform, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Markdown from 'react-native-markdown-display';
import * as Clipboard from 'expo-clipboard';
import { MaterialIcons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useState } from 'react';
import Loader from './Loader';
import NetworkError from './NetworkError';

const ChatScreen = () => {
    const insets = useSafeAreaInsets();
    let flatListRef;
    const [toggle, setToggle] = useState(true);
    const [welcome, setWelcome] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [idCount, setIdCount] = useState(1);
    const [prompt, setPrompt] = useState("");
    const [reply, setReply] = useState("");
    const [messages, setMessages] = useState([
    ]);

    const mdStylesToUse = useMemo(
        () => StyleSheet.flatten(toggle ? markdownDark : markdownLight),
        [toggle]
    );
    async function generateResponse() {
        if (!prompt.trim()) return;
        try {
            const userPrompt = prompt.trim();
            setWelcome(false);
            setError(false);
            setLoading(true);
            setPrompt("");
            setMessages(prev => [...prev, { id: idCount, user: userPrompt, bot: null }]);

            const res = await fetch("https://mrbot-server.onrender.com/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: userPrompt }),
            })

            if (!res.ok) throw new Error("Network response was not ok");

            const data = await res.json();
            const botReply = data.reply;
            setReply(botReply);
            setLoading(false);
            setMessages(prev => [...prev, { id: idCount + 1, user: null, bot: botReply }]);
        } catch (err) {
            setLoading(false);
            setError(true);
        }
        finally {
            setIdCount(idCount + 2);
        }
    }

    const theme = toggle ? darkTheme : lightTheme;

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
            <StatusBar style={toggle ? 'light' : 'dark'} />
            <View style={[styles.navbar, { borderBottomColor: theme.border }]}>
                <View style={styles.leftSection}>
                    <Image source={require('./assets/icon.png')} style={styles.logo} />
                    <Text style={[styles.navText, { color: theme.text }]}>MrBot</Text>
                </View>
                <TouchableOpacity onPress={() => setToggle(!toggle)}>
                    <MaterialIcons
                        name={toggle ? 'toggle-on' : 'toggle-off'}
                        size={40}
                        color={toggle ? "#2B60DE" : "#ccc"}
                    />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                style={[styles.container, { backgroundColor: theme.background }]}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                {welcome ? (
                    <View style={[styles.container, styles.welcomeText]}>
                        <Image source={require('./assets/icon.png')} style={styles.logo}></Image>
                        <Text style={{ fontSize: 25, marginTop: 15, color: theme.text }}>Welcome to the chat</Text>
                        <Text style={{ fontSize: 12, margin: 10, color: theme.subtext }}>Explore your thoughts into ideas here</Text>
                    </View>
                ) : (
                    <FlatList
                        style={{ flex: 1 }}
                        data={messages}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <View>
                                {item.user &&
                                    <View style={[styles.messageContainer, { justifyContent: 'flex-end' }]}>
                                        <View style={[styles.messageText, { backgroundColor: theme.primary }]}>
                                            <Text style={styles.userMessageText}>{item.user}</Text>
                                        </View>
                                    </View>
                                }
                                {item.bot ? (
                                    <View style={[styles.messageContainer, { justifyContent: 'flex-start', alignItems: 'flex-start' }]}>
                                        <View style={{ alignItems: 'flex-start' }}>
                                            <View style={[styles.messageReply, { borderColor: theme.border }]}>
                                                <Markdown
                                                    style={mdStylesToUse}
                                                >{item.bot}</Markdown>
                                            </View>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                onPress={async () => {
                                                    await Clipboard.setStringAsync(item.bot);
                                                }}
                                                style={{ marginTop: 5, marginLeft: 5 }}
                                            >
                                                <MaterialIcons name={'copy-all'} size={20} color={theme.text} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ) : error ? (
                                    <NetworkError />
                                ) : (
                                    loading && item.id === idCount ? <Loader /> : null
                                )}
                            </View>
                        )}
                        ref={(ref) => { flatListRef = ref; }}
                        onContentSizeChange={() => flatListRef?.scrollToEnd({ animated: true })}
                        contentContainerStyle={{ padding: 10, paddingBottom: 10 }}
                        keyboardShouldPersistTaps="handled"
                    />
                )}

                <View style={[styles.inputContainer, { backgroundColor: theme.inputBg, borderTopColor: theme.border }]}>
                    <View style={[styles.inputBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                        <TextInput
                            style={[styles.input, { color: theme.text }]}
                            value={prompt}
                            onChangeText={setPrompt}
                            placeholder='Type something...'
                            placeholderTextColor={theme.placeholder}
                            multiline={true}
                            scrollEnabled={true}
                        />
                        <TouchableOpacity
                            style={[styles.inputIcon, { backgroundColor: prompt.trim() ? theme.primary : theme.placeholder }]}
                            onPress={generateResponse}
                            disabled={!prompt.trim()}
                        >
                            <MaterialIcons name='send' size={20} color='white' />
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
};

const lightTheme = {
    background: '#ffffff',
    text: '#000',
    subtext: '#333',
    primary: '#2B60DE',
    border: '#e4e4e4',
    inputBg: '#fff',
    placeholder: '#bcb3b3',
};

const darkTheme = {
    background: '#0B0B0B',
    text: '#FFFFFF',
    subtext: '#C0C0C0',
    primary: '#2B60DE',
    border: '#333',
    inputBg: '#0B0B0B',
    placeholder: '#777',
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1
    },
    container: {
        flex: 1
    },
    navbar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderBottomWidth: 1,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    logo: {
        width: 35,
        height: 35,
        borderRadius: 50,
        marginRight: 10
    },
    navText: {
        fontSize: 17,
        fontWeight: 'bold'
    },
    welcomeText: {
        alignItems: 'center',
        top: 70
    },
    messageContainer: {
        alignItems: 'flex-end',
        marginTop: 3,
        marginBottom: 5
    },
    messageText: {
        marginHorizontal: 10,
        marginVertical: 10,
        shadowColor: '#000',
        maxWidth: '75%',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.35,
        shadowRadius: 3.84,
        elevation: 3,
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 5,
    },
    userMessageText: {
        color: '#fff'
    },
    messageReply: {
        marginHorizontal: 0,
        marginVertical: 10,
        width: '100%',
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 3,
        borderTopWidth: 0.4,
        borderBottomWidth: 0.4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 10,
        borderTopWidth: 0.5,
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        width: '100%',
        borderWidth: 0.5,
        borderRadius: 25,
        paddingHorizontal: 12,
        paddingVertical: 3,
        marginHorizontal: 3,
    },
    input: {
        width: "90%",
        minHeight: 40,
        paddingTop: 10,
        paddingBottom: 10,
        borderRadius: 0
    },
    inputIcon: {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 50,
        width: 40,
        height: 40,
        shadowOffset: { width: 5, height: 6 },
        shadowOpacity: 0,
        shadowColor: "black",
        shadowRadius: 5,
        elevation: 2
    },
});


const markdownLight = StyleSheet.create({
    body: {
        color: lightTheme.text,
        fontSize: 14,
        lineHeight: 27,
    },
    paragraph: {
        marginBottom: 10,
    },
    text: {
        marginBottom: 10
    },
    heading1: {
        paddingTop: 10,
        paddingBottom: 5
    },
    heading2: {
        paddingTop: 10,
        paddingBottom: 5
    },
    heading3: {
        paddingTop: 10,
        paddingBottom: 5
    },
    heading4: {
        paddingTop: 10,
        paddingBottom: 5
    },
    hr: {
        backgroundColor: '#8e8e8eff',
        height: 0.3,
        marginVertical: 15,
        borderRadius: 2,
    },
    strong: {
        fontWeight: '900',
    },
    em: {
        fontStyle: 'italic',
    },
    code_inline: {
        backgroundColor: '#f1f1f1',
        color: '#2B60DE',
        fontFamily: 'System',
        borderRadius: 4,
    },
    code_block: {
        fontFamily: 'System',
        backgroundColor: '#f8f8f8',
        color: '#222',
        padding: 10,
        borderRadius: 6,
        marginVertical: 6,
    },
    fence: {
        fontFamily: 'System',
        fontSize: 12,
        lineHeight: 20,
        backgroundColor: '#d7dadeff',
        color: '#121212',
        borderWidth: 0.1,
        borderRadius: 10,
        borderLeftColor: '#2B60DE',
        borderLeftWidth: 3,
        padding: 15,
    },
    blockquote: {
        borderLeftColor: '#2B60DE',
        backgroundColor: '#f0f4ff',
        color: '#333',
        borderLeftWidth: 4,
        paddingLeft: 10,
        paddingVertical: 8,
        marginVertical: 10,
        borderRadius: 4,
    },
    bullet_list: {
        marginVertical: 8,
        paddingLeft: 5,
    },
    ordered_list: {
        marginVertical: 8,
        paddingLeft: 5,
    },
    list_item: {
        marginBottom: 3,
    },
    table: {
        borderWidth: 1,
        borderColor: '#444',
        borderRadius: 3,
        marginVertical: 10,
    },
    thead: {
        backgroundColor: '#e0e0e0ff',
    },
    tr: {
        borderBottomWidth: 0.5,
        borderColor: '#333',
        flexDirection: 'row',
    },
    th: {
        flex: 1,
        padding: 8,
        fontWeight: '700',
        color: '#000',
        borderRightWidth: 0.5,
        borderColor: '#333',
    },
    td: {
        flex: 1,
        padding: 8,
        color: '#000',
        borderRightWidth: 0.5,
        borderColor: '#333',
    },
});

const markdownDark = StyleSheet.create({
    body: {
        color: darkTheme.text,
        fontSize: 14,
        lineHeight: 27,
    },
    paragraph: {
        marginBottom: 10,
    },
    text: {
        marginBottom: 10
    },
    heading1: {
        paddingTop: 10,
        paddingBottom: 5
    },
    heading2: {
        paddingTop: 10,
        paddingBottom: 5
    },
    heading3: {
        paddingTop: 10,
        paddingBottom: 5
    },
    heading4: {
        paddingTop: 10,
        paddingBottom: 5
    },
    hr: {
        backgroundColor: '#484747ff',
        height: 0.3,
        marginVertical: 15,
        borderRadius: 2,
    },
    strong: {
        fontWeight: '900',
    },
    em: {
        fontStyle: 'italic',
    },
    code_inline: {
        backgroundColor: '#252525',
        color: '#2B60DE',
        fontFamily: 'System',
        borderRadius: 4,
    },
    code_block: {
        fontFamily: 'System',
        backgroundColor: '#121212',
        color: '#EAEAEA',
        padding: 10,
        borderRadius: 6,
        marginVertical: 6,
    },
    fence: {
        fontFamily: 'System',
        fontSize: 12,
        lineHeight: 20,
        backgroundColor: '#121212',
        color: '#dfe1e5ff',
        borderWidth: 0.1,
        borderRadius: 10,
        borderLeftColor: '#2B60DE',
        borderLeftWidth: 3,
        padding: 15,
    },
    blockquote: {
        borderLeftColor: '#2B60DE',
        backgroundColor: '#1A1A1A',
        color: '#E0E0E0',
        borderLeftWidth: 4,
        paddingLeft: 10,
        paddingVertical: 8,
        marginVertical: 10,
        borderRadius: 4,
    },
    bullet_list: {
        marginVertical: 8,
        paddingLeft: 5,
    },
    ordered_list: {
        marginVertical: 8,
        paddingLeft: 5,
    },
    list_item: {
        marginBottom: 3,
    },
    table: {
        borderWidth: 0.7,
        borderColor: '#444',
        borderRadius: 3,
        marginVertical: 10,
    },
    thead: {
        backgroundColor: '#1f1f1f',
    },
    tr: {
        borderBottomWidth: 0.5,
        borderColor: '#333',
        flexDirection: 'row',
    },
    th: {
        flex: 1,
        padding: 8,
        fontWeight: '700',
        color: '#ddd',
        borderRightWidth: 0.5,
        borderColor: '#333',
    },
    td: {
        flex: 1,
        padding: 8,
        color: '#ccc',
        borderRightWidth: 0.5,
        borderColor: '#333',
    },
});


export default ChatScreen;