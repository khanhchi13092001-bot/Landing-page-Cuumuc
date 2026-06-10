import { ModelSpec, WasteTypeConfig } from './types';

export const MODELS_DATA: ModelSpec[] = [
  {
    id: '11ffg-60',
    name: '11FFG-60',
    volume: 60,
    capacityMin: 5,
    capacityMax: 7,
    outputMin: 1.5,
    outputMax: 2.5,
    powerInstalled: 30.45,
    powerOperating: 18,
    diameter: 4.5,
    height: 8.7,
    footprint: 48,
  },
  {
    id: '11ffg-100',
    name: '11FFG-100',
    volume: 100,
    capacityMin: 7,
    capacityMax: 10,
    outputMin: 2.5,
    outputMax: 4.0,
    powerInstalled: 46.5,
    powerOperating: 21,
    diameter: 5.5,
    height: 8.75,
    footprint: 56,
  },
  {
    id: '11ffg-120',
    name: '11FFG-120',
    volume: 120,
    capacityMin: 10,
    capacityMax: 15,
    outputMin: 4.0,
    outputMax: 7.0,
    powerInstalled: 51.5,
    powerOperating: 24,
    diameter: 6.0,
    height: 8.75,
    footprint: 64,
  },
  {
    id: '11ffg-160',
    name: '11FFG-160',
    volume: 160,
    capacityMin: 15,
    capacityMax: 25,
    outputMin: 6.0,
    outputMax: 9.0,
    powerInstalled: 66.0,
    powerOperating: 32,
    diameter: 6.8,
    height: 8.75,
    footprint: 72,
  },
];

export const WASTE_TYPES: WasteTypeConfig[] = [
  {
    id: 'phan-heo',
    name: 'Phân heo',
    iconName: 'pig',
    density: 850,
    averageMoisture: 65,
    conversionRate: 0.35, // 1 m³ of wet pig manure converts to ~0.35 m³ dry organic fertilizer
    fertilizerPrice: 2200, // 2,200đ per kg dry fertilizer
    treatmentSavings: 150000, // Tiết kiệm 150,000 VND chi phí xử lý truyền thống trên m³
    description: 'Độ ẩm thô cao, giàu dưỡng chất hữu cơ, thích hợp tuyệt đối cho tháp bọc bảo ôn.',
  },
  {
    id: 'phan-bo',
    name: 'Phân bò',
    iconName: 'cow',
    density: 780,
    averageMoisture: 70,
    conversionRate: 0.30,
    fertilizerPrice: 2000,
    treatmentSavings: 120000,
    description: 'Ch lẫn xơ rơm, bân bò dễ lên men hiếu khí tạo mùn tơi xốp cho nông nghiệp cao cấp.',
  },
  {
    id: 'phan-ga',
    name: 'Phân gà',
    iconName: 'chicken',
    density: 900,
    averageMoisture: 55,
    conversionRate: 0.45, // highly dense, less water
    fertilizerPrice: 2500,
    treatmentSavings: 180000,
    description: 'Dinh dưỡng đạm nồng độ rất cao, cần kiểm soát kỹ lượng oxy cấp vào tháp để tránh amoniac bay hơi quá mức.',
  },
  {
    id: 'xac-dong-vat',
    name: 'Xác động vật',
    iconName: 'skull',
    density: 950,
    averageMoisture: 65,
    conversionRate: 0.25,
    fertilizerPrice: 3000,
    treatmentSavings: 350000, // Processing carcass conventionally is very expensive & risky
    description: 'Cần cắt nhỏ hoặc nạp chung với đệm lót vi sinh. Nhiệt tháp trên 70°C tiêu diệt hoàn toàn mầm bệnh tai xanh, tả lợn châu Phi.',
  },
  {
    id: 'bun-thai',
    name: 'Bùn thải',
    iconName: 'slurry',
    density: 1000,
    averageMoisture: 75,
    conversionRate: 0.20,
    fertilizerPrice: 1500,
    treatmentSavings: 200000,
    description: 'Bùn hữu cơ sau xử lý nước thải chăn nuôi, có dạng sệt dẻo cần trộn chất trung gian (rơm, trấu) trước khi nạp tháp.',
  },
  {
    id: 'rac-bep',
    name: 'Rác nhà bếp',
    iconName: 'kitchen',
    density: 700,
    averageMoisture: 70,
    conversionRate: 0.28,
    fertilizerPrice: 1800,
    treatmentSavings: 140000,
    description: 'Chất thải thức ăn của khu canteen trang trại lớn, phân hủy cực nhanh nhưng cần lọc bớt rác vô cơ.',
  },
];

