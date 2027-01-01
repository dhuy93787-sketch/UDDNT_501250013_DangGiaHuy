// Danh sách trạng thái cảm xúc kèm bảng màu đất tự nhiên
export const DANH_SACH_CAM_XUC = [
  { ma: "vui", nhan: "Vui vẻ", bieuTuong: "☀️", mau: "#D99B26", nen: "#FEF6E4" },
  { ma: "binh_yen", nhan: "Bình yên", bieuTuong: "🌿", mau: "#3D7A6E", nen: "#EAF4F1" },
  { ma: "buon", nhan: "Trầm lắng", bieuTuong: "🌧️", mau: "#5B708B", nen: "#EDF1F6" },
  { ma: "cang_thang", nhan: "Căng thẳng", bieuTuong: "🔥", mau: "#C85A44", nen: "#FCEEEB" },
];

// Danh sách thẻ phân loại
export const DANH_SACH_THE = [
  "Học tập",
  "Gia đình",
  "Bạn bè",
  "Du lịch",
  "Cá nhân",
];

// Hàm hỗ trợ tìm thông tin cảm xúc theo mã
export const layThongTinCamXuc = (ma) => {
  return (
    DANH_SACH_CAM_XUC.find((c) => c.ma === ma) || DANH_SACH_CAM_XUC[1]
  );
};

// Hàm lấy chuỗi ngày YYYY-MM-DD cách hôm nay soNgayTruoc ngày (để dữ liệu mẫu luôn nằm trong tuần hiện tại)
const layNgayCachDay = (soNgayTruoc) => {
  const d = new Date();
  d.setDate(d.getDate() - soNgayTruoc);
  const nam = d.getFullYear();
  const thang = String(d.getMonth() + 1).padStart(2, "0");
  const ngay = String(d.getDate()).padStart(2, "0");
  return `${nam}-${thang}-${ngay}`;
};

// Dữ liệu mẫu khởi tạo sẵn khi mở ứng dụng lần đầu
export const DU_LIEU_MAU = [
  {
    id: "1",
    tieuDe: "Buổi chiều cà phê hoàn thành đồ án",
    noiDung:
      "Hôm nay mình ngồi quán quen gần trường, hoàn thiện xong phần giao diện và kiểm thử trên điện thoại. Cảm giác mọi thứ chạy mượt mà thật sự rất nhẹ nhõm!",
    ngay: layNgayCachDay(0),
    camXuc: "vui",
    the: "Học tập",
    hinhAnh: [],
    viTri: "Quận Tân Phú, TP. Hồ Chí Minh",
    riengTu: false,
  },
  {
    id: "2",
    tieuDe: "Một tối yên tĩnh đọc sách ở nhà",
    noiDung:
      "Trời ngoài kia mát mẻ, pha một tách trà nóng và đọc hết 3 chương sách. Không điện thoại, không vội vã — đúng kiểu nạp lại năng lượng mình cần.",
    ngay: layNgayCachDay(1),
    camXuc: "binh_yen",
    the: "Cá nhân",
    hinhAnh: [],
    viTri: "TP. Hồ Chí Minh",
    riengTu: false,
  },
  {
    id: "3",
    tieuDe: "Ghi chú riêng tư cuối kỳ (PIN: 1234)",
    noiDung:
      "Đây là trang nhật ký được khóa riêng tư bằng mã PIN. Mình lưu lại những mục tiêu cá nhân cho học kỳ mới và kế hoạch thực tập sắp tới.",
    ngay: layNgayCachDay(2),
    camXuc: "cang_thang",
    the: "Học tập",
    hinhAnh: [],
    viTri: "Thư viện trường",
    riengTu: true,
  },
  {
    id: "4",
    tieuDe: "Chiều mưa nhớ bữa cơm gia đình",
    noiDung:
      "Tan học gặp cơn mưa bất chợt, tự nhiên thấy nhớ nhà. Cuối tuần này nhất định sẽ thu xếp về thăm ba mẹ sớm.",
    ngay: layNgayCachDay(4),
    camXuc: "buon",
    the: "Gia đình",
    hinhAnh: [],
    viTri: "Quận 10, TP. Hồ Chí Minh",
    riengTu: false,
  },
];
