import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { layThongTinCamXuc } from "../data/duLieuMau";
import { MAU } from "../theme/mauSac";

// Tách ngày YYYY-MM-DD thành { ngay: "01", thang: "Th1" } để hiển thị kiểu cột lịch
const tachNgayThang = (chuoiNgay) => {
  if (!chuoiNgay || !chuoiNgay.includes("-")) {
    return { ngay: "--", thang: "" };
  }
  const [, thang, ngay] = chuoiNgay.split("-");
  return { ngay, thang: `Th${Number(thang)}` };
};

// Component hiển thị 1 mục nhật ký trong FlatList (nhận props: item, onPress)
export default function TheNhatKy({ item, onPress }) {
  const camXuc = layThongTinCamXuc(item.camXuc);
  const { ngay, thang } = tachNgayThang(item.ngay);
  const anhDauTien = item.hinhAnh && item.hinhAnh.length > 0 ? item.hinhAnh[0] : null;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.the,
        { borderLeftColor: camXuc.mau },
        pressed && styles.theNhan,
      ]}
      onPress={() => onPress(item)}
    >
      {/* Cột ngày/tháng kiểu trang lịch bên trái */}
      <View style={styles.cotNgay}>
        <Text style={styles.soNgay}>{ngay}</Text>
        <Text style={styles.tenThang}>{thang}</Text>
        <Text style={styles.bieuTuong}>{camXuc.bieuTuong}</Text>
      </View>

      {/* Đường kẻ dọc mảnh ngăn cách */}
      <View style={styles.duongKeDoc} />

      {/* Nội dung chính của thẻ */}
      <View style={styles.cotNoiDung}>
        <View style={styles.hangTieuDe}>
          <Text style={styles.tieuDe} numberOfLines={1}>
            {item.tieuDe}
          </Text>
          {item.riengTu && (
            <View style={styles.huyHieuKhoa}>
              <Ionicons name="lock-closed" size={12} color={MAU.datNung} />
            </View>
          )}
        </View>

        <Text style={styles.noiDungTomTat} numberOfLines={2}>
          {item.riengTu
            ? "Nội dung riêng tư — chạm để nhập mã PIN mở xem."
            : item.noiDung}
        </Text>

        {/* Hàng thẻ phân loại + vị trí + số ảnh */}
        <View style={styles.hangPhu}>
          <View style={[styles.nhanCamXuc, { backgroundColor: camXuc.nen }]}>
            <Text style={[styles.chuNhanCamXuc, { color: camXuc.mau }]}>
              {camXuc.nhan}
            </Text>
          </View>

          {item.the ? (
            <View style={styles.nhanThe}>
              <Text style={styles.chuNhanThe}>#{item.the}</Text>
            </View>
          ) : null}

          {item.hinhAnh && item.hinhAnh.length > 0 && !item.riengTu && (
            <View style={styles.thongTinAnh}>
              <Ionicons name="images-outline" size={12} color={MAU.chuPhu} />
              <Text style={styles.chuThongTinAnh}>{item.hinhAnh.length}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Ảnh thu nhỏ bên phải (chỉ hiện khi có ảnh và không bị khóa riêng tư) */}
      {anhDauTien && !item.riengTu && (
        <Image source={{ uri: anhDauTien }} style={styles.anhThuNho} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  the: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: MAU.theGiay,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MAU.vienGiay,
    borderLeftWidth: 5,
    padding: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  theNhan: {
    opacity: 0.85,
  },
  cotNgay: {
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  soNgay: {
    fontSize: 20,
    fontWeight: "800",
    color: MAU.chuChinh,
    lineHeight: 24,
  },
  tenThang: {
    fontSize: 11,
    fontWeight: "600",
    color: MAU.chuPhu,
    textTransform: "uppercase",
  },
  bieuTuong: {
    fontSize: 15,
    marginTop: 4,
  },
  duongKeDoc: {
    width: 1,
    height: "85%",
    backgroundColor: MAU.vienGiay,
    marginHorizontal: 10,
  },
  cotNoiDung: {
    flex: 1,
  },
  hangTieuDe: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tieuDe: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: MAU.chuChinh,
  },
  huyHieuKhoa: {
    backgroundColor: MAU.datNungNhat,
    padding: 4,
    borderRadius: 6,
  },
  noiDungTomTat: {
    fontSize: 13,
    color: MAU.chuPhu,
    marginTop: 4,
    lineHeight: 18,
  },
  hangPhu: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  nhanCamXuc: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  chuNhanCamXuc: {
    fontSize: 11,
    fontWeight: "700",
  },
  nhanThe: {
    backgroundColor: MAU.nenGiay,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  chuNhanThe: {
    fontSize: 11,
    fontWeight: "600",
    color: MAU.chuPhu,
  },
  thongTinAnh: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginLeft: 2,
  },
  chuThongTinAnh: {
    fontSize: 11,
    color: MAU.chuPhu,
    fontWeight: "600",
  },
  anhThuNho: {
    width: 58,
    height: 58,
    borderRadius: 10,
    marginLeft: 10,
    backgroundColor: MAU.nenGiay,
  },
});
