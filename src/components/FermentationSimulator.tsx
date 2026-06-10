import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, AlertCircle, Thermometer, Droplet, Shield, RefreshCw } from 'lucide-react';

export default function FermentationSimulator() {
  const [day, setDay] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [airVolume, setAirVolume] = useState<'Low' | 'Medium' | 'High'>('Medium');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setDay((prevDay) => {
          if (prevDay >= 7) {
            setIsPlaying(false);
            return 7;
          }
          return prevDay + 1;
        });
      }, 2500); // 2.5 seconds per day
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Parameters defined based on organic fermentation science
  const getParamsForDay = (currentDay: number) => {
    switch (currentDay) {
      case 1:
        return {
          temp: 35,
          moisture: 65,
          pathogen: 100,
          organicDecomp: 8,
          phase: 'Giai đoạn Thích nghi (Mesophilic)',
          desc: 'Vi sinh vật bắt đầu thích ứng với môi trường mới và nhân sinh khối sơ bộ. Nhiệt độ bồn tăng dần.',
          statusColor: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
          steamIntensity: 'h-1 block opacity-20',
        };
      case 2:
        return {
          temp: 48,
          moisture: 61,
          pathogen: 78,
          organicDecomp: 22,
          phase: 'Giai đoạn Gia nhiệt',
          desc: 'Quá trình phân hủy chất hữu cơ gia tốc nhanh chóng. Nhiệt lượng sinh trỗi dậy mạnh mẽ.',
          statusColor: 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20',
          steamIntensity: 'h-3 block opacity-40 animate-pulse',
        };
      case 3:
        return {
          temp: 65, // biological sterilizing
          moisture: 54,
          pathogen: 25,
          organicDecomp: 45,
          phase: 'Tiệt trùng Nhiệt độ cao (Thermophilic)',
          desc: 'Nhiệt độ tháp đạt trên 60°C. Tiêu diệt triệt để trứng sâu, mầm hạt cỏ và 100% dịch bệnh nguy cơ tai xanh, tả châu phi.',
          statusColor: 'text-red-500 bg-red-500/10 border-red-500/20',
          steamIntensity: 'h-6 block opacity-70 animate-bounce',
        };
      case 4:
        return {
          temp: 68, // peak temp
          moisture: 48,
          pathogen: 0, // sterilized
          organicDecomp: 68,
          phase: 'Đại phân hủy & Khô hóa',
          desc: 'Các đại phân tử hữu cơ xenluloza và đạm chuyển hóa thành axit humic sơ cấp. Mùi khó chịu bốc hơi thu gom hoàn toàn.',
          statusColor: 'text-red-600 bg-red-600/10 border-red-600/20',
          steamIntensity: 'h-8 block opacity-90 animate-bounce',
        };
      case 5:
        return {
          temp: 58,
          moisture: 42,
          pathogen: 0,
          organicDecomp: 82,
          phase: 'Gia đoạn Ổn định cấu trúc',
          desc: 'Nhiệt độ hạ dần có kiểm soát để tạo điều kiện hấp thụ oxy sâu. Cấu trúc chất hữu cơ trở nên hoai thối và tơi xốp.',
          statusColor: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
          steamIntensity: 'h-4 block opacity-50',
        };
      case 6:
        return {
          temp: 45,
          moisture: 37,
          pathogen: 0,
          organicDecomp: 92,
          phase: 'Kiệt nước khô sau cùng',
          desc: 'Sấy khô nhiệt dư nội tại. Lượng ẩm thoát nhanh, chuẩn bị chuyển hóa thành hạt phân rời không vón cục.',
          statusColor: 'text-green-500 bg-green-500/10 border-green-500/20',
          steamIntensity: 'h-2 block opacity-30',
        };
      case 7:
      default:
        return {
          temp: 38,
          moisture: 35,
          pathogen: 0,
          organicDecomp: 98,
          phase: 'Thành phẩm Hoàn chỉnh',
          desc: 'Phân bón khô hữu cơ tơi xốp, tuyệt đối an toàn và không còn mùi hôi thối, sẵn sàng xả đáy đóng bao thương phẩm.',
          statusColor: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20 border',
          steamIntensity: 'h-1 block opacity-10',
        };
    }
  };

  const currentParams = getParamsForDay(day);

  const handleReset = () => {
    setDay(1);
    setIsPlaying(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-outline-variant p-8 md:p-10" id="fermentation-simulator">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-outline-variant mb-6 gap-4">
        <div>
          <span className="text-sm font-mono font-black tracking-widest text-[#2c694e] uppercase bg-[#b1f0ce] px-4 py-1.5 rounded-lg shadow-sm">
            Giả Lập Quy Trình Lên Men Sinh Học
          </span>
          <h3 className="text-3xl font-extrabold text-primary mt-3 flex items-center gap-2">
            Mô Phỏng 7 Ngày Hoạt Động Tháp Cửu Mục
          </h3>
          <p className="text-base text-on-surface-variant mt-2 font-medium">
            Theo dõi sự thay đổi nhiệt độ, độ ẩm và sự phân hủy vi sinh khép kín trong lòng tháp.
          </p>
        </div>
        
        {/* Playback Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-5 py-3 rounded-xl font-bold flex items-center gap-2 transition-all text-sm shadow-md cursor-pointer ${
              isPlaying
                ? 'bg-orange-500 hover:bg-orange-600 text-white'
                : 'bg-primary hover:bg-[#0c422c] text-white'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-5 h-5" />
                Dừng giả lập
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                {day === 7 ? 'Chạy lại giả lập' : 'Khởi động chu kỳ.'}
              </>
            )}
          </button>
          
          <button
            onClick={handleReset}
            className="p-3 bg-surface-container hover:bg-surface-container-high rounded-xl text-on-surface-variant hover:text-on-surface transition-all shadow-sm cursor-pointer"
            title="Quay lại ngày 1"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Visual Tower Cross-section */}
        <div className="lg:col-span-5 bg-surface-container-low rounded-2xl p-6 border border-outline-variant flex flex-col items-center justify-center relative overflow-hidden min-h-[400px]">
          {/* Internal background grids */}
          <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-60"></div>
          
          {/* Main Tower Container */}
          <div className="relative w-48 md:w-56 bg-white rounded-3xl border-4 border-secondary/40 shadow-xl py-6 flex flex-col justify-between overflow-hidden relative z-10" style={{ height: '340px' }}>
            
            {/* Double-layer vacuum protection label */}
            <div className="absolute right-1 top-2 bg-secondary/80 text-[9px] font-mono text-white px-1.5 py-0.5 rounded font-bold leading-none">
              Double-Layer Insulation
            </div>

            {/* Infeed area */}
            <div className={`mx-3 border-b border-dashed border-outline-variant pb-2 relative transition-all duration-300 ${day === 1 ? 'bg-primary/5' : ''}`}>
              <div className="flex justify-between items-center text-xs text-on-surface-variant font-mono font-bold">
                <span>Cổng Nạp Liệu</span>
                {day === 1 && <span className="bg-cta-orange px-1.5 text-white text-[10px] rounded-md animate-ping absolute top-0 right-0">NEW</span>}
              </div>
              <div className="h-7 rounded-lg bg-amber-800/10 mt-1 flex items-center justify-center text-xs text-amber-900 font-extrabold">
                {day === 1 ? '📥 Nạp chất thải hữu cơ mới' : '🔒 Khóa van đỉnh tháp'}
              </div>
            </div>

            {/* Core Fermentation Bed (Middle) */}
            <div className="flex-1 px-3 py-4 flex flex-col justify-center relative bg-gradient-to-b from-amber-900/10 to-amber-950/20">
              
              {/* Heat waves / Steam effect */}
              <div className="absolute top-2 inset-x-0 flex justify-around select-none">
                <span className={`w-1 bg-[#f97316]/50 rounded-full blur-[1px] transition-all duration-500 ${currentParams.steamIntensity}`}></span>
                <span className={`w-1 bg-[#f97316]/50 rounded-full blur-[1px] transition-all duration-500 delay-100 ${currentParams.steamIntensity}`}></span>
                <span className={`w-1 bg-[#f97316]/50 rounded-full blur-[1px] transition-all duration-500 delay-200 ${currentParams.steamIntensity}`}></span>
              </div>

              {/* Impeller / Mixer Axis */}
              <div className="absolute inset-y-0 left-1/2 w-1 bg-secondary/30 transform -translate-x-1/2"></div>
              
              {/* Rotating paddle blades */}
              <div className={`absolute top-1/4 left-1/2 w-32 h-6 border-y border-secondary/20 bg-secondary/10 rounded-full transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-between px-2.5 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }}>
                <span className="w-1.5 h-1.5 bg-[#f97316] rounded-full"></span>
                <span className="text-[9px] font-mono font-bold select-none opacity-60">Cánh Đảo Trực</span>
                <span className="w-1.5 h-1.5 bg-[#f97316] rounded-full"></span>
              </div>
              
              <div className={`absolute top-2/3 left-1/2 w-36 h-6 border-y border-secondary/20 bg-secondary/10 rounded-full transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-between px-2.5 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }}>
                <span className="w-1.5 h-1.5 bg-[#f97316] rounded-full"></span>
                <span className="text-[9px] font-mono font-bold select-none opacity-60">Cấp Ô-xy Đáy</span>
                <span className="w-1.5 h-1.5 bg-[#f97316] rounded-full"></span>
              </div>

              {/* Core state indicator inside the tank */}
              <div className="text-center relative z-20 mt-4 bg-white/70 backdrop-blur-xs py-1.5 rounded-xl mx-2 shadow-sm border border-secondary/10">
                <span className="block text-[9px] font-mono uppercase tracking-wider text-on-surface-variant font-black">Nhiệt ẩm lòng tháp</span>
                <span className="inline-block text-xl font-mono font-black text-amber-950 mt-0.5">
                  {currentParams.temp}°C
                </span>
                <span className="block text-xs font-bold text-amber-800 font-mono">
                  Độ ẩm {currentParams.moisture}%
                </span>
              </div>

            </div>

            {/* Outfeed Augor (Bottom) */}
            <div className={`mx-3 border-t border-dashed border-outline-variant pt-2 text-center transition-all duration-300 ${day === 7 ? 'bg-primary/10' : ''}`}>
              <div className="flex justify-between items-center text-xs text-on-surface-variant font-mono font-bold">
                <span>Cổng Xả Ủ Đáy</span>
                {day === 7 && <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>}
              </div>
              <div className="h-7 rounded-lg bg-emerald-800/10 mt-1 flex items-center justify-center text-xs text-emerald-900 font-extrabold overflow-hidden">
                {day === 7 ? '📤 THÀNH PHẨM SẴN SÀNG' : '🕒 Đang xử lý bôn kín'}
              </div>
            </div>

          </div>

          {/* Simulated aeration control button */}
          <div className="mt-5 flex gap-2 relative z-10 bg-white p-1.5 rounded-xl border border-outline-variant shadow-sm text-sm">
            <span className="text-xs self-center pl-1 font-bold text-on-surface-variant font-mono">Quạt khí:</span>
            {['Low', 'Medium', 'High'].map((level) => (
              <button
                key={level}
                onClick={() => setAirVolume(level as any)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  airVolume === level
                    ? 'bg-primary text-white'
                    : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                }`}
              >
                {level === 'Low' ? 'Nhẹ' : level === 'Medium' ? 'Vừa' : 'Mạnh'}
              </button>
            ))}
          </div>
        </div>

        {/* Dashboard parameters and progress (Outputs) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Timeline Progress */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-mono font-bold text-on-surface-variant">Tiến trình chu trình lên men</span>
                <span className="text-sm md:text-base font-black text-primary font-mono bg-primary/10 px-3.5 py-1 rounded-full">
                  NGÀY {day} / 7
                </span>
              </div>
              
              {/* Day badges */}
              <div className="grid grid-cols-7 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setDay(d);
                      setIsPlaying(false);
                    }}
                    className={`py-3 text-center text-sm font-extrabold font-mono rounded-xl transition-all border cursor-pointer ${
                      day === d
                        ? 'bg-primary text-white border-primary shadow-lg scale-105'
                        : d < day
                        ? 'bg-[#b1f0ce] text-[#0f5238] border-transparent opacity-90'
                        : 'bg-white hover:bg-surface-container-low text-on-surface-variant border-outline-variant'
                    }`}
                  >
                    N{d}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Phase Details */}
            <div className={`p-5 rounded-2xl border ${currentParams.statusColor} transition-all duration-300`}>
              <span className="text-xs font-mono tracking-wider uppercase block font-black">GIAI ĐOẠN HIỆN TẠI</span>
              <h4 className="text-xl font-extrabold font-sans mt-1">{currentParams.phase}</h4>
              <p className="text-sm md:text-base text-on-surface-variant mt-3 leading-relaxed font-medium">
                {currentParams.desc}
              </p>
            </div>

            {/* Parameter Gauges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Gauge 1: Temperature */}
              <div className="bg-white p-5 rounded-2xl border border-outline-variant flex flex-col justify-between h-32 shadow-sm">
                <div className="flex items-center gap-2 text-red-500">
                  <Thermometer className="w-5 h-5" />
                  <span className="text-sm font-bold font-mono">Nhiệt độ tháp</span>
                </div>
                <div className="text-3xl font-black text-on-surface font-mono mt-1">
                  {currentParams.temp}°C
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-red-500 h-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (currentParams.temp / 80) * 100)}%` }}
                  ></div>
                </div>
                <span className="text-xs text-on-surface-variant/90 font-medium block mt-1.5">
                  {currentParams.temp >= 60 ? '🔥 Tiêu độc mầm bệnh' : 'Ổn định sinh học'}
                </span>
              </div>

              {/* Gauge 2: Moisture */}
              <div className="bg-white p-5 rounded-2xl border border-outline-variant flex flex-col justify-between h-32 shadow-sm">
                <div className="flex items-center gap-2 text-blue-500">
                  <Droplet className="w-5 h-5" />
                  <span className="text-sm font-bold font-mono">Độ ẩm phân</span>
                </div>
                <div className="text-3xl font-black text-on-surface font-mono mt-1">
                  {currentParams.moisture}%
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-blue-500 h-full transition-all duration-500"
                    style={{ width: `${currentParams.moisture}%` }}
                  ></div>
                </div>
                <span className="text-xs text-on-surface-variant/90 font-medium block mt-1.5">
                  Mục tiêu thành phẩm: &lt;35%
                </span>
              </div>

              {/* Gauge 3: Pathogen removal & Organic decomp */}
              <div className="bg-white p-5 rounded-2xl border border-outline-variant flex flex-col justify-between h-32 shadow-sm">
                <div className="flex items-center gap-2 text-emerald-600">
                  <Shield className="w-5 h-5" />
                  <span className="text-sm font-bold font-mono">Phân hủy hữu cơ</span>
                </div>
                <div className="text-3xl font-black text-on-surface font-mono mt-1">
                  {currentParams.organicDecomp}%
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-emerald-600 h-full transition-all duration-500"
                    style={{ width: `${currentParams.organicDecomp}%` }}
                  ></div>
                </div>
                <span className="text-xs text-on-surface-variant/90 font-medium block mt-1.5">
                  {currentParams.pathogen > 0 ? `🦠 Có mầm bệnh (${currentParams.pathogen}%)` : '✅ ĐÃ TIÊU ĐỘC 100%'}
                </span>
              </div>

            </div>

          </div>

          <div className="mt-6 p-5 bg-yellow-50 border border-yellow-200/50 rounded-2xl flex items-start gap-3 text-sm md:text-base text-yellow-900 leading-relaxed font-medium">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
            <p>
              <strong>Chú thích kỹ thuật:</strong> Quá trình sinh khối hiếu khí sấy phân bằng nhiệt năng sinh học tự thân (không cần lò đốt nhiệt cưỡng bức phụ trợ bên ngoài). Nhờ đó tiết kiệm chi phí nhiên liệu tối ưu cho chủ trang trại lên men.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