export const PAIN_POINTS = [
  {
    id: 1,
    title: 'Mùi hôi nồng nặc',
    desc: 'Ảnh hưởng trực tiếp đến môi trường sống xung quanh và sức khỏe người lao động tại trang trại.',
    icon: 'Masks',
    color: 'border-l-red-500',
    image: '/pain_point_odor.png',
  },
  {
    id: 2,
    title: 'Xác động vật chết',
    desc: 'Khó tiêu hủy, nguy cơ lây lan dịch bệnh cao nếu không được xử lý triệt để và khép kín.',
    icon: 'Skull',
    color: 'border-l-red-500',
    image: '/pain_point_carcass.png',
  },
  {
    id: 3,
    title: 'Tốn diện tích ủ',
    desc: 'Phương pháp ủ truyền thống cần mặt bằng lớn, thời gian kéo dài gây lãng phí quỹ đất sản xuất.',
    icon: 'Crop',
    color: 'border-l-red-500',
    image: '/pain_point_space.png',
  },
  {
    id: 4,
    title: 'Tốn nhân công',
    desc: 'Vận hành thủ công, đảo trộn vất vả, khó kiểm soát chất lượng đầu ra đồng nhất.',
    icon: 'Users',
    color: 'border-l-red-500',
    image: '/pain_point_labor.png',
  },
  {
    id: 5,
    title: 'Tồn đọng chất thải',
    desc: 'Tốc độ xử lý không kịp tốc độ phát sinh, gây ô nhiễm cục bộ và quá tải hệ thống.',
    icon: 'AlertTriangle',
    color: 'border-l-red-500',
    image: '/pain_point_backlog.png',
  },
  {
    id: 6,
    title: 'Lãng phí tài nguyên',
    desc: 'Chất thải hữu cơ quý giá bị bỏ phí thay vì được chuyển hóa thành phân bón chất lượng cao.',
    icon: 'Recycle',
    color: 'border-l-red-500',
    image: '/pain_point_waste.png',
  },
];

export const PROCESS_STEPS = [
  {
    step: 1,
    title: 'Nạp liệu',
    desc: 'Băng tải hoặc vít tải nạp chất thải thô ẩm <70% vào khoang đỉnh tháp.',
  },
  {
    step: 2,
    title: 'Trộn đều',
    desc: 'Cánh gạt trục đứng liên tục đảo dăm gỗ/trấu mồi cùng vi sinh hiếu khí.',
  },
  {
    step: 3,
    title: 'Kiểm soát',
    desc: 'Hệ thống cảm biến đo nhiệt độ & tự động cấp khí oxy liên tục vào bồn.',
  },
  {
    step: 4,
    title: 'Lên men',
    desc: 'Giai đoạn sinh nhiệt tự nhiên 60-70°C phân hủy chất hữu cơ nhanh chóng.',
  },
  {
    step: 5,
    title: 'Khử mùi',
    desc: 'Khí thoát ra được gom qua tháp phun sương & đệm vi sinh hấp thụ hoàn toàn.',
  },
  {
    step: 6,
    title: 'Sản phẩm',
    desc: 'Phần hữu cơ có độ ẩm ~35%, tơi xốp, giàu mùn được thu hoạch ở đáy tháp.',
  },
];

