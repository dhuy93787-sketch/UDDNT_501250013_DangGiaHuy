import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY_NHAT_KY = "@nhat_ky_danh_sach_v1";
const KEY_MA_PIN = "@nhat_ky_ma_pin_v1";

// Đọc danh sách nhật ký từ AsyncStorage
export const taiDanhSachNhatKy = async () => {
  try {
    const duLieu = await AsyncStorage.getItem(KEY_NHAT_KY);
    return duLieu ? JSON.parse(duLieu) : null;
  } catch (loi) {
    console.log("Lỗi đọc danh sách nhật ký:", loi);
    return null;
  }
};

// Lưu danh sách nhật ký xuống AsyncStorage
export const luuDanhSachNhatKy = async (danhSach) => {
  try {
    await AsyncStorage.setItem(KEY_NHAT_KY, JSON.stringify(danhSach));
  } catch (loi) {
    console.log("Lỗi lưu danh sách nhật ký:", loi);
  }
};

// Đọc mã PIN khóa mục riêng tư
export const taiMaPin = async () => {
  try {
    return await AsyncStorage.getItem(KEY_MA_PIN);
  } catch (loi) {
    console.log("Lỗi đọc mã PIN:", loi);
    return null;
  }
};

// Lưu mã PIN mới
export const luuMaPin = async (pinMoi) => {
  try {
    await AsyncStorage.setItem(KEY_MA_PIN, pinMoi);
  } catch (loi) {
    console.log("Lỗi lưu mã PIN:", loi);
  }
};
