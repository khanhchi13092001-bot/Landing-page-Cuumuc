import React, { useState, useMemo } from 'react';
import { MODELS_DATA, WASTE_TYPES } from '../data';
import { ModelSpec, WasteTypeConfig } from '../types';
import { Calculator, ArrowRight, Zap, TrendingUp, ShieldCheck, Landmark } from 'lucide-react';

export default function ROICalculator() {
  const [selectedWasteId, setSelectedWasteId] = useState(WASTE_TYPES[0].id);
  const [dailyVolume, setDailyVolume] = useState<number>(6); // m³/ngày
  const [operatingDays, setOperatingDays] = useState<number>(350);
  const [fertilizerCustomPrice, setFertilizerCustomPrice] = useState<number>(0); // 0 means use default

  const selectedWaste = useMemo(() => {
    return WASTE_TYPES.find(w => w.id === selectedWasteId) || WASTE_TYPES[0];
  }, [selectedWasteId]);

  const activePrice = fertilizerCustomPrice > 0 ? fertilizerCustomPrice : selectedWaste.fertilizerPrice;

  // Find recommended tower configuration
  const recommendation = useMemo(() => {
    // find model where dailyVolume is between capacityMin and capacityMax
    // if dailyVolume is extremely small, use the smallest model
    // if dailyVolume is larger than 25, we will recommend multiple towers
    const volume = dailyVolume;
    let count = 1;
    let model: ModelSpec | null = null;

    if (volume > 25) {
      count = Math.ceil(volume / 25);
      const subVolume = volume / count;
      model = MODELS_DATA.find(m => subVolume <= m.capacityMax) || MODELS_DATA[MODELS_DATA.length - 1];
    } else {
      model = MODELS_DATA.find(m => volume <= m.capacityMax) || MODELS_DATA[MODELS_DATA.length - 1];
    }

    // estimated base cost in VND (for ROI purposes)
    let estimatedCost = 0;
    if (model) {
      if (model.id === '11ffg-60') estimatedCost = 1100000000;
      else if (model.id === '11ffg-100') estimatedCost = 1600000000;
      else if (model.id === '11ffg-120') estimatedCost = 1950000000;
      else if (model.id === '11ffg-160') estimatedCost = 2500000000;
    }

    return {
      model,
      count,
      totalCost: estimatedCost * count,
    };
  }, [dailyVolume]);

  // Calculations
  const metrics = useMemo(() => {
    const rawVolume = dailyVolume; // m³
    const rawMass = rawVolume * selectedWaste.density; // kg wet waste
    
    // Output dry fertilizer volume (m³)
    const fertVolume = rawVolume * selectedWaste.conversionRate;
    // Dry organic fertilizer density is typically ~600 kg/m³
    const fertDensity = 600;
    const fertMass = fertVolume * fertDensity; // kg dry fertilizer per day

    const dailyRevenue = fertMass * activePrice;
    const dailySavings = rawVolume * selectedWaste.treatmentSavings;
    const dailyBenefit = dailyRevenue + dailySavings;

    const annualRevenue = dailyRevenue * operatingDays;
    const annualSavings = dailySavings * operatingDays;
    const annualBenefit = dailyBenefit * operatingDays;

    // Operating expenses per year. Approx 150,000 VND power & micro-dosage cost per raw m³ processed
    const operatingCostPerM3 = 45000; // VND
    const annualOpEx = rawVolume * operatingCostPerM3 * operatingDays;
    
    // Net profit
    const annualNetBenefit = annualBenefit - annualOpEx;

    const roiYears = recommendation.totalCost / (annualNetBenefit > 0 ? annualNetBenefit : 1);

    return {
      rawMass,
      fertMass,
      annualRevenue,
      annualSavings,
      annualOpEx,
      annualNetBenefit,
      roiYears: annualNetBenefit > 0 ? parseFloat(roiYears.toFixed(1)) : 99,
    };
  }, [dailyVolume, selectedWaste, activePrice, operatingDays, recommendation]);

  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };
  return (
    <div className="bg-white rounded-2xl border border-outline-variant p-8 md:p-10" id="roi-calculator">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-outline-variant gap-4">
        <div>
          <span className="text-sm font-mono font-black tracking-widest text-[#2c694e] uppercase bg-[#b1f0ce] px-4 py-1.5 rounded-lg shadow-sm">
            Máy tính kinh tế B2B
          </span>
          <h3 className="text-3xl font-extrabold font-sans text-primary mt-3">
            Ước Tính Hiệu Quả Đầu Tư (ROI) &amp; Chọn Tháp
          </h3>
          <p className="text-base text-on-surface-variant font-medium mt-2">
            Không chỉ giải quyết ô nhiễm, Cửu Mục giúp chuyển đổi chất thải nông nghiệp thành nguồn lợi nhuận lớn.
          </p>
        </div>
        <div className="flex items-center gap-2.5 text-primary font-mono text-base bg-surface-container py-2.5 px-5 rounded-xl font-bold self-start md:self-auto">
          <Calculator className="w-5 h-5 text-cta-orange" />
          <span>Phiên bản 1.25.1</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Section (Inputs) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant space-y-5">
            <h4 className="font-black text-sm text-primary uppercase tracking-wider font-mono">
              1. Đặc tính chất thải của trang trại
            </h4>
            
            {/* Waste type selector */}
            <div>
              <label className="block text-sm font-bold text-on-surface-variant mb-2">
                Loại chất thải cần xử lý
              </label>
              <div className="grid grid-cols-2 gap-3">
                {WASTE_TYPES.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      setSelectedWasteId(w.id);
                      setFertilizerCustomPrice(0); // reset custom price
                    }}
                    className={`p-3.5 text-left rounded-xl border text-sm font-bold transition-all duration-200 flex flex-col justify-between h-20 cursor-pointer ${
                      selectedWasteId === w.id
                        ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary'
                        : 'border-outline-variant bg-white hover:bg-surface-container-low text-on-surface'
                    }`}
                  >
                    <span className="font-extrabold">{w.name}</span>
                    <span className="text-xs opacity-75 font-mono mt-1 block">
                      ~{w.density}kg/m³, ẩm {w.averageMoisture}%
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Waste volume slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-bold text-on-surface-variant">
                  Khối lượng phát sinh hàng ngày
                </label>
                <div className="flex items-center gap-1.5 bg-white border border-outline-variant/60 px-3 py-1.5 rounded-xl shadow-sm">
                  <input
                    type="number"
                    value={dailyVolume}
                    min={1}
                    max={100}
                    onChange={(e) => setDailyVolume(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 text-center border-none outline-none font-sans text-sm md:text-base font-black focus:ring-0 text-primary p-0"
                  />
                  <span className="text-xs font-mono font-bold text-on-surface-variant">m³/ngày</span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                step="1"
                value={dailyVolume}
                onChange={(e) => setDailyVolume(parseInt(e.target.value))}
                className="w-full h-2 bg-outline-variant rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
              />
              <div className="flex justify-between text-xs text-on-surface-variant font-mono mt-2">
                <span>1 m³</span>
                <span className="font-bold">25 m³ (Tháp đơn cực đại)</span>
                <span>50 m³</span>
              </div>
            </div>
          </div>

          <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant space-y-5">
            <h4 className="font-black text-sm text-primary uppercase tracking-wider font-mono">
              2. Tham số tài chính bổ sung
            </h4>

            {/* Price of fertilizer */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-bold text-on-surface-variant">
                  Giá phân thành phẩm mong muốn
                </label>
                <span className="text-sm font-mono text-primary font-black">
                  {formatVND(activePrice)}/kg
                </span>
              </div>
              <input
                type="number"
                placeholder={`Mặc định: ${selectedWaste.fertilizerPrice} đ`}
                onChange={(e) => setFertilizerCustomPrice(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full text-base px-5 py-4 border border-outline-variant rounded-2xl focus:ring-1 focus:ring-primary focus:border-primary text-on-surface bg-slate-50/50 outline-none hover:bg-slate-50 transition-all font-sans font-medium"
              />
              <span className="text-xs text-on-surface-variant mt-2 block leading-relaxed italic">
                Nhiều nông trại bán sỉ phân đạt tiêu chuẩn từ 1,800đ - 3,500đ/kg tùy độ dinh dưỡng.
              </span>
            </div>

            {/* Operating days per year */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-bold text-on-surface-variant">
                  Số ngày vận hành một năm
                </label>
                <span className="text-sm font-mono font-bold text-on-surface-variant">{operatingDays} ngày</span>
              </div>
              <select
                value={operatingDays}
                onChange={(e) => setOperatingDays(parseInt(e.target.value))}
                className="w-full text-base px-5 py-4 border border-outline-variant rounded-2xl focus:ring-1 focus:ring-primary focus:border-primary text-on-surface bg-white outline-none cursor-pointer hover:bg-slate-50 transition-all font-sans font-medium"
              >
                <option value={365}>Chạy liên tục quanh năm (365 ngày)</option>
                <option value={350}>Thời gian bảo trì thông thường (350 ngày)</option>
                <option value={300}>Vận hành gián đoạn (300 ngày)</option>
              </select>
            </div>
          </div>

          {/* Description of materials */}
          <div className="p-5 bg-primary/5 rounded-2xl border border-primary/20 text-sm leading-relaxed">
            <span className="font-extrabold text-primary block mb-1">💡 Đánh giá nguyên liệu:</span>
            <p className="text-on-surface-variant font-medium">
              {selectedWaste.description} Với khối lượng thô <span className="font-mono font-bold text-primary">{dailyVolume} m³/ngày</span> (~{(dailyVolume * selectedWaste.density / 1000).toFixed(1)} tấn/ngày), quá trình lên men sẽ rút nước từ {selectedWaste.averageMoisture}% xuống còn khoảng 35%.
            </p>
          </div>
        </div>

        {/* Results Section (Outputs) */}
        <div className="lg:col-span-7 bg-surface-container rounded-3xl p-8 md:p-10 flex flex-col justify-between shadow-xs border border-outline-variant/60">
          <div className="space-y-6">
            
            {/* Suggested Configuration */}
            <div>
              <span className="text-xs font-mono text-on-surface-variant uppercase tracking-wider block mb-2 font-bold">
                Đề xuất hệ tháp tối ưu
              </span>
              <div className="bg-white p-5 rounded-2xl border border-primary/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-2xl shrink-0">
                    {recommendation.count}x
                  </div>
                  <div>
                    <h5 className="font-extrabold text-xl text-primary flex items-center gap-2">
                      Model {recommendation.model?.name}
                      <span className="text-xs text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-lg font-mono font-bold">
                        Dung tích {recommendation.model?.volume}m³
                      </span>
                    </h5>
                    <p className="text-xs md:text-sm text-on-surface-variant mt-1">
                      Lượng xử lý lý thuyết: {recommendation.model ? `${recommendation.model.capacityMin}~${recommendation.model.capacityMax}` : ''} m³/ngày
                    </p>
                  </div>
                </div>
                
                <div className="text-left md:text-right">
                  <span className="text-xs text-on-surface-variant block font-mono font-semibold">Chi phí đầu tư dự kiến</span>
                  <span className="font-black text-xl md:text-2xl text-cta-orange block mt-0.5">
                    {formatVND(recommendation.totalCost)}
                  </span>
                  <span className="text-xs block text-on-surface-variant mt-1">
                    (Vận hành tháp đơn tiêu thụ {recommendation.model?.powerOperating}kW)
                  </span>
                </div>
              </div>
              {recommendation.count > 1 && (
                <p className="text-xs text-cta-orange mt-2.5 flex items-center gap-1 font-mono font-bold bg-orange-50 border border-orange-100 p-3 rounded-xl leading-normal">
                  <span>⚠️ Gợi ý: Khối lượng vượt quá tháp tối đa (25m³/ngày). Khuyên dùng {recommendation.count} tháp chạy ghép song song để đảm bảo vận tải.</span>
                </p>
              )}
            </div>

            {/* Dynamic visual graph / grid of economics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Daily metrics */}
              <div className="bg-white p-5 rounded-2xl border border-outline-variant shadow-xs">
                <span className="text-xs md:text-sm font-mono font-bold text-on-surface-variant block">Thu hoạch hàng ngày</span>
                <span className="text-3xl font-black text-primary flex items-baseline gap-1 mt-1.5 font-sans">
                  {metrics.fertMass.toLocaleString('vi-VN')} <span className="text-sm font-bold text-on-surface-variant uppercase font-mono">kg</span>
                </span>
                <span className="text-xs text-on-surface-variant/90 block mt-2 leading-relaxed">
                  Phân bón khô hữu cơ tơi xốp, không mùi, thích hợp gieo trồng ngay.
                </span>
                <div className="mt-4 pt-4 border-t border-outline-variant space-y-1.5">
                  <div className="flex justify-between text-xs md:text-sm">
                    <span className="text-on-surface-variant font-medium">Lượng thô (Wet waste):</span>
                    <span className="font-mono font-bold text-on-surface">{(metrics.rawMass / 1000).toFixed(1)} tấn</span>
                  </div>
                  <div className="flex justify-between text-xs md:text-sm">
                    <span className="text-on-surface-variant font-medium">Hao hụt bay hơi nước:</span>
                    <span className="font-mono text-cta-orange font-bold">-{(100 - selectedWaste.conversionRate * 100 * (600 / selectedWaste.density)).toFixed(0)}%</span>
                  </div>
                </div>
              </div>

              {/* Annual financial metrics */}
              <div className="bg-white p-5 rounded-2xl border border-outline-variant shadow-xs">
                <span className="text-xs md:text-sm font-mono font-bold text-on-surface-variant block">Doanh thu thương mại / năm</span>
                <span className="text-3xl font-black text-primary flex items-baseline gap-1 mt-1.5 font-sans">
                  {formatVND(metrics.annualRevenue)}
                </span>
                <span className="text-xs text-on-surface-variant/90 block mt-2 leading-relaxed">
                  Lượng bán sỉ hàng năm: {(metrics.fertMass * operatingDays / 1000).toLocaleString('vi-VN')} tấn phân khô tơi xốp đóng bao.
                </span>
                <div className="mt-4 pt-4 border-t border-outline-variant space-y-1.5">
                  <div className="flex justify-between text-xs md:text-sm">
                    <span className="text-on-surface-variant font-medium">Tiết giảm xử lý môi trường:</span>
                    <span className="font-mono text-primary font-bold">+{formatVND(metrics.annualSavings)}</span>
                  </div>
                  <div className="flex justify-between text-xs md:text-sm">
                    <span className="text-on-surface-variant font-medium">OpEx (Chế phẩm &amp; điện năng):</span>
                    <span className="font-mono text-red-500 font-bold">-{formatVND(metrics.annualOpEx)}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* NET FINANCIAL IMPACT & PAYBACK DURATION */}
            <div className="bg-[#0f5238] text-white p-6 md:p-8 rounded-3xl relative overflow-hidden shadow-md">
              <div className="absolute right-0 bottom-0 opacity-10">
                <Landmark className="w-44 h-44 transform translate-x-12 translate-y-12" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
                <div>
                  <span className="text-xs font-mono font-black tracking-widest text-[#b1f0ce] uppercase">
                    Lợi nhuận ròng hàng năm (Net Income)
                  </span>
                  <div className="text-2xl md:text-3xl font-black mt-1.5">
                    {formatVND(metrics.annualNetBenefit)}
                  </div>
                  <span className="text-xs opacity-80 block mt-2.5 leading-relaxed font-sans">
                    (Vốn hoá doanh thu phân sinh ra + số phạt môi trường bỏ lọt trừ đi hao mòn vận hành)
                  </span>
                </div>
                
                <div className="border-t md:border-t-0 md:border-l border-white/20 pt-4 md:pt-0 md:pl-6 flex flex-col justify-center">
                  <span className="text-xs font-mono font-black tracking-widest text-white uppercase">
                    Thời gian thu hồi toàn bộ vốn
                  </span>
                  <div className="text-3xl md:text-4xl font-black flex items-baseline gap-2 mt-1.5">
                    {metrics.roiYears > 10 ? 'Liên hệ' : `${metrics.roiYears} năm`}
                    {metrics.roiYears <= 3 && (
                      <span className="text-xs font-mono font-bold text-[#b1f0ce] bg-white/10 px-3 py-1 rounded-xl">
                        SIÊU NHANH
                      </span>
                    )}
                  </div>
                  <span className="text-xs opacity-80 block mt-2 leading-relaxed">
                    Tháp vận hành liên tục 15-20 năm, sinh lời trọn đời từ năm thứ {Math.ceil(metrics.roiYears)}
                  </span>
                </div>
              </div>
            </div>

          </div>

          <div className="mt-8 pt-5 border-t border-outline-variant flex flex-col sm:flex-row justify-between items-center gap-4 text-xs md:text-sm font-semibold">
            <span className="text-on-surface-variant text-center sm:text-left leading-relaxed">
              * Ước tính mang tính chất tham khảo kỹ thuật. Vui lòng gửi yêu cầu để kỹ sư Cửu Mục lập toán đồ cụ thể.
            </span>
            <a
              href="#contact-form"
              className="px-5 py-3 bg-cta-orange hover:bg-cta-orange/90 text-white rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition-all shadow-md cursor-pointer"
            >
              Yêu cầu tư vấn kỹ thuật
              <ArrowRight className="w-4 h-4 text-white" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
