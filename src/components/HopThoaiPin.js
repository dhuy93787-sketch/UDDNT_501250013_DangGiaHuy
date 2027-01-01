import { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MAU } from "../theme/mauSac";

// Modal nhập mã PIN để mở bài nhật ký riêng tư
export default function HopThoaiPin({ visible, maPinDung, onDong, onThanhCong }) {
  const [pinNhap, setPinNhap] = useState("");
  const [baoLoi, setBaoLoi] = useState("");

  // Xóa ô nhập mỗi khi mở lại hộp thoại
  useEffect(() => {
    if (visible) {
      setPinNhap("");
      setBaoLoi("");
    }
  }, [visible]);

  const kiemTraPin = () => {
    if (pinNhap.trim() === maPinDung) {
      setBaoLoi("");
      onThanhCong();
    } else {
      setBaoLoi("Mã PIN chưa đúng. Vui lòng thử lại!");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDong}>
      <KeyboardAvoidingView
        style={styles.nenMo}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.hop}>
          <View style={styles.vongIcon}>
            <Ionicons name="lock-closed" size={24} color={MAU.xanhReu} />
          </View>

          <Text style={styles.tieuDe}>Trang nhật ký riêng tư</Text>
          <Text style={styles.moTa}>
            Nhập mã PIN 4 số để mở khóa nội dung này
          </Text>

          <TextInput
            style={styles.oNhapPin}
            value={pinNhap}
            onChangeText={(text) => {
              setPinNhap(text.replace(/[^0-9]/g, ""));
              setBaoLoi("");
            }}
            placeholder="••••"
            placeholderTextColor={MAU.chuMo}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            autoFocus
          />

          {baoLoi ? <Text style={styles.chuLoi}>{baoLoi}</Text> : null}

          <View style={styles.hangNut}>
            <Pressable style={styles.nutHuy} onPress={onDong}>
              <Text style={styles.chuNutHuy}>Hủy</Text>
            </Pressable>

            <Pressable style={styles.nutMoKhoa} onPress={kiemTraPin}>
              <Text style={styles.chuNutMoKhoa}>Mở khóa</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  nenMo: {
    flex: 1,
    backgroundColor: "rgba(38, 35, 31, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  hop: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: MAU.theGiay,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    alignItems: "center",
  },
  vongIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: MAU.xanhReuNhat,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  tieuDe: {
    fontSize: 18,
    fontWeight: "700",
    color: MAU.chuChinh,
  },
  moTa: {
    fontSize: 13,
    color: MAU.chuPhu,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  oNhapPin: {
    width: "100%",
    backgroundColor: MAU.nenGiay,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    borderRadius: 12,
    paddingVertical: 12,
    fontSize: 22,
    letterSpacing: 10,
    textAlign: "center",
    color: MAU.chuChinh,
    fontWeight: "700",
  },
  chuLoi: {
    color: MAU.nguyHiem,
    fontSize: 12,
    marginTop: 8,
    fontWeight: "600",
  },
  hangNut: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
    width: "100%",
  },
  nutHuy: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: MAU.nenGiay,
    alignItems: "center",
  },
  chuNutHuy: {
    color: MAU.chuPhu,
    fontWeight: "700",
  },
  nutMoKhoa: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: MAU.xanhReu,
    alignItems: "center",
  },
  chuNutMoKhoa: {
    color: MAU.trang,
    fontWeight: "700",
  },
});
