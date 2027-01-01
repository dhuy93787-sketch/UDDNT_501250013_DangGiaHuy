import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Image,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

import { DANH_SACH_CAM_XUC, DANH_SACH_THE } from "../data/duLieuMau";
import { MAU } from "../theme/mauSac";

// Lấy ngày hôm nay theo định dạng YYYY-MM-DD
const layNgayHomNay = () => {
  const d = new Date();
  const nam = d.getFullYear();
  const thang = String(d.getMonth() + 1).padStart(2, "0");
  const ngay = String(d.getDate()).padStart(2, "0");
  return `${nam}-${thang}-${ngay}`;
};

// Stack: Màn hình dùng chung cho cả Thêm mới và Chỉnh sửa bài nhật ký
// - Nếu route.params có `id` -> chế độ Sửa (đổ dữ liệu cũ vào các state)
// - Nếu không có `id` -> chế độ Thêm mới (khởi tạo giá trị mặc định)
export default function ThemSuaScreen({
  route,
  navigation,
  danhSach,
  onThem,
  onSua,
}) {
  const insets = useSafeAreaInsets();
  const { id } = route.params || {};
  const baiDangSua = id ? danhSach.find((item) => item.id === id) : null;

  // Các state lưu dữ liệu nhập trên form
  const [tieuDe, setTieuDe] = useState(baiDangSua ? baiDangSua.tieuDe : "");
  const [noiDung, setNoiDung] = useState(baiDangSua ? baiDangSua.noiDung : "");
  const [ngay, setNgay] = useState(
    baiDangSua ? baiDangSua.ngay : layNgayHomNay()
  );
  const [camXuc, setCamXuc] = useState(
    baiDangSua ? baiDangSua.camXuc : "vui"
  );
  const [the, setThe] = useState(baiDangSua ? baiDangSua.the : "Cá nhân");
  const [hinhAnh, setHinhAnh] = useState(
    baiDangSua ? baiDangSua.hinhAnh || [] : []
  );
  const [viTri, setViTri] = useState(baiDangSua ? baiDangSua.viTri || "" : "");
  const [riengTu, setRiengTu] = useState(
    baiDangSua ? Boolean(baiDangSua.riengTu) : false
  );
  const [dangLayViTri, setDangLayViTri] = useState(false);

  // Đổi tiêu đề thanh điều hướng tùy theo đang Thêm hay Sửa
  useEffect(() => {
    navigation.setOptions({
      title: baiDangSua ? "Chỉnh sửa nhật ký" : "Viết nhật ký mới",
    });
  }, [baiDangSua, navigation]);

  // Tính năng Expo SDK 1: Chụp ảnh bằng Camera
  const chupAnhMoi = async () => {
    const quyen = await ImagePicker.requestCameraPermissionsAsync();
    if (!quyen.granted) {
      Alert.alert("Cần quyền Camera", "Vui lòng cấp quyền Camera để chụp ảnh.");
      return;
    }

    const ketQua = await ImagePicker.launchCameraAsync({
      quality: 0.7,
    });

    if (!ketQua.canceled && ketQua.assets && ketQua.assets.length > 0) {
      setHinhAnh((cu) => [...cu, ketQua.assets[0].uri]);
    }
  };

  // Tính năng Expo SDK 1 (tiếp): Chọn nhiều ảnh từ thư viện
  const chonAnhThuVien = async () => {
    const quyen = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!quyen.granted) {
      Alert.alert(
        "Cần quyền Thư viện",
        "Vui lòng cấp quyền truy cập ảnh để chọn hình."
      );
      return;
    }

    const ketQua = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!ketQua.canceled && ketQua.assets) {
      const danhSachUri = ketQua.assets.map((a) => a.uri);
      setHinhAnh((cu) => [...cu, ...danhSachUri]);
    }
  };

  // Xóa 1 ảnh đã chọn
  const xoaAnh = (viTriCanXoa) => {
    setHinhAnh((cu) => cu.filter((_, idx) => idx !== viTriCanXoa));
  };

  // Tính năng Expo SDK 2: Tự gắn vị trí hiện tại bằng expo-location
  const layViTriHienTai = async () => {
    try {
      setDangLayViTri(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Cần quyền Vị trí",
          "Vui lòng cấp quyền GPS để tự gắn vị trí hiện tại."
        );
        return;
      }

      const toaDo = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = toaDo.coords;

      // Thử đổi tọa độ sang tên địa chỉ dễ đọc
      const diaChi = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (diaChi && diaChi.length > 0) {
        const d = diaChi[0];
        const tenDiaDiem = [d.district || d.subregion, d.city || d.region]
          .filter(Boolean)
          .join(", ");
        setViTri(
          tenDiaDiem || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        );
      } else {
        setViTri(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (loi) {
      Alert.alert("Không lấy được vị trí", "Hãy bật GPS hoặc nhập tay nhé.");
    } finally {
      setDangLayViTri(false);
    }
  };

  // Lưu bài nhật ký (thêm mới hoặc cập nhật)
  const xuLyLuu = async () => {
    if (!tieuDe.trim()) {
      Alert.alert("Thiếu tiêu đề", "Bạn hãy nhập tiêu đề cho trang nhật ký.");
      return;
    }
    if (!noiDung.trim()) {
      Alert.alert("Thiếu nội dung", "Bạn hãy viết vài dòng nội dung nhé.");
      return;
    }

    const duLieuBai = {
      id: baiDangSua ? baiDangSua.id : Date.now().toString(),
      tieuDe: tieuDe.trim(),
      noiDung: noiDung.trim(),
      ngay: ngay.trim() || layNgayHomNay(),
      camXuc,
      the,
      hinhAnh,
      viTri: viTri.trim(),
      riengTu,
    };

    if (baiDangSua) {
      await onSua(duLieuBai);
    } else {
      await onThem(duLieuBai);
    }
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.khung}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        contentContainerStyle={[
          styles.noiDungCuon,
          { paddingBottom: Math.max(insets.bottom, 20) + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Tiêu đề & Ngày */}
        <Text style={styles.nhan}>Tiêu đề</Text>
        <TextInput
          style={styles.oNhap}
          value={tieuDe}
          onChangeText={setTieuDe}
          placeholder="Hôm nay có gì đáng nhớ?"
          placeholderTextColor={MAU.chuMo}
        />

        <Text style={styles.nhan}>Ngày viết (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.oNhap}
          value={ngay}
          onChangeText={setNgay}
          placeholder="2027-01-01"
          placeholderTextColor={MAU.chuMo}
        />

        {/* Chọn trạng thái cảm xúc */}
        <Text style={styles.nhan}>Cảm xúc hôm nay</Text>
        <View style={styles.luoiCamXuc}>
          {DANH_SACH_CAM_XUC.map((cx) => {
            const dangChon = camXuc === cx.ma;
            return (
              <Pressable
                key={cx.ma}
                style={[
                  styles.oCamXuc,
                  dangChon && {
                    backgroundColor: cx.nen,
                    borderColor: cx.mau,
                  },
                ]}
                onPress={() => setCamXuc(cx.ma)}
              >
                <Text style={styles.bieuTuongCamXuc}>{cx.bieuTuong}</Text>
                <Text
                  style={[
                    styles.chuCamXuc,
                    dangChon && { color: cx.mau, fontWeight: "700" },
                  ]}
                >
                  {cx.nhan}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Chọn thẻ phân loại */}
        <Text style={styles.nhan}>Thẻ phân loại</Text>
        <View style={styles.hangThe}>
          {DANH_SACH_THE.map((tenThe) => {
            const dangChon = the === tenThe;
            return (
              <Pressable
                key={tenThe}
                style={[styles.chipThe, dangChon && styles.chipTheChon]}
                onPress={() => setThe(tenThe)}
              >
                <Text
                  style={[styles.chuThe, dangChon && styles.chuTheChon]}
                >
                  #{tenThe}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Nội dung nhật ký */}
        <Text style={styles.nhan}>Nội dung</Text>
        <TextInput
          style={[styles.oNhap, styles.oNoiDung]}
          value={noiDung}
          onChangeText={setNoiDung}
          placeholder="Viết lại cảm xúc, câu chuyện của bạn..."
          placeholderTextColor={MAU.chuMo}
          multiline
          textAlignVertical="top"
        />

        {/* Vị trí hiện tại (GPS) */}
        <Text style={styles.nhan}>Vị trí</Text>
        <View style={styles.hangViTri}>
          <TextInput
            style={[styles.oNhap, { flex: 1, marginBottom: 0 }]}
            value={viTri}
            onChangeText={setViTri}
            placeholder="Nhập địa điểm hoặc bấm lấy GPS"
            placeholderTextColor={MAU.chuMo}
          />
          <Pressable
            style={styles.nutGps}
            onPress={layViTriHienTai}
            disabled={dangLayViTri}
          >
            {dangLayViTri ? (
              <ActivityIndicator size="small" color={MAU.trang} />
            ) : (
              <Ionicons name="locate" size={20} color={MAU.trang} />
            )}
          </Pressable>
        </View>

        {/* Đính kèm ảnh từ Camera / Thư viện */}
        <Text style={styles.nhan}>Hình ảnh đính kèm ({hinhAnh.length})</Text>
        <View style={styles.hangNutAnh}>
          <Pressable style={styles.nutAnh} onPress={chupAnhMoi}>
            <Ionicons name="camera-outline" size={18} color={MAU.xanhReu} />
            <Text style={styles.chuNutAnh}>Chụp ảnh</Text>
          </Pressable>

          <Pressable style={styles.nutAnh} onPress={chonAnhThuVien}>
            <Ionicons name="images-outline" size={18} color={MAU.xanhReu} />
            <Text style={styles.chuNutAnh}>Chọn từ thư viện</Text>
          </Pressable>
        </View>

        {hinhAnh.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.cuonAnh}
          >
            {hinhAnh.map((uri, idx) => (
              <View key={`${uri}-${idx}`} style={styles.khungAnhNho}>
                <Image source={{ uri }} style={styles.anhNho} />
                <Pressable
                  style={styles.nutXoaAnh}
                  onPress={() => xoaAnh(idx)}
                >
                  <Ionicons name="close" size={14} color={MAU.trang} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Khóa riêng tư bằng mã PIN */}
        <View style={styles.hangKhoa}>
          <View style={{ flex: 1 }}>
            <Text style={styles.tieuDeKhoa}>Khóa trang riêng tư (PIN)</Text>
            <Text style={styles.moTaKhoa}>
              Cần nhập mã PIN mới mở xem được bài này
            </Text>
          </View>
          <Switch
            value={riengTu}
            onValueChange={setRiengTu}
            trackColor={{ false: MAU.vienGiay, true: MAU.xanhReu }}
            thumbColor={MAU.trang}
          />
        </View>

        {/* Nút Lưu */}
        <Pressable style={styles.nutLuu} onPress={xuLyLuu}>
          <Ionicons name="checkmark-circle-outline" size={20} color={MAU.trang} />
          <Text style={styles.chuNutLuu}>
            {baiDangSua ? "Lưu thay đổi" : "Lưu trang nhật ký"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  khung: {
    flex: 1,
    backgroundColor: MAU.nenGiay,
  },
  noiDungCuon: {
    padding: 16,
    paddingBottom: 40,
  },
  nhan: {
    fontSize: 13,
    fontWeight: "700",
    color: MAU.chuPhu,
    marginBottom: 6,
    marginTop: 10,
  },
  oNhap: {
    backgroundColor: MAU.theGiay,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: MAU.chuChinh,
  },
  oNoiDung: {
    minHeight: 120,
    lineHeight: 22,
  },
  luoiCamXuc: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  oCamXuc: {
    flexBasis: "47%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: MAU.theGiay,
    borderWidth: 1.5,
    borderColor: MAU.vienGiay,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  bieuTuongCamXuc: {
    fontSize: 18,
  },
  chuCamXuc: {
    fontSize: 14,
    color: MAU.chuPhu,
  },
  hangThe: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chipThe: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: MAU.theGiay,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
  },
  chipTheChon: {
    backgroundColor: MAU.xanhReu,
    borderColor: MAU.xanhReu,
  },
  chuThe: {
    fontSize: 13,
    color: MAU.chuPhu,
    fontWeight: "600",
  },
  chuTheChon: {
    color: MAU.trang,
  },
  hangViTri: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  nutGps: {
    backgroundColor: MAU.xanhReu,
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  hangNutAnh: {
    flexDirection: "row",
    gap: 10,
  },
  nutAnh: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    backgroundColor: MAU.xanhReuNhat,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
  },
  chuNutAnh: {
    color: MAU.xanhReu,
    fontWeight: "700",
    fontSize: 13,
  },
  cuonAnh: {
    marginTop: 12,
  },
  khungAnhNho: {
    marginRight: 10,
    position: "relative",
  },
  anhNho: {
    width: 82,
    height: 82,
    borderRadius: 10,
  },
  nutXoaAnh: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.65)",
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },
  hangKhoa: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: MAU.theGiay,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
  },
  tieuDeKhoa: {
    fontSize: 14,
    fontWeight: "700",
    color: MAU.chuChinh,
  },
  moTaKhoa: {
    fontSize: 12,
    color: MAU.chuPhu,
    marginTop: 2,
  },
  nutLuu: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: MAU.datNung,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 20,
  },
  chuNutLuu: {
    color: MAU.trang,
    fontSize: 16,
    fontWeight: "700",
  },
});
