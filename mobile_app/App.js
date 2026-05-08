import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import CryptoJS from 'react-native-crypto-js';

const ENCRYPTION_KEY = 'jarvis-secret-key-32-chars-long!!!';

export default function App() {
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Welcome back, Sir. JARVIS mobile interface initialized.' }]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('CONNECTING...');
  const ws = useRef(null);

  const decryptMessage = (b64Data) => {
    try {
      const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_KEY.padEnd(32).substring(0, 32));
      const encryptedData = CryptoJS.enc.Base64.parse(b64Data);

      const iv = CryptoJS.lib.WordArray.create(encryptedData.words.slice(0, 4));
      const ciphertext = CryptoJS.lib.WordArray.create(encryptedData.words.slice(4));

      const decrypted = CryptoJS.AES.decrypt(
        { ciphertext: ciphertext },
        key,
        { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
      );

      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      console.error("Decryption error", e);
      return "Decryption failed";
    }
  };

  const encryptMessage = (text) => {
    const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_KEY.padEnd(32).substring(0, 32));
    const iv = CryptoJS.lib.WordArray.random(16);
    const encrypted = CryptoJS.AES.encrypt(text, key, { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 });

    const combined = iv.concat(encrypted.ciphertext);
    return CryptoJS.enc.Base64.stringify(combined);
  };

  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:8000/ws');

    ws.current.onopen = () => setStatus('CONNECTED');
    ws.current.onmessage = (e) => {
      const decrypted = decryptMessage(e.data);
      setMessages(prev => [...prev, { role: 'assistant', content: decrypted }]);
    };
    ws.current.onerror = (e) => setStatus('ERROR');
    ws.current.onclose = () => setStatus('DISCONNECTED');

    return () => ws.current.close();
  }, []);

  const sendMessage = () => {
    if (!input || !ws.current) return;

    const payload = JSON.stringify({ text: input, context: { source: 'mobile' } });
    const encrypted = encryptMessage(payload);

    ws.current.send(encrypted);
    setMessages(prev => [...prev, { role: 'user', content: input }]);
    setInput('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>JARVIS MOBILE</Text>
        <Text style={[styles.status, { color: status === 'CONNECTED' ? '#00f2ff' : '#ff3333' }]}>{status}</Text>
      </View>
      <ScrollView style={styles.chatBox}>
        {messages.map((m, i) => (
          <View key={i} style={m.role === 'user' ? styles.userMsg : styles.jarvisMsg}>
            <Text style={styles.msgText}>{m.content}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Message JARVIS..."
          placeholderTextColor="#666"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendText}>SEND</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 50 },
  header: { padding: 15, borderBottomWidth: 1, borderColor: '#1a1a1a' },
  status: { fontSize: 10, textAlign: 'center', fontWeight: 'bold' },
  title: { color: '#00f2ff', fontSize: 24, textAlign: 'center', fontWeight: 'bold' },
  chatBox: { flex: 1, padding: 20 },
  userMsg: { alignSelf: 'flex-end', backgroundColor: '#0044ff', padding: 12, borderRadius: 15, marginBottom: 12, maxWidth: '85%' },
  jarvisMsg: { alignSelf: 'flex-start', backgroundColor: '#1a1a1a', padding: 12, borderRadius: 15, marginBottom: 12, maxWidth: '85%', borderLeftWidth: 3, borderLeftColor: '#00f2ff' },
  msgText: { color: '#fff', fontSize: 14 },
  inputContainer: { flexDirection: 'row', padding: 20, borderTopWidth: 1, borderColor: '#1a1a1a' },
  input: { flex: 1, color: '#fff', backgroundColor: '#111', padding: 12, borderRadius: 10 },
  sendBtn: { marginLeft: 10, justifyContent: 'center', padding: 15, backgroundColor: '#00f2ff', borderRadius: 10 },
  sendText: { color: '#000', fontWeight: 'bold' }
});
