import * as FileSystem from 'expo-file-system/legacy';   // ← Dòng này là fix chính
import { Asset } from 'expo-asset';

const DICTIONARIES = {
  'en-vi': require('../../assets/dictionaries/en-vi.txt'),
  // Sau này thêm ngôn ngữ khác ở đây
};

class DictionaryService {
  constructor() {
    this.dictionary = new Map();
    this.loadedLang = null;
  }

  async loadDictionary(langPair = 'en-vi') {
    if (this.loadedLang === langPair) return true;

    try {
      const assetModule = DICTIONARIES[langPair];
      if (!assetModule) {
        throw new Error(`Dictionary ${langPair} không tồn tại!`);
      }

      const asset = Asset.fromModule(assetModule);
      await asset.downloadAsync();

      const fileUri = asset.localUri ?? asset.uri;

      if (!fileUri) {
        throw new Error('Không lấy được đường dẫn file dictionary');
      }

      // Sử dụng legacy API
      const content = await FileSystem.readAsStringAsync(fileUri);

      this.dictionary.clear();
      const lines = content.split('\n').filter(line => line.trim() !== '');

      lines.forEach(line => {
        const parts = line.split('|').map(s => s.trim());
        if (parts.length >= 2) {
          const [word, translation, description = 'Không có mô tả'] = parts;
          this.dictionary.set(word.toLowerCase(), { 
            translation, 
            description 
          });
        }
      });

      this.loadedLang = langPair;
      console.log(`✅ Đã tải dictionary ${langPair} thành công (${this.dictionary.size} từ)`);
      return true;

    } catch (error) {
      console.error('❌ Lỗi load dictionary:', error.message || error);
      throw error;
    }
  }

  getTranslation(word) {
    if (!word) return null;
    return this.dictionary.get(word.toLowerCase().trim()) || null;
  }
}

export default new DictionaryService();