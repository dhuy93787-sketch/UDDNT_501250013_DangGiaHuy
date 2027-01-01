import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import TheNhatKy from "../components/TheNhatKy";
import HopThoaiPin from "../components/HopThoaiPin";
import { DANH_SACH_CAM_XUC } from "../data/duLieuMau";
import { MAU } from "../theme/mauSac";

// Tab 1: Danh sách nhật ký + Tìm kiếm theo từ khóa + Lọc theo cảm xúc
// - Nhận props: navigation (điều hướng), danhSach (mảng bài viết), maPin (mã PIN hiện tại)
export default function TrangChuScreen({ navigation, danhSach, maPin }) {
  const insets = useSafeAreaInsets();
  // State cục bộ phục vụ tìm kiếm, lọc và mở khóa bài riêng tư
  const [tuKhoa, setTuKhoa] = useState("");
  const [camXucLoc, setCamXucLoc] = useState("tat_ca");
  const [baiChoMoKhoa, setBaiChoMoKhoa] = useState(null);

  // Lọc danh sách theo từ khóa (tiêu đề, nội dung, thẻ) và cảm xúc đang chọn
  const danhSachDaLoc = danhSach.filter((item) => {
    const khopCamXuc =
      camXucLoc === "tat_ca" ? true : item.camXuc === camXucLoc;

    const tk = tuKhoa.trim().toLowerCase();
    if (!tk) return khopCamXuc;

    const khopTuKhoa =
      item.tieuDe.toLowerCase().includes(tk) ||
      (!item.riengTu && item.noiDung.toLowerCase().includes(tk)) ||
      (item.the && item.the.toLowerCase().includes(tk));

    return khopCamXuc && khopTuKhoa;
  });

  // Xử lý khi bấm vào 1 thẻ nhật ký (truyền tham số { id } sang màn hình Stack ChiTiet)
  const xuLyChonBai = (item) => {
    if (item.riengTu) {
      // Nếu bài bị khóa riêng tư -> lưu vào state để mở HopThoaiPin
      setBaiChoMoKhoa(item);
    } else {
      navigation.navigate("ChiTiet", { id: item.id });
    }
  };

  // Định dạng ngày hôm nay hiển thị trên bìa sổ
  const homNay = new Date();
  const chuoiHomNay = `Ngày ${homNay.getDate()} tháng ${
    homNay.getMonth() + 1
  }, ${homNay.getFullYear()}`;

  return (
    <View style={styles.khung}>
      {/* Bìa sổ tay màu xanh rêu rừng tràn viền sát đỉnh màn hình */}
      <View style={[styles.biaSo, { paddingTop: insets.top + 14 }]}>
        <View style={styles.hangBia}>
          <View>
            <Text style={styles.ngayHomNay}>{chuoiHomNay}</Text>
            <Text style={styles.tieuDeApp}>Sổ Tay Ký Ức</Text>
          </View>
          <View style={styles.huyHieuTong}>
            <Text style={styles.soTong}>{danhSach.length}</Text>
            <Text style={styles.chuTong}>trang</Text>
          </View>
        </View>
      </View>

      {/* Thanh tìm kiếm dạng viên thuốc nổi nhẹ trên mép bìa */}
      <View style={styles.vungTimKiem}>
        <Ionicons name="search-outline" size={18} color={MAU.chuPhu} />
        <TextInput
          style={styles.oTimKiem}
          value={tuKhoa}
          onChangeText={setTuKhoa}
          placeholder="Tìm theo tiêu đề, nội dung, thẻ..."
          placeholderTextColor={MAU.chuMo}
        />
        {tuKhoa.length > 0 && (
          <Pressable onPress={() => setTuKhoa("")}>
            <Ionicons name="close-circle" size={18} color={MAU.chuMo} />
          </Pressable>
        )}
      </View>

      {/* Thanh chip lọc theo cảm xúc */}
      <View style={styles.vungLoc}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hangChip}
        >
          <Pressable
            style={[
              styles.chip,
              camXucLoc === "tat_ca" && styles.chipDangChon,
            ]}
            onPress={() => setCamXucLoc("tat_ca")}
          >
            <Text
              style={[
                styles.chuChip,
                camXucLoc === "tat_ca" && styles.chuChipDangChon,
              ]}
            >
              Tất cả
            </Text>
          </Pressable>

          {DANH_SACH_CAM_XUC.map((cx) => {
            const dangChon = camXucLoc === cx.ma;
            return (
              <Pressable
                key={cx.ma}
                style={[styles.chip, dangChon && styles.chipDangChon]}
                onPress={() => setCamXucLoc(cx.ma)}
              >
                <Text
                  style={[styles.chuChip, dangChon && styles.chuChipDangChon]}
                >
                  {cx.bieuTuong} {cx.nhan}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Danh sách bài nhật ký dùng FlatList tách Component TheNhatKy */}
      <FlatList
        data={danhSachDaLoc}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.noiDungDanhSach}
        renderItem={({ item }) => (
          <TheNhatKy item={item} onPress={xuLyChonBai} />
        )}
        ListEmptyComponent={
          <View style={styles.khungTrong}>
            <Ionicons name="leaf-outline" size={40} color={MAU.chuMo} />
            <Text style={styles.chuTrong}>
              Chưa có trang nhật ký nào phù hợp.
            </Text>
          </View>
        }
      />

      {/* Nút nổi viết bài mới màu đất nung */}
      <Pressable
        style={({ pressed }) => [styles.nutNoi, pressed && { opacity: 0.85 }]}
        onPress={() => navigation.navigate("ThemSua")}
      >
        <Ionicons name="create-outline" size={20} color={MAU.trang} />
        <Text style={styles.chuNutNoi}>Ghi lại</Text>
      </Pressable>

      {/* Hộp thoại nhập mã PIN khi mở bài riêng tư */}
      <HopThoaiPin
        visible={baiChoMoKhoa !== null}
        maPinDung={maPin}
        onDong={() => setBaiChoMoKhoa(null)}
        onThanhCong={() => {
          const idCanMo = baiChoMoKhoa.id;
          setBaiChoMoKhoa(null);
          navigation.navigate("ChiTiet", { id: idCanMo });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  khung: {
    flex: 1,
    backgroundColor: MAU.nenGiay,
  },
  biaSo: {
    backgroundColor: MAU.xanhReu,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 34,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  hangBia: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ngayHomNay: {
    color: "#CBE0D7",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
  },
  tieuDeApp: {
    color: MAU.trang,
    fontSize: 24,
    fontWeight: "800",
    marginTop: 2,
  },
  huyHieuTong: {
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: "center",
  },
  soTong: {
    color: MAU.trang,
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 20,
  },
  chuTong: {
    color: "#CBE0D7",
    fontSize: 11,
  },
  vungTimKiem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: MAU.theGiay,
    marginHorizontal: 16,
    marginTop: -22,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    gap: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  oTimKiem: {
    flex: 1,
    fontSize: 14,
    color: MAU.chuChinh,
    paddingVertical: 0,
  },
  vungLoc: {
    marginTop: 12,
    marginBottom: 4,
  },
  hangChip: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: MAU.theGiay,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
  },
  chipDangChon: {
    backgroundColor: MAU.xanhReu,
    borderColor: MAU.xanhReu,
  },
  chuChip: {
    fontSize: 13,
    fontWeight: "600",
    color: MAU.chuPhu,
  },
  chuChipDangChon: {
    color: MAU.trang,
  },
  noiDungDanhSach: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 90,
  },
  khungTrong: {
    alignItems: "center",
    marginTop: 60,
    gap: 8,
  },
  chuTrong: {
    color: MAU.chuPhu,
    fontSize: 14,
  },
  nutNoi: {
    position: "absolute",
    right: 18,
    bottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: MAU.datNung,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 99,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  chuNutNoi: {
    color: MAU.trang,
    fontWeight: "700",
    fontSize: 15,
  },
});
