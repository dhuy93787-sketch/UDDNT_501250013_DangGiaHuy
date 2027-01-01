import { useState, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import TrangChuScreen from "./src/screens/TrangChuScreen";
import ThongKeScreen from "./src/screens/ThongKeScreen";
import ChiTietScreen from "./src/screens/ChiTietScreen";
import ThemSuaScreen from "./src/screens/ThemSuaScreen";
import { DU_LIEU_MAU } from "./src/data/duLieuMau";
import { MAU } from "./src/theme/mauSac";
import {
  taiDanhSachNhatKy,
  luuDanhSachNhatKy,
  taiMaPin,
  luuMaPin,
} from "./src/storage/nhatKyStorage";

// ============================================================================
// App.js: Điểm điều hướng chính & quản lý State dùng chung của toàn ứng dụng
// - Kết hợp Bottom Tabs (Sổ tay, Thống kê) + Native Stack (ChiTiet, ThemSua)
// - Lưu trữ bền vững dữ liệu xuống thiết bị bằng AsyncStorage
// ============================================================================

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Thanh điều hướng Bottom Tabs (nhận props danhSach, maPin, onDoiMaPin từ App)
function TabsChinh({ danhSach, maPin, onDoiMaPin }) {
  // Lấy khoảng trống an toàn dưới đáy (thanh vuốt Home Indicator trên iOS/Android)
  const insets = useSafeAreaInsets();
  const demDay = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: MAU.xanhReu,
        tabBarInactiveTintColor: MAU.chuMo,
        tabBarStyle: {
          backgroundColor: MAU.theGiay,
          borderTopColor: MAU.vienGiay,
          height: 56 + demDay,
          paddingBottom: demDay,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconName =
            route.name === "TrangChu"
              ? focused
                ? "book"
                : "book-outline"
              : focused
              ? "stats-chart"
              : "stats-chart-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="TrangChu" options={{ title: "Sổ tay" }}>
        {(props) => (
          <TrangChuScreen {...props} danhSach={danhSach} maPin={maPin} />
        )}
      </Tab.Screen>

      <Tab.Screen name="ThongKe" options={{ title: "Thống kê" }}>
        {(props) => (
          <ThongKeScreen
            {...props}
            danhSach={danhSach}
            maPin={maPin}
            onDoiMaPin={onDoiMaPin}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  // State gốc chứa toàn bộ danh sách bài nhật ký và mã PIN hiện tại
  const [danhSach, setDanhSach] = useState(DU_LIEU_MAU);
  const [maPin, setMaPin] = useState("1234");

  // 1. useEffect (mảng phụ thuộc rỗng []): chạy 1 lần duy nhất khi mở app
  //    Đọc dữ liệu đã lưu trong AsyncStorage; nếu mở lần đầu thì lưu DU_LIEU_MAU
  useEffect(() => {
    const khoiTao = async () => {
      const dsDaLuu = await taiDanhSachNhatKy();
      if (dsDaLuu !== null) {
        setDanhSach(dsDaLuu);
      } else {
        await luuDanhSachNhatKy(DU_LIEU_MAU);
      }

      const pinDaLuu = await taiMaPin();
      if (pinDaLuu) {
        setMaPin(pinDaLuu);
      }
    };
    khoiTao();
  }, []);

  // 2. CREATE: Thêm bài nhật ký mới vào đầu mảng rồi lưu xuống AsyncStorage
  const themNhatKy = async (baiMoi) => {
    const dsMoi = [baiMoi, ...danhSach];
    setDanhSach(dsMoi);
    await luuDanhSachNhatKy(dsMoi);
  };

  // 3. UPDATE: Dùng .map() thay thế đúng bài có cùng id rồi lưu xuống AsyncStorage
  const suaNhatKy = async (baiDaSua) => {
    const dsMoi = danhSach.map((item) =>
      item.id === baiDaSua.id ? baiDaSua : item
    );
    setDanhSach(dsMoi);
    await luuDanhSachNhatKy(dsMoi);
  };

  // 4. DELETE: Dùng .filter() loại bỏ bài có id cần xóa rồi lưu xuống AsyncStorage
  const xoaNhatKy = async (id) => {
    const dsMoi = danhSach.filter((item) => item.id !== id);
    setDanhSach(dsMoi);
    await luuDanhSachNhatKy(dsMoi);
  };

  // 5. Cập nhật state mã PIN và lưu xuống AsyncStorage
  const doiMaPin = async (pinMoi) => {
    setMaPin(pinMoi);
    await luuMaPin(pinMoi);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: MAU.xanhReu },
            headerTintColor: MAU.trang,
            headerTitleStyle: { fontWeight: "700" },
            contentStyle: { backgroundColor: MAU.nenGiay },
          }}
        >
          <Stack.Screen name="TabsChinh" options={{ headerShown: false }}>
            {(props) => (
              <TabsChinh
                {...props}
                danhSach={danhSach}
                maPin={maPin}
                onDoiMaPin={doiMaPin}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="ChiTiet" options={{ title: "Trang nhật ký" }}>
            {(props) => (
              <ChiTietScreen
                {...props}
                danhSach={danhSach}
                onXoa={xoaNhatKy}
              />
            )}
          </Stack.Screen>

          <Stack.Screen name="ThemSua" options={{ title: "Viết nhật ký" }}>
            {(props) => (
              <ThemSuaScreen
                {...props}
                danhSach={danhSach}
                onThem={themNhatKy}
                onSua={suaNhatKy}
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