export const KEY_BENEFITS = [
  {
    title: 'Giảm mùi triệt để',
    desc: 'Hệ thống bồn kín và lọc khí hấp thụ thông minh triệt tiêu mùi hôi khó chịu đến 99%.',
    icon: 'Wind',
  },
  {
    title: 'Tiết kiệm diện tích',
    desc: 'Thiết kế bồn đứng tối ưu, chỉ chiếm 10% diện tích so với bãi ủ phân đống truyền thống.',
    icon: 'Grid',
  },
  {
    title: 'Rút ngắn thời gian',
    desc: 'Quá trình phân hủy hoàn tất sinh học chỉ từ 7-10 ngày thay vì 3-5 tháng thông thường.',
    icon: 'Clock',
  },
  {
    title: 'Vận hành liên tục',
    desc: 'Làm việc 24/7/365, tự động hóa toàn diện, giảm thiểu tối đa lực lượng lao động nông trại.',
    icon: 'Settings',
  },
  {
    title: 'Độ bền cực cao',
    desc: 'Vật liệu thép không gỉ SUS304 chịu mòn axit hoặc thép cacbon phủ epoxy công nghiệp nặng.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Giá trị kinh tế cao',
    desc: 'Phân hữu cơ khô tơi xốp bán thẳng cho nông trường với giá cao, nhanh chóng hoàn vốn.',
    icon: 'LineChart',
  },
];

export const FAQ_DATA = [
  {
    q: 'Tháp Cửu Mục có xử lý được xác động vật chết, thối hỏng không?',
    a: 'Hoàn toàn được. Khi gặp xác động vật lớn, tháp vận hành kết hợp cánh cắt đảo trộn mồi và sinh nhiệt độ cực cao (lên tới 70°C). Quá trình phân hủy hiếu khí cắt chuỗi protein nhanh chóng, khử nước tối đa nâng cao hiệu năng tiêu diệt mồi dịch hại.',
  },
  {
    q: 'Thời gian lên men trung bình trong tháp là bao nhiêu lâu?',
    a: 'Thông thường một mẻ nạp mới mất từ 7-10 ngày để đạt độ hoai thối sinh học hoàn toàn và đóng bao xuất bán. Quá trình nạp liệu đỉnh tháp và tháo phân đáy tháp diễn ra gối đầu liên tục hàng ngày.',
  },
  {
    q: 'Mùi hôi xả ra ngoài môi trường có thực sự biến mát không?',
    a: 'Khí xả từ quá trình lên men được tăng áp hút qua tháp xử lý khí đa tầng (bóng khử nước + màng lọc ướt kết hợp bồn lọc than hoạt tính vi sinh). Do đó triệt tiêu 95% - 99% các hợp chất Lưu huỳnh và NH3 bốc mùi.',
  },
  {
    q: 'Diện tích mặt bằng tối thiểu cần thiết để lắp ráp một cụm tháp?',
    a: 'Đối với tháp dung tích nhỏ nhất 60m³, diện tích thi công đổ móng trụ cột tháp chỉ khoảng 48m² (chưa bao gồm khu nhà kho tập kết nguyên liệu thô nếu có). Giảm tuyệt đối áp lực mặt bằng trang trại.',
  },
  {
    q: 'Điện năng tiêu thụ của tháp có cao không?',
    a: 'Mặc dù công suất lắp đặt thiết bị lớn nhằm dự phòng tải nặng lúc khởi động (30kW - 66kW), nhưng công suất chạy thực tế chỉ khoảng 18kW - 32kW thông qua thuật toán tự động biến tần thông minh tự tắt động cơ khi đạt mục tiêu.',
  },
  {
    q: 'Tuổi thọ dự kiến của bồn tháp Cửu Mục là bao lâu?',
    a: 'Kết cấu vỏ thép 2 lớp cách nhiệt bằng bông thủy tinh Polyurethane siêu nén cực dày, thành trong làm từ vật liệu chịu lực cao chống ô-xy hóa. Bảo đảm tuổi thọ thực tế vận hành bền bỉ trên 15 đến 20 năm.',
  },
];
