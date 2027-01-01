import { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  Modal,
  Alert,
  Platform,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { layThongTinCamXuc } from "../data/duLieuMau";
import { MAU } from "../theme/mauSac";

// Stack: Xem chi tiết bài nhật ký + Phóng to ảnh + Chuyển sang Sửa / Xóa
// - Nhận tham số `id` truyền qua Stack từ route.params
export default function ChiTietScreen({ route, navigation, danhSach, onXoa }) {
  const insets = useSafeAreaInsets();
  const { id } = route.params || {};
  // Tìm đúng bài viết trong danhSach dựa vào id
  const baiViet = danhSach.find((item) => item.id === id);

  // State lưu đường dẫn ảnh đang mở phóng to trong Modal (null = đóng Modal)
  const [anhPhongTo, setAnhPhongTo] = useState(null);

  if (!baiViet) {
    return (
      <View style={styles.khungRong}>
        <Text style={styles.chuRong}>Bài nhật ký không còn tồn tại.</Text>
      </View>
    );
  }

  const camXuc = layThongTinCamXuc(baiViet.camXuc);

  // Xác nhận trước khi xóa bài (tương thích cả Android, iOS và Web)
  const xacNhanXoa = async () => {
    if (Platform.OS === "web") {
      if (window.confirm("Bạn có chắc muốn xóa bài nhật ký này không?")) {
        await onXoa(baiViet.id);
        navigation.goBack();
      }
      return;
    }

    Alert.alert(
      "Xóa trang nhật ký",
      "Bạn có chắc muốn xóa bài nhật ký này không?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            await onXoa(baiViet.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.khung}>
      <ScrollView contentContainerStyle={styles.noiDungCuon}>
        {/* Trang giấy nhật ký */}
        <View style={[styles.trangGiay, { borderTopColor: camXuc.mau }]}>
          <View style={styles.hangMeta}>
            <View style={[styles.nhanCamXuc, { backgroundColor: camXuc.nen }]}>
              <Text style={[styles.chuCamXuc, { color: camXuc.mau }]}>
                {camXuc.bieuTuong} {camXuc.nhan}
              </Text>
            </View>

            {baiViet.the ? (
              <View style={styles.nhanThe}>
                <Text style={styles.chuThe}>#{baiViet.the}</Text>
              </View>
            ) : null}

            {baiViet.riengTu && (
              <View style={styles.nhanKhoa}>
                <Ionicons name="lock-closed" size={12} color={MAU.datNung} />
                <Text style={styles.chuKhoa}>Riêng tư</Text>
              </View>
            )}
          </View>

          <Text style={styles.tieuDe}>{baiViet.tieuDe}</Text>

          <View style={styles.thongTinPhu}>
            <View style={styles.dongIcon}>
              <Ionicons name="calendar-outline" size={14} color={MAU.chuPhu} />
              <Text style={styles.chuPhu}>{baiViet.ngay}</Text>
            </View>

            {baiViet.viTri ? (
              <View style={styles.dongIcon}>
                <Ionicons
                  name="location-outline"
                  size={14}
                  color={MAU.chuPhu}
                />
                <Text style={styles.chuPhu}>{baiViet.viTri}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.duongKeNgang} />

          <Text style={styles.noiDung}>{baiViet.noiDung}</Text>

          {/* Khu vực ảnh đính kèm (bấm để phóng to) */}
          {baiViet.hinhAnh && baiViet.hinhAnh.length > 0 && (
            <View style={styles.khuVucAnh}>
              <Text style={styles.tieuDeAnh}>
                Ảnh đính kèm ({baiViet.hinhAnh.length}) — chạm để phóng to
              </Text>
              <View style={styles.luoiAnh}>
                {baiViet.hinhAnh.map((uri, index) => (
                  <Pressable
                    key={`${uri}-${index}`}
                    onPress={() => setAnhPhongTo(uri)}
                  >
                    <Image source={{ uri }} style={styles.anhNho} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Thanh nút Sửa và Xóa ở đáy màn hình */}
      <View
        style={[
          styles.thanhHanhDong,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <Pressable
          style={styles.nutSua}
          onPress={() => navigation.navigate("ThemSua", { id: baiViet.id })}
        >
          <Ionicons name="create-outline" size={18} color={MAU.trang} />
          <Text style={styles.chuNutSua}>Chỉnh sửa</Text>
        </Pressable>

        <Pressable style={styles.nutXoa} onPress={xacNhanXoa}>
          <Ionicons name="trash-outline" size={18} color={MAU.nguyHiem} />
          <Text style={styles.chuNutXoa}>Xóa</Text>
        </Pressable>
      </View>

      {/* Modal phóng to ảnh toàn màn hình */}
      <Modal
        visible={anhPhongTo !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setAnhPhongTo(null)}
      >
        <View style={styles.nenPhongTo}>
          <Pressable
            style={styles.nutDongAnh}
            onPress={() => setAnhPhongTo(null)}
          >
            <Ionicons name="close" size={26} color={MAU.trang} />
          </Pressable>
          {anhPhongTo && (
            <Image
              source={{ uri: anhPhongTo }}
              style={styles.anhLon}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  khung: {
    flex: 1,
    backgroundColor: MAU.nenGiay,
  },
  khungRong: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: MAU.nenGiay,
  },
  chuRong: {
    color: MAU.chuPhu,
    fontSize: 15,
  },
  noiDungCuon: {
    padding: 16,
    paddingBottom: 24,
  },
  trangGiay: {
    backgroundColor: MAU.theGiay,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    borderTopWidth: 5,
  },
  hangMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  nhanCamXuc: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  chuCamXuc: {
    fontSize: 12,
    fontWeight: "700",
  },
  nhanThe: {
    backgroundColor: MAU.nenGiay,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  chuThe: {
    fontSize: 12,
    fontWeight: "600",
    color: MAU.chuPhu,
  },
  nhanKhoa: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: MAU.datNungNhat,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  chuKhoa: {
    fontSize: 12,
    fontWeight: "700",
    color: MAU.datNung,
  },
  tieuDe: {
    fontSize: 22,
    fontWeight: "800",
    color: MAU.chuChinh,
    lineHeight: 28,
  },
  thongTinPhu: {
    marginTop: 10,
    gap: 4,
  },
  dongIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  chuPhu: {
    fontSize: 13,
    color: MAU.chuPhu,
  },
  duongKeNgang: {
    height: 1,
    backgroundColor: MAU.vienGiay,
    marginVertical: 16,
  },
  noiDung: {
    fontSize: 16,
    color: MAU.chuChinh,
    lineHeight: 25,
  },
  khuVucAnh: {
    marginTop: 20,
  },
  tieuDeAnh: {
    fontSize: 13,
    fontWeight: "700",
    color: MAU.chuPhu,
    marginBottom: 10,
  },
  luoiAnh: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  anhNho: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: MAU.nenGiay,
  },
  thanhHanhDong: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    backgroundColor: MAU.theGiay,
    borderTopWidth: 1,
    borderTopColor: MAU.vienGiay,
  },
  nutSua: {
    flex: 2,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    backgroundColor: MAU.xanhReu,
    paddingVertical: 13,
    borderRadius: 12,
  },
  chuNutSua: {
    color: MAU.trang,
    fontWeight: "700",
    fontSize: 15,
  },
  nutXoa: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    backgroundColor: MAU.datNungNhat,
    paddingVertical: 13,
    borderRadius: 12,
  },
  chuNutXoa: {
    color: MAU.nguyHiem,
    fontWeight: "700",
    fontSize: 15,
  },
  nenPhongTo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.92)",
    justifyContent: "center",
    alignItems: "center",
  },
  nutDongAnh: {
    position: "absolute",
    top: 48,
    right: 20,
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 99,
  },
  anhLon: {
    width: "95%",
    height: "80%",
  },
});
