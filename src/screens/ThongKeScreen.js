import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { DANH_SACH_CAM_XUC } from "../data/duLieuMau";
import { MAU } from "../theme/mauSac";

// Kiểm tra 1 chuỗi ngày YYYY-MM-DD có nằm trong 7 ngày gần nhất không
const laTrong7NgayQua = (chuoiNgay) => {
  if (!chuoiNgay) return false;
  const ngayBai = new Date(chuoiNgay + "T00:00:00");
  if (isNaN(ngayBai.getTime())) return false;

  const homNay = new Date();
  homNay.setHours(23, 59, 59, 999);
  const bayNgayTruoc = new Date();
  bayNgayTruoc.setDate(bayNgayTruoc.getDate() - 6);
  bayNgayTruoc.setHours(0, 0, 0, 0);

  return ngayBai >= bayNgayTruoc && ngayBai <= homNay;
};

// Tab 2: Thống kê tâm trạng theo tuần (7 ngày gần nhất) + Cài đặt / Đổi mã PIN
// - Nhận props: danhSach, maPin (mã PIN hiện tại), onDoiMaPin (hàm lưu PIN mới)
export default function ThongKeScreen({ danhSach, maPin, onDoiMaPin }) {
  const insets = useSafeAreaInsets();
  // State cho form đổi mã PIN
  const [pinCu, setPinCu] = useState("");
  const [pinMoi, setPinMoi] = useState("");

  // Lọc các bài viết có ngày nằm trong 7 ngày gần nhất
  const baiTrongTuan = danhSach.filter((item) => laTrong7NgayQua(item.ngay));
  const tongTuan = baiTrongTuan.length;
  const tongRiengTu = danhSach.filter((item) => item.riengTu).length;

  // Tính số lượng và % của từng cảm xúc trong tuần để vẽ thanh tiến độ ngang
  const thongKeCamXuc = DANH_SACH_CAM_XUC.map((cx) => {
    const soLuong = baiTrongTuan.filter((b) => b.camXuc === cx.ma).length;
    const phanTram = tongTuan > 0 ? Math.round((soLuong / tongTuan) * 100) : 0;
    return { ...cx, soLuong, phanTram };
  });

  // Xử lý đổi mã PIN 4 số
  const xuLyDoiPin = async () => {
    if (pinCu.trim() !== maPin) {
      Alert.alert("Sai mã PIN cũ", "Mã PIN hiện tại bạn nhập chưa chính xác.");
      return;
    }
    if (!/^\d{4}$/.test(pinMoi.trim())) {
      Alert.alert("Mã PIN chưa hợp lệ", "Mã PIN mới phải gồm đúng 4 chữ số.");
      return;
    }

    await onDoiMaPin(pinMoi.trim());
    setPinCu("");
    setPinMoi("");
    Alert.alert("Thành công", "Đã cập nhật mã PIN mới cho sổ tay.");
  };

  return (
    <View style={styles.khung}>
      {/* Bìa đầu trang đồng bộ màu xanh rêu với Tab Sổ tay */}
      <View style={[styles.biaThongKe, { paddingTop: insets.top + 14 }]}>
        <Text style={styles.tieuDe}>Góc Nhìn Tuần Này</Text>
        <Text style={styles.moTa}>
          Theo dõi nhịp cảm xúc trong 7 ngày gần nhất của bạn
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.noiDungCuon}
          keyboardShouldPersistTaps="handled"
        >

          {/* 3 thẻ tóm tắt nhanh */}
          <View style={styles.hangTomTat}>
            <View style={styles.theSo}>
              <Text style={styles.soLon}>{tongTuan}</Text>
              <Text style={styles.nhanSo}>Bài tuần này</Text>
            </View>
            <View style={styles.theSo}>
              <Text style={styles.soLon}>{danhSach.length}</Text>
              <Text style={styles.nhanSo}>Tổng số trang</Text>
            </View>
            <View style={styles.theSo}>
              <Text style={[styles.soLon, { color: MAU.datNung }]}>
                {tongRiengTu}
              </Text>
              <Text style={styles.nhanSo}>Đang khóa PIN</Text>
            </View>
          </View>

          {/* Biểu đồ thanh ngang cảm xúc theo tuần */}
          <View style={styles.khoiThe}>
            <Text style={styles.tieuDeKhoi}>Thống kê tâm trạng (7 ngày)</Text>

            {thongKeCamXuc.map((item) => (
              <View key={item.ma} style={styles.dongThongKe}>
                <View style={styles.hangChuThongKe}>
                  <Text style={styles.tenCamXuc}>
                    {item.bieuTuong} {item.nhan}
                  </Text>
                  <Text style={styles.soLieuCamXuc}>
                    {item.soLuong} bài ({item.phanTram}%)
                  </Text>
                </View>

                <View style={styles.thanhNen}>
                  <View
                    style={[
                      styles.thanhTienDo,
                      {
                        width: `${item.phanTram}%`,
                        backgroundColor: item.mau,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>

          {/* Khu vực đổi mã PIN bảo mật */}
          <View style={styles.khoiThe}>
            <View style={styles.hangTieuDePin}>
              <Ionicons name="shield-checkmark" size={20} color={MAU.xanhReu} />
              <Text style={styles.tieuDeKhoi}>Bảo mật trang riêng tư</Text>
            </View>
            <Text style={styles.ghiChuPin}>
              Mã PIN mặc định ban đầu là 1234. Bạn có thể đổi sang mã 4 số riêng.
            </Text>

            <TextInput
              style={styles.oNhapPin}
              value={pinCu}
              onChangeText={(t) => setPinCu(t.replace(/[^0-9]/g, ""))}
              placeholder="Nhập mã PIN hiện tại (4 số)"
              placeholderTextColor={MAU.chuMo}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
            />

            <TextInput
              style={styles.oNhapPin}
              value={pinMoi}
              onChangeText={(t) => setPinMoi(t.replace(/[^0-9]/g, ""))}
              placeholder="Nhập mã PIN mới (4 số)"
              placeholderTextColor={MAU.chuMo}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
            />

            <Pressable style={styles.nutDoiPin} onPress={xuLyDoiPin}>
              <Text style={styles.chuNutDoiPin}>Cập nhật mã PIN</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  khung: {
    flex: 1,
    backgroundColor: MAU.nenGiay,
  },
  biaThongKe: {
    backgroundColor: MAU.xanhReu,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  noiDungCuon: {
    padding: 16,
    paddingBottom: 32,
  },
  tieuDe: {
    fontSize: 23,
    fontWeight: "800",
    color: MAU.trang,
  },
  moTa: {
    fontSize: 13,
    color: "#CBE0D7",
    marginTop: 4,
  },
  hangTomTat: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  theSo: {
    flex: 1,
    backgroundColor: MAU.theGiay,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: MAU.vienGiay,
  },
  soLon: {
    fontSize: 22,
    fontWeight: "800",
    color: MAU.xanhReu,
  },
  nhanSo: {
    fontSize: 11,
    color: MAU.chuPhu,
    marginTop: 2,
    fontWeight: "600",
  },
  khoiThe: {
    backgroundColor: MAU.theGiay,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    marginBottom: 16,
  },
  tieuDeKhoi: {
    fontSize: 16,
    fontWeight: "700",
    color: MAU.chuChinh,
  },
  dongThongKe: {
    marginTop: 14,
  },
  hangChuThongKe: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  tenCamXuc: {
    fontSize: 14,
    fontWeight: "600",
    color: MAU.chuChinh,
  },
  soLieuCamXuc: {
    fontSize: 13,
    color: MAU.chuPhu,
    fontWeight: "600",
  },
  thanhNen: {
    height: 10,
    backgroundColor: MAU.nenGiay,
    borderRadius: 99,
    overflow: "hidden",
  },
  thanhTienDo: {
    height: "100%",
    borderRadius: 99,
  },
  hangTieuDePin: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ghiChuPin: {
    fontSize: 12,
    color: MAU.chuPhu,
    marginTop: 6,
    marginBottom: 12,
  },
  oNhapPin: {
    backgroundColor: MAU.nenGiay,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: MAU.chuChinh,
    marginBottom: 10,
  },
  nutDoiPin: {
    backgroundColor: MAU.xanhReu,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },
  chuNutDoiPin: {
    color: MAU.trang,
    fontWeight: "700",
    fontSize: 14,
  },
});
