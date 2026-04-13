import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import dictionaryService from './src/services/DictionaryService';
import ChatBubble from './src/components/ChatBubble';
import { globalStyles } from './src/styles/globalStyles';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef();

  // Tải dictionary khi app mở
  useEffect(() => {
    const init = async () => {
      await dictionaryService.loadDictionary('en-vi');
      // Thêm tin nhắn chào mừng
      setMessages([{
        id: '1',
        isUser: false,
        text: '👋 Xin chào! Tôi là trợ lý từ điển. Hãy nhập từ tiếng Anh cần dịch sang tiếng Việt.',
      }]);
    };
    init();
  }, []);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    // Thêm tin nhắn người dùng
    const userMsg = { id: Date.now().toString(), isUser: true, text: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Lấy kết quả dịch
    const result = dictionaryService.getTranslation(trimmed);

    // Thêm tin nhắn bot
    setTimeout(() => {
      let botText = '';
      if (result) {
        botText = `📖 **${trimmed}** → **${result.translation}**\n\n📝 ${result.description}`;
      } else {
        botText = `❌ Không tìm thấy từ "${trimmed}". Bạn có thể thử từ khác nhé!`;
      }

      const botMsg = { id: (Date.now() + 1).toString(), isUser: false, text: botText };
      setMessages(prev => [...prev, botMsg]);
      setIsLoading(false);

      // Cuộn xuống
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 600);
  };

  const renderItem = ({ item }) => (
    <ChatBubble isUser={item.isUser}>
      {item.text}
    </ChatBubble>
  );

  return (
    <SafeAreaView style={globalStyles.container}>
      {/* Header */}
      <View style={globalStyles.header}>
        <Text style={globalStyles.headerTitle}>📚 Từ Điển Chat</Text>
      </View>

      {/* Chat Area */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          style={globalStyles.chatContainer}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Input */}
        <View style={globalStyles.inputContainer}>
          <TextInput
            style={globalStyles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Nhập từ tiếng Anh cần dịch..."
            placeholderTextColor="#888"
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity style={globalStyles.sendButton} onPress={sendMessage}>
            <Ionicons name="send" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}