/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone,
  Check,
  MapPin,
  Mail,
  ChevronDown,
  Info,
  Layers,
  Settings,
  CheckCircle,
  TrendingUp,
  AlertTriangle,
  Recycle,
  ShieldAlert,
  ArrowRight,
  Calculator,
  Flame,
  MessageCircle,
  HelpCircle,
  FileSpreadsheet,
  Gauge,
  Factory,
  Database,
  Users,
  Play
} from 'lucide-react';

import FermentationSimulator from './components/FermentationSimulator';
import ContactManager from './components/ContactManager';
import { MODELS_DATA, WASTE_TYPES, PAIN_POINTS, PROCESS_STEPS, KEY_BENEFITS, FAQ_DATA } from './data';
import { ContactRequest } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'landing' | 'simulator' | 'leads'>('landing');
  const [highlightedModel, setHighlightedModel] = useState<string>('11ffg-60');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [refreshLeads, setRefreshLeads] = useState<number>(0);

  // Lead Form States
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    farmName: '',
    wasteType: 'Phân heo',
    volume: 5,
    notes: ''
  });
  const [lastSubmittedLead, setLastSubmittedLead] = useState<any>(null);
  const [copiedZalo, setCopiedZalo] = useState<boolean>(false);
  const [isSubmitSuccess, setIsSubmitSuccess] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Smooth scroll helper
  const scrollToId = (id: string) => {
    setActiveTab('landing');
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone) {
      alert('Vui lòng điền đủ Họ tên và Số điện thoại!');
      return;
    }

    setSubmitting(true);
    setCopiedZalo(false);

    const currentLead = {
      fullName: formData.fullName,
      phone: formData.phone,
      farmName: formData.farmName || 'Kinh doanh cá thể',
      wasteType: formData.wasteType,
      volume: Number(formData.volume),
      notes: formData.notes
    };
    setLastSubmittedLead(currentLead);

    // Auto-copy registration info to clipboard
    const zaloMessage = `Yêu cầu tư vấn Tháp ủ lên men Cửu Mục:\n` +
      `- Khách hàng: ${formData.fullName}\n` +
      `- Số điện thoại: ${formData.phone}\n` +
      `- Đơn vị / Trang trại: ${formData.farmName || 'Kinh doanh cá thể'}\n` +
      `- Loại chất thải: ${formData.wasteType}\n` +
      `- Lượng phát sinh: ${formData.volume} m³/ngày\n` +
      `- Ghi chú thêm: ${formData.notes || 'Không có'}\n\n` +
      `Gửi từ Tháp Lên Men Cửu Mục.`;

    try {
      navigator.clipboard.writeText(zaloMessage);
      setCopiedZalo(true);
    } catch (err) {
      console.warn('Auto copy failed, will copy on direct button click:', err);
    }

    // Simulate submission delay
    setTimeout(() => {
      const newLead: ContactRequest = {
        id: 'lead-' + Date.now(),
        fullName: formData.fullName,
        phone: formData.phone,
        farmName: formData.farmName || 'Kinh doanh cá thể',
        wasteType: formData.wasteType,
        volume: Number(formData.volume),
        notes: formData.notes,
        timestamp: new Date().toLocaleString('vi-VN'),
        status: 'new'
      };

      const existingData = localStorage.getItem('cuumuc_contacts');
      let leadsList: ContactRequest[] = [];
      if (existingData) {
        try {
          leadsList = JSON.parse(existingData);
        } catch (err) {
          console.error(err);
        }
      }
      leadsList.unshift(newLead);
      localStorage.setItem('cuumuc_contacts', JSON.stringify(leadsList));

      setIsSubmitSuccess(true);
      setSubmitting(false);
      setRefreshLeads(prev => prev + 1);

      // Reset form variables while staying ready for another submission
      setFormData({
        fullName: '',
        phone: '',
        farmName: '',
        wasteType: 'Phân heo',
        volume: 5,
        notes: ''
      });
    }, 1000);
  };

  const handleOpenZaloDirectly = () => {
    if (!lastSubmittedLead) return;
    const zaloMessage = `Yêu cầu tư vấn Tháp ủ lên men Cửu Mục:\n` +
      `- Khách hàng: ${lastSubmittedLead.fullName}\n` +
      `- Số điện thoại: ${lastSubmittedLead.phone}\n` +
      `- Đơn vị / Trang trại: ${lastSubmittedLead.farmName}\n` +
      `- Loại chất thải: ${lastSubmittedLead.wasteType}\n` +
      `- Lượng phát sinh: ${lastSubmittedLead.volume} m³/ngày\n` +
      `- Ghi chú thêm: ${lastSubmittedLead.notes || 'Không có'}\n\n` +
      `Gửi từ Tháp Lên Men Cửu Mục.`;

    navigator.clipboard.writeText(zaloMessage)
      .then(() => {
        setCopiedZalo(true);
        window.open('https://zalo.me/0365987145', '_blank');
      })
      .catch(err => {
        console.error('Copy on click error:', err);
        window.open('https://zalo.me/0365987145', '_blank');
      });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="bg-background text-on-background min-h-screen font-sans selection:bg-primary/20 selection:text-primary">
      
      {/* Sticky Zalo Widget */}
      <a
        href="https://zalo.me/0365987145"
        target="_blank"
        rel="noopener noreferrer"
        referrerPolicy="no-referrer"
        className="fixed bottom-8 right-8 z-50 bg-cta-orange text-white p-3.5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group border border-white/20"
      >
        <MessageCircle className="w-6 h-6 animate-pulse" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 font-bold whitespace-nowrap text-sm">
          Hỗ trợ Zalo: 0365.987.145
        </span>
      </a>

      {/* Navigation Bar */}
      <header className="bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant shadow-lg transition-all duration-300">
        <nav className="max-w-[1440px] mx-auto px-4 md:px-8 flex justify-between items-center h-24">
          
          {/* Logo - Highlighted & Styled as a Premium Brand Anchor */}
          <div className="flex items-center gap-4 select-none cursor-pointer group shrink-0" onClick={() => scrollToId('hero-section')}>
            {/* Highly accurate green Jiumu brand mark with subtle container */}
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border-2 border-emerald-100/90 flex items-center justify-center shadow-md group-hover:scale-105 group-hover:bg-emerald-100/80 group-hover:border-emerald-300 transition-all duration-300 ring-4 ring-emerald-50/50">
              <svg viewBox="0 0 100 100" className="w-12 h-12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g fill="#0f5238">
                  {/* Left shape of Jiumu logo */}
                  <path d="M 45,70 L 26,70 C 25,50 25,35 34,24 C 40,16 49,15 57,17 C 46,23 45,35 45,48 Z" />
                  {/* Right shape of Jiumu logo (180 deg rotated) */}
                  <path d="M 45,70 L 26,70 C 25,50 25,35 34,24 C 40,16 49,15 57,17 C 46,23 45,35 45,48 Z" transform="rotate(180, 50, 50)" />
                </g>
              </svg>
            </div>
            
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-2">
                <span className="text-2xl md:text-3xl font-black text-[#0f5238] font-sans tracking-tight leading-none group-hover:text-emerald-950 transition-colors">CỬU MỤC</span>
                <span className="text-[10px] bg-red-600 text-white font-mono font-black px-1.5 py-0.5 rounded shadow-sm tracking-wider uppercase leading-none">JIUMU</span>
              </div>
              <span className="text-[10px] md:text-[11px] text-emerald-800 font-extrabold uppercase tracking-[0.18em] mt-1.5 block leading-none">
                AEROBIC FERMENTATION
              </span>
            </div>
          </div>

          {/* Right-aligned Navigation & CTA Group */}
          <div className="flex items-center gap-6 md:gap-8 ml-auto">
            {/* Nav Items - Realigned, streamlined, highly organized with consistent spacing */}
            <div className="hidden lg:flex items-center gap-4">
              <button
                onClick={() => { setActiveTab('landing'); scrollToId('product-features'); }}
                className={`group text-[14px] md:text-[15px] font-extrabold tracking-wider uppercase flex items-center gap-2.5 h-12 px-6 rounded-xl border-2 transition-all duration-300 hover:scale-105 active:scale-95 shadow-md hover:shadow-lg ${
                  activeTab === 'landing' 
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-emerald-200' 
                    : 'bg-emerald-50 border-emerald-200/80 text-emerald-800 hover:bg-emerald-100/80 hover:border-emerald-300'
                }`}
              >
                <Recycle className="w-5 h-5 text-emerald-600 group-hover:rotate-180 transition-transform duration-700" />
                <span>CÔNG NGHỆ</span>
              </button>
              
              <button
                onClick={() => { setActiveTab('landing'); scrollToId('pain-points'); }}
                className="group text-[14px] md:text-[15px] font-extrabold tracking-wider uppercase flex items-center gap-2.5 h-12 px-6 rounded-xl border-2 transition-all duration-300 hover:scale-105 active:scale-95 bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 hover:border-rose-300 shadow-md hover:shadow-lg shadow-rose-100"
              >
                <ShieldAlert className="w-5 h-5 text-rose-600 group-hover:animate-bounce" />
                <span>NỖI ĐAU</span>
              </button>
              
              <button
                onClick={() => { setActiveTab('landing'); scrollToId('key-benefits'); }}
                className="group text-[14px] md:text-[15px] font-extrabold tracking-wider uppercase flex items-center gap-2.5 h-12 px-6 rounded-xl border-2 transition-all duration-300 hover:scale-105 active:scale-95 bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100 hover:border-amber-300 shadow-md hover:shadow-lg shadow-amber-100"
              >
                <TrendingUp className="w-5 h-5 text-amber-700 group-hover:translate-y-[-2px] transition-transform" />
                <span>LỢI ÍCH</span>
              </button>
            </div>

            {/* Hotline CTA */}
            <div className="flex items-center gap-3">
              <a
                href="tel:0365987145"
                className="hidden xl:inline-flex text-[13px] font-mono font-bold bg-surface-container text-on-secondary-container hover:bg-surface-variant h-12 px-4 rounded-xl items-center gap-1.5 transition-colors border border-outline-variant shadow-sm"
              >
                <Phone className="w-4 h-4 text-cta-orange animate-bounce" />
                Hotline: 0365.987.145
              </a>
              <motion.button
                onClick={() => scrollToId('contact-form')}
                className="relative bg-primary hover:bg-primary-container text-white h-12 px-6 rounded-xl text-[13px] font-bold shadow-md hover:shadow-lg flex items-center gap-2 overflow-hidden select-none"
                animate={{
                  boxShadow: [
                    "0 0 0 0px rgba(15, 82, 56, 0.4)",
                    "0 0 0 10px rgba(15, 82, 56, 0)",
                    "0 0 0 0px rgba(15, 82, 56, 0.4)",
                  ],
                  scale: [1, 1.03, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Continuous glint/shimmer overlay */}
                <motion.div
                  className="absolute inset-0 w-[40%] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                  initial={{ left: '-100%' }}
                  animate={{ left: '200%' }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    repeatDelay: 1.2
                  }}
                />

                {/* Animated ringing phone icon */}
                <motion.span
                  className="flex items-center justify-center"
                  animate={{ rotate: [0, -15, 15, -15, 15, 0] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    repeatDelay: 1.8
                  }}
                >
                  <Phone className="w-4 h-4 text-[#95d4b3]" />
                </motion.span>

                <span className="relative z-10 tracking-wide font-extrabold text-[13px] uppercase">
                  Đăng Ký Tư Vấn
                </span>
              </motion.button>
            </div>
          </div>

        </nav>
      </header>

      {/* Main Container */}
      <main className="pb-16">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: LANDING PAGE */}
          {activeTab === 'landing' && (
            <motion.div
              key="landing-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {/* SECTION 1: HERO */}
              <section className="bg-surface-container-low py-16 md:py-24 relative overflow-hidden" id="hero-section">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none"></div>
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  
                  <div className="lg:col-span-7 space-y-6">
                    <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-mono font-bold px-3 py-1 rounded-full border border-primary/20">
                      <Flame className="w-3.5 h-3.5 text-cta-orange animate-pulse" />
                      Công nghệ sinh học hiếu khí bồn kín đột phá 2026
                    </span>
                    
                    <h1 className="text-3xl md:text-5xl font-black font-sans text-primary tracking-tight leading-tight uppercase">
                      Xử Lý Phân Chăn Nuôi, Xác Động Vật &amp; Chất Thải Hữu Cơ <span className="text-cta-orange">Trong Hệ Thống Bồn Kín</span>
                    </h1>
                    
                    <p className="text-base md:text-lg text-on-surface-variant leading-relaxed max-w-2xl">
                      Giải pháp tự động, tiết kiệm diện tích tối ưu, kiểm soát mùi tuyệt hảo và chuyển hóa 100% chất hữu cơ thành phân bón hữu cơ giá trị thương mại cao cho trang trại chăn nuôi công nghiệp hiện đại.
                    </p>

                    {/* Bullet stats highlights removed */}

                    <div className="flex flex-wrap gap-4 pt-2">
                      <a
                        href="https://zalo.me/0365987145"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-cta-orange hover:bg-cta-orange/90 text-white px-8 py-4 rounded-xl text-sm font-bold flex items-center gap-2.5 transition-all shadow-md hover:shadow-lg active:scale-98"
                      >
                        <MessageCircle className="w-5 h-5 fill-current" />
                        Liên Hệ Nhận Tư Vấn
                      </a>
                      
                      <button
                        onClick={() => setActiveTab('simulator')}
                        className="bg-primary/10 text-primary hover:bg-primary/20 px-6 py-4 rounded-xl text-sm font-bold flex items-center gap-1.5 font-mono"
                      >
                        <Gauge className="w-4 h-4 text-cta-orange" />
                        Chạy demo bồn chứa
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 relative">
                    <div className="absolute -inset-4 bg-primary/10 rounded-full blur-3xl opacity-60"></div>
                    <div className="relative border-4 border-white shadow-2xl rounded-2xl overflow-hidden glass-card">
                      <img
                        alt="Hệ thống tháp lên men Cửu Mục"
                        className="w-full h-[400px] object-cover hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBxzAYANHUsRZdabaRw3e0g6TZHTjtxr6fzOk022VEkrwiRCSO2V8q85Uxfnr0y3wnXfs-qIyM_hL65YUUZ6gxqvfHJVAXUOu-iWtBwgD0frcSI_YXKqNqQ1mVZoDEn5h5D8Ln4cTC9hzP_15AhThdr3YJFfvG9JZu5POBB69QUTMf0FN9JJOsWxWQL_DvEtCWVhJ7H8EgNj6b3xzpzW-QkVal--iMws4nuKKmVZrnYtYrKyuZHA1CnmKmT9QPjJYDHyBqLHbIIuo"
                      />
                      {/* Image text overlay removed */}
                    </div>
                  </div>

                </div>
              </section>

              {/* SECTION 2: PAIN POINT */}
              <section className="py-24 bg-white" id="pain-points">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                  
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-mono font-bold tracking-widest text-red-600 uppercase bg-red-100 px-4 py-1.5 rounded-full shadow-sm">
                      Nỗi lo trang trại
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-[#181c1e] tracking-tight mt-4 leading-normal md:leading-normal">
                      Những Khó Khăn Của Phương Pháp Ủ Truyền Thống
                    </h2>
                    <p className="text-base md:text-lg text-on-surface-variant font-medium mt-3">
                      Khi trang trại lớn dần, các cách xử lý cũ như hồ Biogas hay sân ủ mở lộ rõ nhiều khuyết điểm nghiêm trọng.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {PAIN_POINTS.map((item) => (
                      <div
                        key={item.id}
                        className="p-8 bg-surface-container-low rounded-xl border border-outline-variant border-l-4 border-l-red-500 hover:shadow-xl transition-all duration-300"
                      >
                        <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-5 shadow-sm">
                          {item.icon === 'Masks' && <AlertTriangle className="w-6 h-6" />}
                          {item.icon === 'Skull' && <ShieldAlert className="w-6 h-6" />}
                          {item.icon === 'Crop' && <MapPin className="w-6 h-6" />}
                          {item.icon === 'Users' && <Users className="w-6 h-6" />}
                          {item.icon === 'AlertTriangle' && <AlertTriangle className="w-6 h-6" />}
                          {item.icon === 'Recycle' && <Recycle className="w-6 h-6" />}
                        </div>
                        <h3 className="font-extrabold text-lg text-on-surface mb-2 font-sans">{item.title}</h3>
                        <p className="text-sm text-on-surface-variant leading-relaxed font-sans">{item.desc}</p>
                      </div>
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 3: PRODUCT TECHNOLOGY */}
              <section className="py-24 bg-surface-container" id="product-features">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  
                  <div className="lg:col-span-6 space-y-8">
                    <span className="text-xs font-mono font-bold text-primary uppercase bg-primary/10 px-4 py-1.5 rounded shadow-sm">
                      Công nghệ sinh học bồn đứng
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-primary leading-tight tracking-tight">
                      Lên Men Vi Sinh Kín Tự Sinh Nhiệt
                    </h2>
                    
                    <p className="text-base md:text-lg text-on-surface-variant font-medium leading-relaxed">
                      Tháp Cửu Mục sử dụng dòng khí đối lưu cưỡng bức liên tục sấy khô chất hữu cơ. Quần thể lợi khuẩn nảy nở siêu tốc, tự sinh nhiệt diệt sạch mầm bệnh mà không cần cấp điện trở tản nhiệt.
                    </p>

                    <div className="space-y-6 pt-2">
                      <div className="flex items-start gap-4">
                        <div className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center mt-0.5 shrink-0">
                          <Check className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-base text-on-surface">Bất chấp nắng mưa, giông bão</h4>
                          <p className="text-sm text-on-surface-variant">Thân bồn bọc lớp bảo ôn Polyurethane siêu giữ nhiệt, vận hành ổn định quanh năm.</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center mt-0.5 shrink-0">
                          <Check className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-base text-on-surface">Nhiệt độ trên 65°C liên tục 72h</h4>
                          <p className="text-sm text-on-surface-variant">Tiêu diệt hoàn toàn vi khuẩn có hại, nấm mốc, cỏ dại và bảo vệ trang trại trước dịch tả châu Phi.</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center mt-0.5 shrink-0">
                          <Check className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-base text-on-surface">Không mùi hôi ra môi trường</h4>
                          <p className="text-sm text-on-surface-variant">Khí phát sinh được gom hút trực tiếp sang tháp xúc tác khử mùi dứt điểm trước khi xả thải sạch.</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex gap-4">
                      <button
                        onClick={() => setActiveTab('simulator')}
                        className="bg-primary hover:bg-primary-container text-white px-8 py-4 rounded-xl text-sm font-mono font-bold flex items-center gap-1.5 transition-all hover:scale-[1.02]"
                      >
                        <Gauge className="w-4.5 h-4.5" />
                        Xem bồn cắt dọc
                      </button>
                      <button
                        onClick={() => { setActiveTab('landing'); scrollToId('video-demo'); }}
                        className="bg-white hover:bg-surface-container text-primary border border-primary px-8 py-4 rounded-xl text-sm font-mono font-bold flex items-center gap-1.5 transition-all hover:scale-[1.02]"
                      >
                        <Play className="w-4.5 h-4.5 text-cta-orange animate-pulse" />
                        Xem video nguyên lý hoạt động
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6 bg-white p-8 md:p-10 rounded-2xl border border-outline-variant space-y-8 shadow-sm">
                    <h3 className="font-extrabold text-lg text-primary font-mono uppercase tracking-wider border-b border-outline-variant pb-4 flex items-center gap-2">
                      <Layers className="w-5 h-5 text-cta-orange" />
                      Thông số vận hành tháp
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div className="p-5 bg-surface-container rounded-lg">
                        <span className="text-xs text-on-surface-variant font-mono font-bold block">ĐỘ ẨM KHUYÊN DÙNG</span>
                        <span className="block text-2xl font-mono font-black text-primary mt-2">45% ~ 65%</span>
                        <span className="text-xs text-on-surface-variant block mt-1">Đạt hiệu năng vi sinh cao nhất</span>
                      </div>
                      <div className="p-5 bg-surface-container rounded-lg">
                        <span className="text-xs text-on-surface-variant font-mono font-bold block">NHIỆT ĐỘ CỰC ĐẠI</span>
                        <span className="block text-2xl font-mono font-black text-red-600 mt-2">70°C - 75°C</span>
                        <span className="text-xs text-on-surface-variant block mt-1">Sinh nhiệt tự hoại cực nhanh</span>
                      </div>
                      <div className="p-5 bg-surface-container rounded-lg">
                        <span className="text-xs text-on-surface-variant font-mono font-bold block">CHU KỲ THU HOẠCH</span>
                        <span className="block text-2xl font-mono font-black text-primary mt-2">Liên tục 24 Giờ</span>
                        <span className="text-xs text-on-surface-variant block mt-1">Nạp liệu và thu hoạch mỗi ngày</span>
                      </div>
                      <div className="p-5 bg-surface-container rounded-lg">
                        <span className="text-xs text-on-surface-variant font-mono font-bold block">KIỂM SOÁT OXY</span>
                        <span className="block text-2xl font-mono font-black text-primary mt-2">Tự động PLC</span>
                        <span className="text-xs text-on-surface-variant block mt-1">Điều biến quạt cấp chuẩn xác</span>
                      </div>
                    </div>

                    <div className="p-4 bg-[#b1f0ce]/20 border border-[#b1f0ce]/40 rounded-xl text-xs text-primary flex items-start gap-3.5 leading-relaxed">
                      <Info className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>
                        <strong>Mẹo vận hành:</strong> Tháp chạy liên hoàn gối đầu hàng ngày nên phân được xả tháo ra đáy chính là phân hữu cơ đã hoai ngấu 100%, tơi xốp không còn dính ướt.
                      </span>
                    </div>
                  </div>

                </div>
              </section>



              {/* SECTION 5: APP APPLICATIONS */}
              <section className="py-24 bg-surface-container-low" id="applications-section">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                  
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-sm font-mono font-bold tracking-widest text-primary uppercase bg-primary/10 px-4 py-1.5 rounded-full shadow-sm">
                      Ứng dụng đa dạng
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-[#181c1e] tracking-tight mt-4">
                      Xử Lý Đa Dạng Mọi Chất Thải Hữu Cơ
                    </h2>
                    <p className="text-base md:text-lg text-on-surface-variant font-medium mt-3">
                      Hệ thống tự động thích ứng hoàn hảo cho từng loại phân đặc trưng của trang trại.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                    {WASTE_TYPES.map((w) => (
                      <div
                        key={w.id}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, wasteType: w.name }));
                          scrollToId('contact-form');
                        }}
                        className="bg-white p-6 rounded-2xl border border-outline-variant hover:border-primary hover:shadow-lg transition-all text-center cursor-pointer flex flex-col justify-between group h-52 hover:scale-[1.03]"
                      >
                        <div className="w-14 h-14 rounded-full bg-primary/5 text-primary flex items-center justify-center mx-auto mb-4 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                          <CheckCircle className="w-6 h-6 font-bold" />
                        </div>
                        <h4 className="font-extrabold text-base text-on-surface font-sans mb-1">{w.name}</h4>
                        <p className="text-xs text-on-surface-variant leading-tight block">
                          Tỷ lệ ra phân ~{Math.round(w.conversionRate * 100)}%
                        </p>
                        <span className="text-xs text-primary group-hover:underline font-mono font-bold mt-3 block">
                          Nhận báo giá &gt;
                        </span>
                      </div>
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 6: BENTO GRID - KEY BENEFITS */}
              <section className="py-24 bg-white" id="key-benefits">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                  
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-sm font-mono font-bold tracking-widest text-primary uppercase bg-primary/10 px-4 py-1.5 rounded-full shadow-sm">
                      Thương hiệu khẳng định
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-[#181c1e] tracking-tight mt-4">
                      Lợi Thế Vượt Trội So Với Bể Ủ Truyền Thống
                    </h2>
                  </div>

                  {/* Bento Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    
                    {/* Big Accent Card */}
                    <div className="md:col-span-1 bg-primary text-white p-10 rounded-3xl flex flex-col justify-between relative overflow-hidden shadow-md">
                      <div className="absolute -bottom-10 -right-10 opacity-10">
                        <Factory className="w-56 h-56" />
                      </div>
                      <div className="z-10 space-y-4">
                        <span className="text-xs font-mono uppercase bg-white/10 px-3 py-1.5 rounded-full">Chất lượng cao</span>
                        <h3 className="text-3xl font-extrabold leading-snug mt-4">Giải Pháp Kiến Tạo Trang Trại Không Mùi</h3>
                        <p className="text-sm opacity-90 leading-relaxed mt-2 font-sans">
                          Cửu Mục cam kết bàn giao hệ thống đạt chuẩn môi trường khắt khe bậc nhất Việt Nam.
                        </p>
                      </div>
                      <div className="mt-12 z-10 pt-4 border-t border-white/10">
                        <p className="text-xs font-mono opacity-80">Hotline tư vấn thiết kế miễn phí:</p>
                        <p className="text-2xl font-black font-mono text-cta-orange mt-1">0365.987.145</p>
                      </div>
                    </div>

                    {/* Small Benefits Cards */}
                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {KEY_BENEFITS.map((b, idx) => (
                        <div key={idx} className="p-6 rounded-2xl border border-outline-variant bg-surface-container-low hover:bg-white hover:shadow-lg transition-all duration-300 flex gap-4 items-start">
                          <div className="w-12 h-12 rounded-xl bg-primary/5 text-primary flex items-center justify-center shrink-0 shadow-sm">
                            <CheckCircle className="w-6 h-6 text-cta-orange" />
                          </div>
                          <div>
                            <h4 className="font-extrabold text-base text-on-surface mb-2 font-sans">{b.title}</h4>
                            <p className="text-sm text-on-surface-variant leading-relaxed font-sans">{b.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>

                </div>
              </section>

              {/* SECTION 7: YOUTUBE VIDEO DEMO */}
              <section className="py-24 bg-surface-container" id="video-demo">
                <div className="max-w-5xl mx-auto px-4 md:px-8">
                  <div className="text-center max-w-3xl mx-auto mb-12">
                    <span className="text-sm font-mono font-bold tracking-widest text-[#2c694e] uppercase bg-[#b1f0ce] px-4 py-1.5 rounded-full shadow-sm">
                      Video Giới Thiệu Thực Tế
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-primary mt-4 tracking-tight leading-tight">
                      Mục Sở Thị Tháp Cửu Mục Vận Hành
                    </h2>
                    <p className="text-base md:text-lg text-on-surface-variant font-medium mt-3">
                      Xem cận cảnh quy trình nạp thải khép kín và chất lượng phân bón hữu cơ thành phẩm khô tơi tinh ngấu tuyệt đối.
                    </p>
                  </div>

                  <div className="aspect-video w-full rounded-2xl shadow-2xl overflow-hidden border border-outline-variant bg-black">
                    <iframe
                      className="w-full h-full"
                      src="https://www.youtube.com/embed/Ky2qF98U7P8"
                      title="Video giới thiệu hoạt động Tháp sấy lên men phân hữu cơ bồn kín"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>
              </section>




              {/* SECTION 9: TECHNICAL SPECIFICATIONS MODEL COMPACT TABLE - REMOVED */}
              <section className="hidden" id="industrial-models">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                  
                  <div className="text-center max-w-3xl mx-auto mb-12">
                    <span className="text-xs font-mono font-bold text-primary uppercase bg-primary/10 px-3 py-1 rounded">
                      Danh mục Model 2026
                    </span>
                    <h2 className="text-3xl font-black text-on-surface mt-2">
                      Thông Số Kỹ Thuật Các Model Tháp Cửu Mục
                    </h2>
                    <p className="text-sm text-on-surface-variant mt-2">
                      Bấm chọn model phù hợp nhất với quỹ lượng xả thải hàng ngày của trang trại để xem cận cảnh:
                    </p>
                  </div>

                  {/* Active highlight controls */}
                  <div className="flex flex-wrap justify-center gap-2 mb-8">
                    {MODELS_DATA.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => setHighlightedModel(model.id)}
                        className={`px-4 py-2 text-xs font-bold font-mono rounded-lg transition-all border ${
                          highlightedModel === model.id
                            ? 'bg-primary text-white border-primary shadow-md scale-105'
                            : 'bg-white hover:bg-surface-container text-on-surface-variant border-outline-variant'
                        }`}
                      >
                        Model {model.name} ({model.volume} m³)
                      </button>
                    ))}
                  </div>

                  {/* Comparison Technical Board */}
                  <div className="overflow-x-auto rounded-xl border border-outline-variant shadow-lg bg-white">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="bg-[#0f5238] text-white font-mono uppercase text-xs">
                        <tr>
                          <th className="p-4 border-r border-white/10">Thông số kỹ thuật / Model</th>
                          {MODELS_DATA.map((m) => (
                            <th
                              key={m.id}
                              onClick={() => setHighlightedModel(m.id)}
                              className={`p-4 text-center cursor-pointer border-r border-white/10 transition-colors ${
                                highlightedModel === m.id ? 'bg-[#2d6a4f]' : ''
                              }`}
                            >
                              {m.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant text-[13px]">
                        <tr className={highlightedModel ? 'bg-amber-50/20' : ''}>
                          <td className="p-4 font-bold text-on-surface">Dung tích tháp bồn thực tế (m³)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono font-bold ${
                                highlightedModel === m.id ? 'bg-primary/5 text-primary text-base font-extrabold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.volume}
                            </td>
                          ))}
                        </tr>

                        <tr>
                          <td className="p-4 font-bold text-on-surface text-xs">Công suất xử lý ước tính (m³/ngày)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-primary/5 text-primary font-bold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.capacityMin} ~ {m.capacityMax}
                            </td>
                          ))}
                        </tr>

                        <tr>
                          <td className="p-4 font-bold text-on-surface text-xs">Lượng khô cất đáy sản xuất (m³/ngày)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-primary/5 text-primary font-bold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.outputMin} ~ {m.outputMax}
                            </td>
                          ))}
                        </tr>

                        <tr>
                          <td className="p-4 font-bold text-on-surface text-xs">Công suất lắp đặt thiết kế (kW)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-primary/5 text-[#ba1a1a] font-bold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.powerInstalled}
                            </td>
                          ))}
                        </tr>

                        <tr>
                          <td className="p-4 font-bold text-on-surface text-xs">Công suất vận hành thực tiêu (kW)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-primary/5 text-primary font-bold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.powerOperating}
                            </td>
                          ))}
                        </tr>

                        <tr>
                          <td className="p-4 font-bold text-on-surface text-xs">Đường kính phủ ngoài tháp (m)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-primary/5 text-[#111c2c] font-bold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.diameter}
                            </td>
                          ))}
                        </tr>

                        <tr>
                          <td className="p-4 font-bold text-on-surface text-xs">Tổng chiều cao bồn vững trụ (m)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-primary/5 text-[#111c2c] font-bold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.height}
                            </td>
                          ))}
                        </tr>

                        <tr>
                          <td className="p-4 font-bold text-on-surface text-xs">Diện tích phần móng trụ cần thiết (m²)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-primary/5 text-[#ba1a1a] font-bold' : 'text-on-surface-variant'
                              }`}
                            >
                              {m.footprint}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Footnote matching highlighted model */}
                  {highlightedModel && (
                    <div className="mt-6 p-4 bg-primary/5 rounded-xl border border-primary/20 text-xs">
                      <h4 className="font-bold text-primary mb-1">
                        👉 Đánh giá hiệu năng đặc trưng cấu hình Model{' '}
                        {MODELS_DATA.find((m) => m.id === highlightedModel)?.name}:
                      </h4>
                      <p className="text-on-surface-variant leading-relaxed">
                        Thích hợp tuyệt đối cho chủ trang trại sở hữu quỹ lượng phân thô thải ra trung bình một ngày khoảng{' '}
                        <strong className="text-primary font-mono">
                          {MODELS_DATA.find((m) => m.id === highlightedModel)?.capacityMin} -{' '}
                          {MODELS_DATA.find((m) => m.id === highlightedModel)?.capacityMax} m³/ngày
                        </strong>
                        . Diện tích thi công xây dựng hố móng chỉ tốn vỏn vẹn{' '}
                        <strong className="font-mono">
                          {MODELS_DATA.find((m) => m.id === highlightedModel)?.footprint} m²
                        </strong>
                        . Động lực xả phân đáy tạo ra gần{' '}
                        <strong>
                          {MODELS_DATA.find((m) => m.id === highlightedModel)?.outputMin} -{' '}
                          {MODELS_DATA.find((m) => m.id === highlightedModel)?.outputMax} tấn hữu cơ tơi ngấu khô/ngày
                        </strong>{' '}
                        giúp hoàn trả tối thiểu 2.5 triệu đồng tiền thô hàng ngày.
                      </p>
                    </div>
                  )}

                </div>
              </section>

              {/* SECTION 10: BEFORE - AFTER ACCURATE COMPARISON CHASSIS */}
              <section className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                  <h2 className="text-center font-sans text-3xl md:text-5xl font-extrabold text-on-surface tracking-tight mb-16">
                    So Sánh Trực Quan Với Cách Làm Cũ
                  </h2>

                  <div className="grid md:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-2xl border border-outline-variant">
                    
                    {/* Old approach */}
                    <div className="bg-surface-dim p-8 md:p-14 space-y-8">
                      <h3 className="text-xl font-extrabold text-red-700 flex items-center gap-2">
                        <AlertTriangle className="w-6 h-6 animate-pulse" />
                        Trang trại ủ bãi đất mở truyền thống
                      </h3>
                      
                      <ul className="space-y-5">
                        <li className="flex gap-4 text-sm leading-relaxed text-on-surface-variant">
                          <span className="w-6 h-6 rounded-full bg-red-100 text-red-700 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">X</span>
                          <span><strong>Mùi hôi nồng nặc:</strong> Gây ô nhiễm không khí xung quanh, dễ bị dân cư phản đối và cơ quan chức năng phạt.</span>
                        </li>
                        <li className="flex gap-4 text-sm leading-relaxed text-on-surface-variant">
                          <span className="w-6 h-6 rounded-full bg-red-100 text-red-700 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">X</span>
                          <span><strong>Mất nhiều đất bãi:</strong> Chiếm dụng diện tích lớn của mặt bằng, khiến nông trại chật hẹp, mất mỹ quan.</span>
                        </li>
                        <li className="flex gap-4 text-sm leading-relaxed text-on-surface-variant">
                          <span className="w-6 h-6 rounded-full bg-red-100 text-red-700 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">X</span>
                          <span><strong>Thất thoát nước rỉ:</strong> Phân ướt dầm mưa gây úng bốc mùi thối, trôi chảy ô nhiễm nguồn nước ngầm.</span>
                        </li>
                        <li className="flex gap-4 text-sm leading-relaxed text-on-surface-variant">
                          <span className="w-6 h-6 rounded-full bg-red-100 text-red-700 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">X</span>
                          <span><strong>Ủ lâu, mầm bệnh tồn tại:</strong> Quá trình hoai tự nhiên cực kỳ chậm (3 - 6 tháng), ruồi muỗi mang dịch bệnh truyền nhiễm.</span>
                        </li>
                      </ul>
                    </div>

                    {/* Jiumu solution */}
                    <div className="bg-primary text-white p-8 md:p-14 space-y-8">
                      <h3 className="text-xl font-extrabold text-cta-orange flex items-center gap-2">
                        <CheckCircle className="w-6 h-6 text-white" />
                        Sinh thái tháp ủ Cửu Mục khép kín
                      </h3>

                      <ul className="space-y-5">
                        <li className="flex gap-4 text-sm leading-relaxed opacity-95">
                          <span className="w-6 h-6 rounded-full bg-white/20 text-[#a8e7c5] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">✓</span>
                          <span><strong>Sạch 99% mùi hôi:</strong> Hệ thống bồn áp suất kín hút gom toàn bộ khí phát sinh dẫn sang tháp xử lý triệt để.</span>
                        </li>
                        <li className="flex gap-4 text-sm leading-relaxed opacity-95">
                          <span className="w-6 h-6 rounded-full bg-white/20 text-[#a8e7c5] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">✓</span>
                          <span><strong>Siêu tiết kiệm đất (48-72m²):</strong> Trụ đứng nhỏ gọn, giải phóng 90% diện tích trang trại cho các công năng khác.</span>
                        </li>
                        <li className="flex gap-4 text-sm leading-relaxed opacity-95">
                          <span className="w-6 h-6 rounded-full bg-white/20 text-[#a8e7c5] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">✓</span>
                          <span><strong>Bất chấp mọi thời tiết:</strong> Ủ bọc bảo ôn giữ nhiệt ổn định tuyệt hảo ngay cả khi ngập giông hay mưa lạnh.</span>
                        </li>
                        <li className="flex gap-4 text-sm leading-relaxed opacity-95">
                          <span className="w-6 h-6 rounded-full bg-white/20 text-[#a8e7c5] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">✓</span>
                          <span><strong>Lợi khuẩn diệt trùng 24h:</strong> Nhiệt độ tự sinh 70°C diệt tuyệt đối 100% dịch tả heo châu Phi và nấm cỏ dại.</span>
                        </li>
                      </ul>
                    </div>

                  </div>
                </div>
              </section>

              {/* SECTION 11: 6-STEP COOPERATION TIMELINE */}
              <section className="py-24 bg-surface-container" id="cooperation-process">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                  
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-sm font-mono font-bold tracking-widest text-primary uppercase bg-primary/10 px-4 py-1.5 rounded-full shadow-sm">
                      Chuyển giao chuyên nghiệp
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-on-surface tracking-tight mt-4">
                      Quy Trình Hợp Tác Gọn Nhẹ 6 Bước
                    </h2>
                  </div>

                  <div className="space-y-5 max-w-3xl mx-auto">
                    {[
                      { step: '01', title: 'Khảo sát & Tư vấn giải pháp', desc: 'Lắng nghe nhu cầu trang trại, phân tích lượng phân thô phát sinh hàng ngày để chọn đúng cấu hình tháp.' },
                      { step: '02', title: 'Kiểm nghiệm mẫu phân thô', desc: 'Đo lường độ ẩm và sinh khối thực tế, thiết kế kế hoạch mồi vi sinh tối ưu nhất.' },
                      { step: '03', title: 'Thiết kế chi tiết & Tính ROI', desc: 'Cung cấp bản vẽ móng tháp 3D và lập bảng tính toán tỷ suất hoàn vốn tài chính ROI rõ ràng.' },
                      { step: '04', title: 'Vận chuyển & Lắp đặt tốc hành', desc: 'Đội ngũ kỹ sư tiến hành vận chuyển cấu kiện, lắp dựng hoàn chỉnh tháp 2 lớp bảo ôn trong 15-20 ngày.' },
                      { step: '05', title: 'Cấy men vi sinh & Chạy thử', desc: 'Cấp giống vi sinh hiếu khí chịu nhiệt cường độ cao, chạy liên động sấy nạp đạt chuẩn an toàn sinh học.' },
                      { step: '06', title: 'Bàn giao chuyển giao & Bảo hành', desc: 'Chỉ dẫn công nhân vận hành tự động bằng PLC và đồng hành bảo trì định kỳ trọn đời tháp.' }
                    ].map((step, idx) => (
                      <div
                        key={idx}
                        className="p-6 rounded-2xl border border-outline-variant bg-white flex items-start sm:items-center gap-6 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 text-xl font-mono font-black shrink-0 shadow-sm">
                          {step.step}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-extrabold text-base text-primary font-sans">{step.title}</h4>
                          <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed font-sans">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 12: FAQS */}
              <section className="py-24 bg-white" id="faqs-sections">
                <div className="max-w-5xl mx-auto px-4 md:px-8">
                  
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-sm font-mono font-bold tracking-widest text-[#2c694e] uppercase bg-[#b1f0ce] px-4 py-1.5 rounded-full shadow-sm">
                      Hỏi và trả lời
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-on-surface mt-4 font-sans tracking-tight leading-tight">
                      Giải Đáp Thắc Mắc Về Tháp Cửu Mục
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {FAQ_DATA.map((faq, idx) => (
                      <div key={idx} className="border border-outline-variant rounded-2xl overflow-hidden bg-surface-container-low shadow-sm">
                        <button
                          onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                          className="w-full p-6 text-left font-extrabold text-base text-primary flex justify-between items-center bg-white hover:bg-surface-container-low transition-colors outline-none cursor-pointer"
                        >
                          <span className="font-sans leading-relaxed">{faq.q}</span>
                          <ChevronDown className={`w-5 h-5 text-cta-orange transition-transform duration-300 shrink-0 ${expandedFaq === idx ? 'transform rotate-180' : ''}`} />
                        </button>
                        
                        <AnimatePresence initial={false}>
                          {expandedFaq === idx && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                            >
                              <div className="p-6 bg-surface-container-low border-t border-outline-variant text-sm text-on-surface-variant leading-relaxed font-sans">
                                {faq.a}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 13: LEAD FORM & CTA */}
              <section className="py-24 bg-gradient-to-b from-surface-container-low to-surface-container-highest" id="contact-form">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
                  
                  {/* Left Column: Stitch Premium Information & Benefits */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-8 bg-[#0f5238] text-white p-8 md:p-12 rounded-3xl shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-container/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-cta-orange/10 rounded-full blur-2xl pointer-events-none"></div>
                    
                    <div className="space-y-6 z-10">
                      <span className="inline-block text-xs font-mono font-bold text-[#b1f0ce] uppercase bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/5">
                        Dịch vụ kỹ thuật chuyên sâu
                      </span>
                      <h2 className="text-3xl md:text-5xl font-extrabold font-sans leading-tight tracking-tight">
                        Kiến Tạo Trang Trại <span className="text-[#b1f0ce]">Xanh - Bền Vững</span>
                      </h2>
                      
                      <p className="text-sm md:text-base text-emerald-100/95 leading-relaxed font-sans">
                        Gửi yêu cầu ngay hôm nay! Đội ngũ kỹ sư trưởng Cửu Mục sẽ lập toán đồ tài chính hoàn vốn ROI, cung cấp bản vẽ móng AutoCAD 3D tiêu chuẩn và cấy men mồi sinh học miễn phí lúc khởi đầu.
                      </p>

                      <div className="space-y-5 pt-6 border-t border-white/10">
                        <div className="flex items-center gap-4 group">
                          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#b1f0ce] shrink-0 border border-white/5 group-hover:scale-105 transition-transform">
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="block text-xs text-emerald-200/80 font-mono uppercase font-bold">Văn phòng &amp; Trạm lắp ráp</span>
                            <span className="text-sm font-semibold text-white">Toàn quốc Việt Nam</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 group">
                          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#b1f0ce] shrink-0 border border-white/5 group-hover:scale-105 transition-transform">
                            <Phone className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="block text-xs text-emerald-200/80 font-mono uppercase font-bold">Hotline hỗ trợ 24/7</span>
                            <span className="text-sm font-semibold text-white">0365.987.145</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 group">
                          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#b1f0ce] shrink-0 border border-white/5 group-hover:scale-105 transition-transform">
                            <Mail className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="block text-xs text-emerald-200/80 font-mono uppercase font-bold">Zalo tư vấn trực diện</span>
                            <span className="text-sm font-semibold text-white">Zalo: 0365.987.145</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Gifts inclusion */}
                    <div className="p-5 bg-white/5 rounded-2xl border border-white/15 backdrop-blur-sm space-y-3 z-10">
                      <h4 className="text-sm font-extrabold text-[#b1f0ce] flex items-center gap-1.5 uppercase font-mono">
                        <CheckCircle className="w-4 h-4" /> Quà tặng đính kèm miễn phí:
                      </h4>
                      <ul className="text-xs text-emerald-100/90 space-y-1.5 italic list-disc list-inside">
                        <li>Bản toán đồ tính toán kinh tế hoàn vốn.</li>
                        <li>File thiết kế móng tháp AutoCAD 3D hoàn mỹ.</li>
                        <li>Trọn bộ dòng men vi sinh hảo khí khởi đầu.</li>
                      </ul>
                    </div>
                  </div>

                  {/* Right Column: Stitch Premium Input Form */}
                  <div className="lg:col-span-7 bg-white p-8 md:p-10 rounded-3xl border border-outline-variant shadow-2xl relative overflow-hidden flex flex-col justify-center">
                    
                    {/* Success Screen Overlay inside form card */}
                    {isSubmitSuccess ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-10 flex flex-col items-center justify-center space-y-5"
                      >
                        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner animate-bounce">
                          <CheckCircle className="w-10 h-10" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-2xl font-black text-[#0f5238] font-sans">Đăng Ký Thành Công!</h3>
                          <p className="text-xs text-on-surface-variant max-w-md mx-auto leading-relaxed">
                            Yêu cầu tư vấn kỹ thuật tháp Cửu Mục của quý trang trại đã được gửi và lưu trữ thành công trên hệ thống.
                          </p>
                        </div>
                        
                        {/* Receipt ticket style for Stitch */}
                        <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant text-left w-full max-w-md text-xs space-y-2 font-mono shadow-sm divide-y divide-outline-variant/50">
                          <div className="text-[11px] text-primary font-bold text-center uppercase tracking-widest pb-3 flex items-center justify-center gap-1.5">
                            <span>PHIẾU TƯ VẤN CỬU MỤC B2B</span>
                          </div>
                          <div className="pt-3 space-y-1.5">
                            <div className="flex justify-between">
                              <span className="text-on-surface-variant">Mã số hồ sơ:</span>
                              <span className="text-primary font-bold">#CM-{Date.now().toString().slice(-6)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-on-surface-variant">Chủ trang trại:</span>
                              <span className="font-bold text-on-surface">{lastSubmittedLead?.fullName || 'Quý khách'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-on-surface-variant">Số điện thoại:</span>
                              <span className="font-bold text-on-surface">{lastSubmittedLead?.phone}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-on-surface-variant">Sinh khối ủ:</span>
                              <span className="font-bold text-primary">{lastSubmittedLead?.wasteType}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-on-surface-variant">Lượng xả:</span>
                              <span className="font-bold text-cta-orange font-mono">{lastSubmittedLead?.volume} m³/ngày</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-on-surface-variant">Trạng thái:</span>
                              <span className="text-emerald-600 font-bold flex items-center gap-1">✅ Đã ghi nhận</span>
                            </div>
                          </div>
                        </div>

                        {/* Zalo Direct dispatch */}
                        <div className="w-full max-w-md bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-center space-y-3 shadow-inner">
                          <p className="text-xs text-emerald-800 font-bold leading-normal">
                            {copiedZalo 
                              ? "✨ Đã tự động sao chép thông tin! Hãy dán (Ctrl+V) vào ô chat sau khi Zalo mở ra."
                              : "Gửi trực tiếp Hồ sơ trang trại này sang Zalo tư vấn để nhận phản hồi sau 5 phút:"}
                          </p>
                          <button
                            type="button"
                            onClick={handleOpenZaloDirectly}
                            className="w-full bg-[#03a550] hover:bg-[#028a42] text-white py-3.5 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2.5 transition-all shadow-md hover:shadow-lg active:scale-98 animate-pulse"
                          >
                            <MessageCircle className="w-5 h-5 fill-current shrink-0" />
                            Gửi Trực Tiếp Qua Zalo Ngay
                          </button>
                          <div className="text-[10px] text-emerald-600/85 font-mono flex items-center justify-center gap-1">
                            <span>SĐT nhận/Zalo hỗ trợ:</span>
                            <span className="font-bold text-emerald-700">0365.987.145</span>
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2 w-full max-w-md justify-center">
                          <button
                            onClick={() => setIsSubmitSuccess(false)}
                            className="text-xs bg-surface-container font-semibold px-4 py-2.5 rounded-xl text-on-surface hover:bg-surface-container-high transition-transform active:scale-95 border border-outline-variant flex-1"
                          >
                            Gửi lại form khác
                          </button>
                          <button
                            onClick={() => setActiveTab('leads')}
                            className="text-xs bg-primary text-white font-bold px-4 py-2.5 rounded-xl hover:bg-primary-container transition-transform active:scale-95 shadow-md flex-1"
                          >
                            Xem Leads của tôi
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleFormSubmit} className="space-y-6">
                        
                        {/* Title of Form */}
                        <div className="pb-4 border-b border-outline-variant">
                          <div className="flex items-center gap-2.5">
                            <div className="w-3 h-7 bg-primary rounded-full"></div>
                            <h3 className="text-2xl font-extrabold text-primary font-sans">
                              Đăng Ký Tư Vấn &amp; Nhận Lập Định ROI
                            </h3>
                          </div>
                          <p className="text-sm text-on-surface-variant mt-1.5 font-medium">
                            Cung cấp thông tin cơ bản để đội ngũ chuyên gia Cửu Mục liên hệ chuẩn xác nhất.
                          </p>
                        </div>

                        {/* Customer Information split groups */}
                        <div className="space-y-5">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                                Họ tên của bạn *
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  name="fullName"
                                  required
                                  value={formData.fullName}
                                  onChange={handleInputChange}
                                  placeholder="Ví dụ: Nguyễn Văn A"
                                  className="w-full text-sm px-5 py-4 border border-outline-variant rounded-2xl focus:ring-1 focus:ring-primary focus:border-primary bg-slate-50/50 hover:bg-slate-50 text-on-surface transition-all outline-none"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                                Số điện thoại liên hệ *
                              </label>
                              <div className="relative">
                                <input
                                  type="tel"
                                  name="phone"
                                  required
                                  value={formData.phone}
                                  onChange={handleInputChange}
                                  placeholder="Ví dụ: 0365987145"
                                  className="w-full text-sm px-5 py-4 border border-outline-variant rounded-2xl focus:ring-1 focus:ring-primary focus:border-primary bg-slate-50/50 hover:bg-slate-50 text-on-surface font-mono transition-all outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                              Tên trang trại / Cơ sở chăn nuôi
                            </label>
                            <input
                              type="text"
                              name="farmName"
                              value={formData.farmName}
                              onChange={handleInputChange}
                              placeholder="Ví dụ: Hợp tác xã Bình Dương CP"
                              className="w-full text-sm px-5 py-4 border border-outline-variant rounded-2xl focus:ring-1 focus:ring-primary focus:border-primary bg-slate-50/50 hover:bg-slate-50 text-on-surface transition-all outline-none"
                            />
                          </div>

                          {/* Premium Segmented Pills Selection of Waste Type */}
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                              Loại chất thải chính cần xử lý
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {[
                                { label: 'Phân heo', icon: '🐖', desc: 'heo thịt, nái' },
                                { label: 'Phân bò', icon: '🐄', desc: 'bò sữa, thịt' },
                                { label: 'Phân gà', icon: '🐓', desc: 'gà đẻ, thịt' },
                                { label: 'Xác động vật', icon: '💀', desc: 'lò mổ' },
                                { label: 'Bùn thải', icon: '💩', desc: 'bùn biogas' },
                                { label: 'Khác', icon: '📦', desc: 'hữu cơ khác' }
                              ].map((option) => (
                                <button
                                  key={option.label}
                                  type="button"
                                  onClick={() => setFormData(prev => ({ ...prev, wasteType: option.label }))}
                                  className={`p-3.5 text-left rounded-2xl border text-sm font-bold flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                                    formData.wasteType === option.label
                                      ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary shadow-sm'
                                      : 'border-outline-variant bg-white hover:bg-slate-50 text-on-surface-variant'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-lg shrink-0">{option.icon}</span>
                                    <span className="truncate">{option.label}</span>
                                  </div>
                                  <span className="text-[10px] opacity-75 font-normal truncate block mt-1">{option.desc}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Volume Input group combined with Premium Range Slider */}
                          <div className="space-y-3.5 p-5 bg-slate-50 rounded-2xl border border-outline-variant/60">
                            <div className="flex justify-between items-center">
                              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                                Lượng chất thải phát sinh hàng ngày
                              </label>
                              <div className="flex items-center gap-1 bg-white border border-outline-variant/80 rounded-xl px-3 py-1.5 shadow-sm">
                                <input
                                  type="number"
                                  name="volume"
                                  value={formData.volume}
                                  onChange={handleInputChange}
                                  min={1}
                                  max={100}
                                  className="w-12 text-sm font-mono font-bold text-primary text-center bg-transparent border-none outline-none focus:ring-0 p-0"
                                />
                                <span className="text-xs text-on-surface-variant font-mono font-bold">m³/ngày</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-xs text-on-surface-variant font-mono font-bold">1 m³</span>
                              <input
                                type="range"
                                min={1}
                                max={100}
                                name="volume"
                                value={formData.volume}
                                onChange={handleInputChange}
                                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
                              />
                              <span className="text-xs text-on-surface-variant font-mono font-bold">100 m³</span>
                            </div>
                          </div>

                          {/* Notes Textarea */}
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                              Yêu cầu đặt ra hoặc các thắc mắc riêng biệt
                            </label>
                            <textarea
                              name="notes"
                              value={formData.notes}
                              onChange={handleInputChange}
                              rows={3}
                              placeholder="Ví dụ: Trang trại gần khu dân cư cần khử mùi tuyệt đối, giải phóng hố Biogas cũ..."
                              className="w-full text-sm p-4 border border-outline-variant rounded-2xl focus:ring-1 focus:ring-primary focus:border-primary bg-slate-50/50 hover:bg-slate-50 text-on-surface transition-all outline-none"
                            ></textarea>
                          </div>
                        </div>

                        {/* Submit button with micro-motion feedback */}
                        <div className="space-y-4 pt-2">
                          <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-cta-orange hover:bg-cta-orange/95 text-white font-black py-4.5 px-6 rounded-2xl text-sm sm:text-base shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] active:scale-98 flex items-center justify-center gap-2 cursor-pointer border border-transparent"
                          >
                            {submitting ? (
                              <span className="flex items-center gap-2 font-mono">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                ĐANG LƯU HỒ SƠ...
                              </span>
                            ) : (
                              <>
                                Gửi Đăng Ký Tư Vấn Khảo Sát Miễn Phí
                                <ArrowRight className="w-5 h-5 text-white shrink-0 animate-pulse" />
                              </>
                            )}
                          </button>

                          <p className="text-[11px] text-on-surface-variant/80 text-center leading-normal italic">
                            * Bằng việc gửi yêu cầu, thông tin sẽ được lưu trữ cục bộ để bảo đảm sự riêng tư tuyệt đối cho nông trại của bạn theo chuẩn ISO/B2B.
                          </p>
                        </div>
                      </form>
                    )}

                  </div>

                </div>
              </section>
            </motion.div>
          )}



          {/* TAB 3: FERMENTATION SIMULATOR DETAILED PAGE */}
          {activeTab === 'simulator' && (
            <motion.div
              key="simulator-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-7xl mx-auto px-4 md:px-8 py-10"
            >
              <div className="mb-6 flex gap-2">
                <button
                  onClick={() => setActiveTab('landing')}
                  className="px-4 py-2 bg-surface-container rounded-lg text-xs font-bold font-sans text-primary hover:bg-surface-variant transition-colors"
                >
                  &larr; Quay lại trang chủ
                </button>
              </div>
              <FermentationSimulator />
            </motion.div>
          )}

          {/* TAB 4: LEADS ADMIN SYSTEM */}
          {activeTab === 'leads' && (
            <motion.div
              key="leads-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-7xl mx-auto px-4 md:px-8 py-10"
            >
              <div className="mb-6 flex gap-2">
                <button
                  onClick={() => setActiveTab('landing')}
                  className="px-4 py-2 bg-surface-container rounded-lg text-xs font-bold font-sans text-primary hover:bg-surface-variant transition-colors"
                >
                  &larr; Quay lại trang chủ
                </button>
              </div>
              <ContactManager onRefreshTrigger={refreshLeads} />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Modern Compact Footers */}
      <footer className="bg-[#181c1e] text-white pt-16 pb-8 border-t border-outline">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="space-y-4">
            <div className="flex items-center gap-2 select-none">
              {/* Clean, sharp, highly accurate green brand mark */}
              <svg viewBox="0 0 100 100" className="w-8 h-8 -ml-1" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g fill="#95d4b3">
                  {/* Left shape of Jiumu logo */}
                  <path d="M 45,70 L 26,70 C 25,50 25,35 34,24 C 40,16 49,15 57,17 C 46,23 45,35 45,48 Z" />
                  {/* Right shape of Jiumu logo (180 deg rotated) */}
                  <path d="M 45,70 L 26,70 C 25,50 25,35 34,24 C 40,16 49,15 57,17 C 46,23 45,35 45,48 Z" transform="rotate(180, 50, 50)" />
                </g>
              </svg>
              
              {/* Sino-Vietnamese Brand Title */}
              <div className="flex flex-col justify-center">
                <span className="text-base font-black text-[#95d4b3] font-sans block leading-none tracking-tight">CỬU MỤC</span>
                <span className="text-[7px] text-white/50 font-mono uppercase tracking-[0.08em] mt-0.5 block font-bold">
                  Aerobic Fermentation
                </span>
              </div>
            </div>
            <p className="text-xs text-surface-variant leading-relaxed opacity-75">
              Thương hiệu Thăng Long - Cửu Mục tiên phong cung ứng dốc lòng các hệ thống tháp lên men sấy phân bốc khí hữu cơ đa dụng bọc bảo ôn hàng đầu Việt Nam.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-sm text-primary-fixed-dim uppercase tracking-wider mb-4">Các lối tắt tiện ích</h5>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => { setActiveTab('landing'); scrollToId('product-features'); }} className="opacity-75 hover:opacity-100 hover:text-[#95d4b3] text-left">
                  Mô hình Autothermal
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('landing'); scrollToId('video-demo'); }} className="opacity-75 hover:opacity-100 hover:text-[#95d4b3] text-left">
                  Video thực tế vận hành tháp
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('simulator')} className="opacity-75 hover:opacity-100 hover:text-[#95d4b3] text-left">
                  Giả trình đo lường 3D bồn kín
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('leads')} className="opacity-75 hover:opacity-100 hover:text-[#95d4b3] text-left">
                  Bảng quản trị yêu cầu tư vấn đã nạp
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h5 className="font-bold text-sm text-primary-fixed-dim uppercase tracking-wider">Hỗ Trợ Kỹ Thuật</h5>
            <p className="opacity-75">Đội ngũ kỹ sư thường trực tại trang trại sẵn sàng cứu hộ, giải bài toán sụt nhiệt bồn 24/7/365.</p>
            <div className="pt-2">
              <a
                href="https://zalo.me/0365987145"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cta-orange text-white font-bold rounded-lg hover:brightness-110 text-xs transition-transform hover:scale-103"
              >
                <Phone className="w-3.5 h-3.5 fill-current" />
                Hỗ Trợ Zalo Kỹ Thuật
              </a>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-6 border-t border-white/10 text-center text-[10px] text-surface-variant opacity-60">
          © 2024 - 2026 Tháp Lên Men Hiếu Khí Công Nghiệp Cửu Mục Việt Nam. All rights reserved.
        </div>
      </footer>

    </div>
  );
}
