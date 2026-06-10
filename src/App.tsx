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
  Play,
  X,
  MessageSquare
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
    province: '',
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
      province: formData.province || 'Chưa cung cấp',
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
      `- Tỉnh/thành phố: ${formData.province || 'Chưa cung cấp'}\n` +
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
        notes: `${formData.notes}${formData.province ? ` (Tỉnh/Thành phố: ${formData.province})` : ''}`,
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
        province: '',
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
      `- Tỉnh/thành phố: ${lastSubmittedLead.province || 'Chưa cung cấp'}\n` +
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
              <section className="bg-gradient-to-b from-[#b1f0ce]/10 via-white to-white py-16 lg:py-24 relative overflow-hidden" id="hero-section">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-emerald-500/5 to-transparent pointer-events-none"></div>
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  
                  {/* Left Column */}
                  <motion.div 
                    className="lg:col-span-7 space-y-6 text-left"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    <span className="inline-block text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100/50">
                      GIẢI PHÁP XỬ LÝ CHẤT THẢI HỮU CƠ B2B CHUYÊN NGHIỆP
                    </span>
                    
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-black font-sans text-slate-900 tracking-tight leading-tight">
                      Xử lý phân chăn nuôi, xác động vật và chất thải hữu cơ trong <span className="text-emerald-700 bg-emerald-50 px-2 rounded-xl border border-emerald-100/30">bồn kín</span>
                    </h1>
                    
                    <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl font-light">
                      Tháp lên men hiếu khí Cửu Mục giúp trang trại giảm phát tán mùi, tiết kiệm diện tích, xử lý tự động và tạo đầu ra phân hữu cơ tơi ngấu có giá trị thương mại lớn.
                    </p>

                    {/* Proof Point Badges */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                      {[
                        { text: "Xử lý 5–25 m³/ngày", desc: "Phù hợp mọi quy mô trang trại" },
                        { text: "Lên men hoai mục 7 ngày", desc: "Đầu ra khô tơi chất lượng" },
                        { text: "Bồn kín cách ly hoàn toàn", desc: "Giảm mùi hữu hiệu tột cùng" }
                      ].map((badge, i) => (
                        <motion.div 
                          key={i} 
                          className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col justify-between shadow-sm"
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 + i * 0.1, duration: 0.4 }}
                        >
                          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 leading-normal">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            {badge.text}
                          </span>
                          <span className="text-[10px] text-slate-500 mt-1 lines-1 leading-normal">{badge.desc}</span>
                        </motion.div>
                      ))}
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
                      <a
                        href="https://zalo.me/0365987145"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] text-center flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-5 h-5 fill-current" />
                        Liên hệ tư vấn Zalo ngay
                      </a>
                      <button
                        onClick={() => scrollToId('specifications-sheet')}
                        className="bg-white border-2 border-slate-200 hover:border-emerald-600 hover:text-emerald-700 text-slate-700 font-bold py-4 px-8 rounded-2xl transition-all hover:scale-[1.02] text-center"
                      >
                        Xem model tháp phù hợp
                      </button>
                    </div>
                  </motion.div>

                  {/* Right Column */}
                  <motion.div 
                    className="lg:col-span-5 relative flex justify-center py-6"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-full filter blur-3xl -z-10 animate-pulse"></div>
                    
                    {/* Centered Equipment Render */}
                    <div className="relative max-w-[320px] md:max-w-[400px]">
                      <img 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBxzAYANHUsRZdabaRw3e0g6TZHTjtxr6fzOk022VEkrwiRCSO2V8q85Uxfnr0y3wnXfs-qIyM_hL65YUUZ6gxqvfHJVAXUOu-iWtBwgD0frcSI_YXKqNqQ1mVZoDEn5h5D8Ln4cTC9hzP_15AhThdr3YJFfvG9JZu5POBB69QUTMf0FN9JJOsWxWQL_DvEtCWVhJ7H8EgNj6b3xzpzW-QkVal--iMws4nuKKmVZrnYtYrKyuZHA1CnmKmT9QPjJYDHyBqLHbIIuo"
                        alt="Tháp lên men hiếu khí Cửu Mục"
                        className="w-full h-auto object-contain drop-shadow-2xl rounded-3xl"
                      />

                      {/* Floating Badges */}
                      <motion.div 
                        className="absolute -top-4 -left-4 bg-white/95 backdrop-blur-sm border border-emerald-100 p-2.5 rounded-xl shadow-md font-bold text-[11px] text-slate-800 flex items-center gap-1.5"
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                      >
                        <span className="text-xs">💨</span>
                        Thoát lùi mùi phát tán
                      </motion.div>

                      <motion.div 
                        className="absolute top-1/4 -right-4 bg-white/95 backdrop-blur-sm border border-emerald-100 p-2.5 rounded-xl shadow-md font-bold text-[11px] text-slate-800 flex items-center gap-1.5"
                        animate={{ y: [0, 6, 0] }}
                        transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.5 }}
                      >
                        <span className="text-xs">📐</span>
                        Sử dụng 10-30m² đất
                      </motion.div>

                      <motion.div 
                        className="absolute bottom-1/4 -left-6 bg-white/95 backdrop-blur-sm border border-emerald-100 p-2.5 rounded-xl shadow-md font-bold text-[11px] text-slate-800 flex items-center gap-1.5"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 3.8, ease: "easeInOut", delay: 1 }}
                      >
                        <span className="text-xs">💰</span>
                        Tự hoai thành hữu cơ
                      </motion.div>

                      <motion.div 
                        className="absolute -bottom-2 -right-2 bg-white/95 backdrop-blur-sm border border-emerald-100 p-2.5 rounded-xl shadow-md font-bold text-[11px] text-slate-800 flex items-center gap-1.5"
                        animate={{ y: [0, 4, 0] }}
                        transition={{ repeat: Infinity, duration: 4.2, ease: "easeInOut", delay: 1.5 }}
                      >
                        <span className="text-xs">⚙️</span>
                        Vận hành tự động PLC
                      </motion.div>
                    </div>
                  </motion.div>

                </div>
              </section>

              {/* SECTION 2: PAIN POINT */}
              <section className="py-20 bg-slate-50 relative overflow-hidden" id="pain-points">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
                <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
                  
                  {/* Section Title */}
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold tracking-wider text-rose-700 bg-rose-50 px-3.5 py-1.5 rounded-full border border-rose-100 uppercase">
                      ÁP LỰC CHĂN NUÔI
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-950 tracking-tight mt-4 leading-tight">
                      Những Khó Khăn Của Phương Pháp Ủ Truyền Thống
                    </h2>
                    <p className="text-base md:text-lg text-slate-600 font-light mt-3">
                      Khi trang trại lớn dần, các cách xử lý cũ như hồ Biogas, sân bạt ủ mở lộ rõ khuyết điểm nghiêm trọng.
                    </p>
                  </div>

                  {/* 6 Grid Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      { 
                        title: "Phát tán mùi hôi", 
                        desc: "Khí thải NH₃, H₂S từ bãi ủ hở gây ô nhiễm cộng đồng xung quanh.",
                        icon: "💨",
                        badge: "Ô nhiễm không khí"
                      },
                      { 
                        title: "Lây nhiễm dịch bệnh", 
                        desc: "Xác heo chết, phân ướt chưa xử lý thu hút trung gian truyền bệnh nguy hiểm.",
                        icon: "🦠",
                        badge: "Rủi ro sinh học"
                      },
                      { 
                        title: "Quá tải diện tích ủ", 
                        desc: "Bể lắng và bãi ủ mở chiếm hàng nghìn m² không gian quý giá.",
                        icon: "📐",
                        badge: "Lãng phí mặt bằng"
                      },
                      { 
                        title: "Chi phí nhân công cao", 
                        desc: "Tốn nhân lực dọn xúc, đảo lật luống thủ công vất vả định kỳ.",
                        icon: "👷",
                        badge: "Tốn kém vận hành"
                      },
                      { 
                        title: "Tồn đọng rác thải", 
                        desc: "Tốc dộ thải phân vượt quá khả năng xử lý tự nhiên kéo theo ùn ứ.",
                        icon: "⚠️",
                        badge: "Áp lực quá tải"
                      },
                      { 
                        title: "Lãng phí chất hữu cơ", 
                        desc: "Mất đi hàng nghìn tấn phân bón có thể bán thương phẩm thu hồi vốn.",
                        icon: "🌾",
                        badge: "Mất dòng tiền phụ"
                      }
                    ].map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        className="group relative p-6 bg-white rounded-3xl border border-slate-200 hover:border-red-500/40 transition-all duration-300 hover:shadow-[0_20px_30px_-10px_rgba(239,68,68,0.12)] cursor-pointer overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          {/* Floating Top Accent Bar */}
                          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-400 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          
                          {/* Inner soft red indicator bubble */}
                          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100/50 flex items-center justify-center text-rose-600 mb-5 relative overflow-hidden">
                            <span className="text-xl relative z-10">{item.icon}</span>
                            <div className="absolute inset-0 bg-rose-200/20 scale-0 group-hover:scale-110 transition-transform duration-300 rounded-2xl"></div>
                          </div>
                          
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            {item.badge}
                          </span>
                          
                          <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-rose-700 transition-colors mb-2 font-sans">
                            {item.title}
                          </h3>
                          
                          <p className="text-sm text-slate-500 leading-relaxed font-light mb-4">
                            {item.desc}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-1.5 text-xs text-rose-600/70 font-semibold group-hover:text-rose-600 transition-colors">
                          <span>Chi tiết rủi ro</span>
                          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 3: PRODUCT TECHNOLOGY */}
              <section className="py-20 bg-white relative overflow-hidden" id="product-features">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
                  
                  {/* Left Column: Visual 3D Technical Blueprint of the Fermentation Tower */}
                  <motion.div 
                    className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-slate-200 shadow-sm relative min-h-[500px]"
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                  >
                    <span className="text-[10px] font-bold tracking-widest text-[#1e3a1e] bg-emerald-100/60 px-3 py-1 rounded-full border border-emerald-205 mb-4">
                      SƠ ĐỒ CÔNG NGHỆ THÁP BỒN KÍN
                    </span>
                    
                    {/* Visual Tower Container */}
                    <div className="w-56 h-80 relative bg-gradient-to-b from-slate-200 to-slate-300 rounded-3xl border-4 border-slate-400/80 shadow-inner flex flex-col justify-between p-2 overflow-hidden">
                      {/* Insulation outer layer line indicators */}
                      <div className="absolute inset-y-0 left-0 w-2.5 bg-amber-500/80 border-r border-slate-400"></div>
                      <div className="absolute inset-y-0 right-0 w-2.5 bg-amber-500/80 border-l border-slate-400"></div>
                      
                      {/* 1. Feed Inlet (Top) */}
                      <div className="relative z-10 w-full bg-slate-400/25 p-2 rounded-xl text-center">
                        <span className="inline-block text-[10px] font-bold text-slate-800 bg-white/90 px-2 py-0.5 rounded shadow-sm border border-slate-200">
                          📥 Nạp liệu đỉnh tháp
                        </span>
                        <div className="w-4 h-1 bg-slate-500 mx-auto mt-1 animate-bounce"></div>
                      </div>

                      {/* 2. Core Fermentation Zone (Center) */}
                      <div className="relative z-10 text-center py-4 my-2 flex-grow flex flex-col justify-center items-center">
                        {/* Agitator blades drawing */}
                        <div className="w-40 h-0.5 bg-slate-500 relative flex justify-between">
                          <div className="w-4 h-3 bg-slate-600 -mt-1 rounded-md transform -rotate-12 animate-pulse"></div>
                          <div className="w-4 h-3 bg-slate-600 -mt-1 rounded-md transform rotate-12 animate-pulse"></div>
                          <div className="w-4 h-3 bg-slate-600 -mt-1 rounded-md transform -rotate-45 animate-pulse"></div>
                        </div>
                        <span className="inline-block text-[10px] font-bold text-[#ba1a1a] bg-rose-50 px-2 py-1 rounded-md shadow-sm border border-rose-100 mt-3 animate-pulse">
                          🔥 Nhiệt độ tự hoại 65°C - 75°C
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono mt-1">Vi sinh hiếu khí hoạt động liên tục</span>
                      </div>

                      {/* 3. Aeration Air Inlet & Discharge (Bottom) */}
                      <div className="relative z-10 w-full bg-slate-400/25 p-2 rounded-xl text-center">
                        <div className="flex justify-between items-center px-1">
                          <span className="text-[9px] font-bold text-sky-800 bg-sky-50 px-1 py-0.5 rounded border border-sky-100">
                            🌬️ Cấp khí Oxy
                          </span>
                          <span className="text-[9px] font-bold text-[#2c694e] bg-emerald-50 px-1 py-0.5 rounded border border-emerald-100 animate-pulse">
                            📦 Phân hữu cơ tơi ngấu
                          </span>
                        </div>
                        <div className="w-full bg-emerald-800 h-1.5 rounded-full mt-1.5"></div>
                      </div>
                    </div>

                    {/* Left blueprint tags pointing to tower */}
                    <div className="mt-4 w-full grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-600">
                      <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>Bọc bảo ôn giữ nhiệt</div>
                      <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-slate-500 rounded-full"></span>Cánh đảo khuấy cơ học</div>
                      <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-sky-500 rounded-full"></span>Mầm khí sấy cưỡng bức</div>
                      <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-600 rounded-full"></span>Khử mùi bằng bồn tách khí</div>
                    </div>
                  </motion.div>

                  {/* Right Column: Key details with B2B value & Gold Equation Box */}
                  <motion.div 
                    className="lg:col-span-7 space-y-6 text-left"
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                  >
                    <span className="text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                      GIẢI PHÁP TƯƠNG LAI CHO CHỦ TRANG TRẠI
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                      Lên men hiếu khí bồn kín sấy khô tự nhiên
                    </h2>
                    
                    <p className="text-sm md:text-base text-slate-500 font-light leading-relaxed">
                      Sử dụng hệ thống thông gió đối lưu tự động kết kích hoạt chuỗi sấy khử trùng của nhóm lợi khuẩn, giúp bồn đạt mức 70°C bất kể điều kiện thời tiết ngoài trời lạnh giá.
                    </p>

                    <div className="space-y-4 pt-1">
                      {[
                        { 
                          title: "Ủ kín tuyệt đối chống ô nhiễm", 
                          desc: "Thân bồn trang bị lớp cách nhiệt bọc Polyurethane 3 dòng dày vững, kháng tuyệt hảo thời tiết mười dở, ngăn hoàn toàn nước mưa thấm thấu gây loãng phân." 
                        },
                        { 
                          title: "Cấp khí thông gió tối ưu PLC", 
                          desc: "Lượng khí oxy chuẩn được tính toán dồi dào, cấp nạp liên hoàn kích thích sinh khối cực lớn, tăng mạnh tốc độ mục hoai mà ít tiêu tốn điện năng." 
                        },
                        { 
                          title: "Khử sạch mầm bệnh ASF, nấm cỏ", 
                          desc: "Nhiệt tự phát sinh duy trì ổn định trên 65°C trong 72 giờ sấy, tiêu diệt trọn trứng giun sán, các bào tử vi rút có hại khơi thông luồng chăn nuôi an toàn." 
                        },
                        { 
                          title: "Phân hữu cơ khô tơi ra lò liên tục", 
                          desc: "Nạp phân thô đầu vào mỗi ngày, tháo xả đáy thu hồi phân bón khô tơi đã mục ngấu hoàn nguyên độ ẩm tốt nhất chỉ sau 7 ngày vận hành gối đầu." 
                        }
                      ].map((tech, idx) => (
                        <div key={idx} className="flex gap-3">
                          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-bold text-sm md:text-base text-slate-900">{tech.title}</h4>
                            <p className="text-xs md:text-sm text-slate-500 leading-normal">{tech.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Equation Box (Vàng đất / hổ phách rounded card) */}
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                      <div className="text-slate-800">
                        <span className="block text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">💸 Sức mạnh quy đổi B2B</span>
                        <p className="text-xs md:text-sm font-light">
                          <strong className="text-amber-950 font-extrabold text-sm font-sans">1 Tháp Cửu Mục (12m² đất)</strong> 
                          {" "}tương đương hiệu năng xử lý của{" "} 
                          <strong className="text-amber-950 font-extrabold text-sm font-sans">sân ủ mở truyền thống (500m²)</strong>
                        </p>
                      </div>
                      <div className="shrink-0 bg-amber-600 text-white text-[11px] font-black px-3.5 py-2 rounded-xl text-center shadow-inner tracking-wide uppercase">
                        ⚡ Tiết kiệm 90% nhân lực
                      </div>
                    </div>

                    {/* Inline small CTA Zalo */}
                    <div className="pt-2">
                      <a
                        href="https://zalo.me/0365987145"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-3 px-6 rounded-xl shadow transition-all hover:scale-[1.02]"
                      >
                        <MessageCircle className="w-4 h-4 fill-current" />
                        Nhận báo giá model chi tiết qua Zalo
                      </a>
                    </div>
                  </motion.div>

                </div>
              </section>



              {/* SECTION 4: TRƯỚC VÀ SAU (SPLIT COMPARISON) */}
              <section className="py-20 bg-slate-100 border-y border-slate-200 relative overflow-hidden" id="before-after">
                <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
                  
                  {/* Section header */}
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 uppercase">
                      ĐÁNH GIÁ CHUYỂN ĐỔI
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-950 tracking-tight mt-4 leading-tight">
                      Cải Tiến Vượt Bực: Trước vs Sau Chuyển Đổi
                    </h2>
                    <p className="text-base md:text-lg text-slate-600 font-light mt-3">
                      Sự khác biệt thực tế giữa quy trình xử lý thủ công thô sơ dời rạc và hệ thống bồn khép kín thông minh.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Before: Traditional */}
                    <motion.div 
                      className="p-8 bg-rose-50/50 rounded-3xl border border-rose-150/80 hover:shadow-md transition-all duration-300 text-left"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                    >
                      <span className="text-xs font-bold tracking-wide text-rose-800 bg-rose-100/80 px-3 py-1 rounded-full uppercase">
                        Ủ bạt hở & Biogas truyền thống
                      </span>
                      <h3 className="text-2xl font-black text-rose-950 mt-4 mb-6 flex items-center gap-2">
                        ❌ Ô nhiễm & Tốn kém vận hành
                      </h3>
                      
                      <div className="space-y-4 font-light text-slate-700 text-sm">
                        {[
                          "Hồ Biogas bốc mùi nồng nặc khi tới chu kỳ nạo vét phân bùn lắng đọng.",
                          "Phân rỉ thấm sâu xuống đất đe dọa trực tiếp mạch nước sinh hoạt khu vực.",
                          "Quỹ đất hoang hóa dời rạc chiếm dụng tới 500m² - 1000m² không sinh lợi.",
                          "Ủ phân thủ công tốn thời gian 2 - 3 tháng, ẩm ướt khó đóng bao đóng gói bán.",
                          "Mầm bệnh, ấu trùng trùng hại tiếp tục sinh trưởng gây hại vật nuôi."
                        ].map((point, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-600 font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">✕</span>
                            <p>{point}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    {/* After: Cuu Muc Tower */}
                    <motion.div 
                      className="p-8 bg-emerald-50/50 rounded-3xl border border-emerald-150/80 hover:shadow-md transition-all duration-300 text-left"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                    >
                      <span className="text-xs font-bold tracking-wide text-emerald-800 bg-emerald-100/80 px-3 py-1 rounded-full uppercase">
                        Tháp sinh học khép kín Cửu Mục
                      </span>
                      <h3 className="text-2xl font-black text-emerald-950 mt-4 mb-6 flex items-center gap-2">
                        ✅ Sạch sẽ, Hiện đại & Gia tăng tài sản
                      </h3>
                      
                      <div className="space-y-4 font-light text-slate-700 text-sm">
                        {[
                          "Bồn thép khép kín dứt điểm rò rỉ khí độc, gom xử lý bồn lọc than hoạt tính.",
                          "Giải phóng 90% diện tích trang trại, chỉ cần đúng 12m² thi công móng đứng vững chãi.",
                          "Ủ sấy khô nhanh liên tục chỉ sau 7 ngày thu phân mục hoai xốp tơi ráo sạch.",
                          "Tiết kiệm tối đa chi phí quản lý vận hành chỉ với 1 thao tác nhấn PLC điều khiển.",
                          "Nhiệt sinh tự nhiên trên 70°C, sấy chín dứt điểm nguồn bệnh và hạt cỏ dại bám phân."
                        ].map((point, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">✓</span>
                            <p>{point}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                  </div>
                </div>
              </section>

              {/* SECTION 5: QUY TRÌNH HOẠT ĐỘNG 5 BƯỚC */}
              <section className="py-20 bg-white relative overflow-hidden" id="process-steps">
                <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
                  
                  {/* Section Title */}
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 uppercase">
                      HÀNH TRÌNH TỐI ƯU HÓA
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-950 tracking-tight mt-4 leading-tight">
                      Quy Trình Hoạt Động 5 Bước Tự Động
                    </h2>
                    <p className="text-base text-slate-600 font-light mt-3">
                      Quá trình khép kín tự vận hành tối giản hoá từ nạp thô tới đóng bao thành phẩm thương mại.
                    </p>
                  </div>

                  {/* Steps Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative text-left">
                    
                    {[
                      {
                        step: "01",
                        title: "Thu gom phối trộn",
                        desc: "Kiểm soát độ ẩm ban đầu đạt mức lý tưởng 50-60% giúp kích sinh vi sinh tốt nhất."
                      },
                      {
                        step: "02",
                        title: "Tải liệu tự động",
                        desc: "Nâng chuyển bằng hệ gàu nâng cấp cấp liệu đỉnh thẳng bồn bốc xếp cách ly hoàn toàn."
                      },
                      {
                        step: "03",
                        title: "Lên men phân rã",
                        desc: "Lợi khuẩn tiến sấy chín vi trùng gây bệnh, nâng cao nhiệt tản tự nhiên không tốn điện bồn bảo ôn."
                      },
                      {
                        step: "04",
                        title: "Đảo trộn tự động",
                        desc: "Hệ cánh trục xoay cơ khí xoay chậm rải thông dòng cung cấp oxy khí cho mẻ mùn hoai muội đều đặn."
                      },
                      {
                        step: "05",
                        title: "Tháo thu phân mục",
                        desc: "Phân khô tơi sấy trượt đáy rơi tháo xuống để đưa vào dây chuyền đóng bao ngay tức thì."
                      }
                    ].map((step, idx) => (
                      <motion.div 
                        key={idx}
                        className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex flex-col justify-between group hover:bg-emerald-50/20 hover:border-emerald-500/30 transition-all duration-300"
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.1 }}
                      >
                        <div>
                          <span className="text-3xl font-black font-mono text-emerald-600 block mb-4 group-hover:scale-110 transition-transform origin-left">
                            {step.step}
                          </span>
                          <h4 className="font-extrabold text-base text-slate-900 group-hover:text-emerald-800 transition-colors mb-2 font-sans">
                            {step.title}
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed font-light">
                            {step.desc}
                          </p>
                        </div>
                        
                        <div className="w-full h-1 bg-slate-200 rounded-full mt-6 overflow-hidden">
                          <div className="w-1/3 h-full bg-emerald-600 transition-all group-hover:w-full duration-500"></div>
                        </div>
                      </motion.div>
                    ))}

                  </div>
                </div>
              </section>

              {/* SECTION 6: LỢI ÍCH NỔI BẬT B2B */}
              <section className="py-20 bg-slate-50 relative overflow-hidden" id="key-benefits">
                <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
                  
                  {/* Section Title */}
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 uppercase">
                      GIÁ TRỊ DOANH NGHIỆP
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-950 tracking-tight mt-4 leading-tight">
                      7 Lợi Thế Vượt Trội Cho Doanh Nghiệp & Trang Trại
                    </h2>
                    <p className="text-base text-slate-600 font-light mt-3">
                      Lý do Tháp Cửu Mục là giải pháp hàng đầu trong xu thế phát triển nông nghiệp tuần hoàn bền vững tại Việt Nam.
                    </p>
                  </div>

                  {/* 7 Benefits Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                    {[
                      {
                        title: "Bồn kín hoàn toàn 100%",
                        desc: "Không phát tán mùi, không rỉ nước thải gây nứt bề mặt sinh hoạt.",
                        icon: "🛡️"
                      },
                      {
                        title: "Triệt mùi & sấy khô hữu hiệu",
                        desc: "Tiêu diệt tức thì khí ô nhiễm nhờ trang bị khối lọc các van xúc tác.",
                        icon: "💨"
                      },
                      {
                        title: "Kháng dịch chuồng hữu ích",
                        desc: "Sát trùng diệt khuẩn ở mức nhiệt cao giữ trang trại khỏe vô ưu lo dột bệnh.",
                        icon: "🦠"
                      },
                      {
                        title: "Tiết kiệm 90% quỹ đất",
                        desc: "Giải phóng mặt rộng để mở dài quy hoạch tăng lồng chăn nuôi.",
                        icon: "📏"
                      },
                      {
                        title: "Vận hành nhàn chỉ 15 phút",
                        desc: "Hệ thống tự xoay, tự tiếp phân liên lục, không cần động mỏi cơ thể.",
                        icon: "⚙️"
                      },
                      {
                        title: "Chất lượng phân tơi thương hiệu",
                        desc: "Phân ngấu khô tơi đóng được can nạp cho thị trường tiêu dùng cao giá.",
                        icon: "🌾"
                      },
                      {
                        title: "Thu hồi vốn cực nhanh",
                        desc: "Doanh thu phân đóng bao trả lùi nợ sắm lắp đặt cực kỳ yên tâm.",
                        icon: "💰"
                      }
                    ].map((benefit, idx) => (
                      <motion.div
                        key={idx}
                        className={`p-6 bg-white rounded-3xl border border-slate-200 flex flex-col justify-between hover:border-emerald-500/40 hover:shadow-lg transition-all duration-300 ${
                          idx === 6 ? "lg:col-span-2" : ""
                        }`}
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <div className="space-y-4">
                          <span className="text-2xl">{benefit.icon}</span>
                          <h4 className="font-extrabold text-base text-slate-900 font-sans">
                            {benefit.title}
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed font-light">
                            {benefit.desc}
                          </p>
                        </div>
                        
                        <div className="mt-4 flex items-center justify-between text-[11px] font-bold text-emerald-800">
                          <span>Đáp ứng tiêu chuẩn B2B</span>
                          <span>✓</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 7: CHỌN MODEL THÁP PHÙ HỢP (COMPREHENSIVE CATALOG & SPECS) */}
              <section className="py-20 bg-slate-50 border-t border-slate-205" id="specifications-sheet">
                <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
                  
                  {/* Section Title */}
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 uppercase">
                      BẢNG DỰ TOÁN QUY MÔ
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-950 tracking-tight mt-4 leading-tight">
                      Lựa Chọn Model Tháp Cửu Mục Phù Hợp
                    </h2>
                    <p className="text-base text-slate-600 font-light mt-3">
                      Bấm chọn model tương ứng với quy mô xả thải của trang trại để xem cấu trúc dự toán hoạt động tương tác thời gian thực bên dưới.
                    </p>
                  </div>

                  {/* 4 Interactive Model Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {MODELS_DATA.map((model) => {
                      const isActive = highlightedModel === model.id;
                      return (
                        <motion.div
                          key={model.id}
                          onClick={() => setHighlightedModel(model.id)}
                          className={`cursor-pointer p-6 rounded-3xl border-2 text-left transition-all duration-300 relative flex flex-col justify-between ${
                            isActive 
                              ? "bg-emerald-805 text-white bg-emerald-950 border-emerald-700 shadow-xl scale-[1.03]" 
                              : "bg-white text-slate-800 border-slate-200 hover:border-emerald-600/30 hover:shadow-md"
                          }`}
                          whileHover={{ y: -4 }}
                        >
                          <div>
                            <div className="flex justify-between items-start mb-4">
                              <span className={`text-xs font-black font-mono px-3 py-1 rounded-full ${
                                isActive ? "bg-white/10 text-emerald-100" : "bg-emerald-50 text-emerald-800"
                              }`}>
                                Model {model.name}
                              </span>
                              {isActive && (
                                <div className="w-5 h-5 bg-white text-emerald-800 rounded-full flex items-center justify-center font-bold text-xs">✓</div>
                              )}
                            </div>
                            
                            <h3 className="text-2xl font-black font-sans tracking-tight mb-2">
                              {model.volume} <span className="text-sm font-light">m³ bồn chứa</span>
                            </h3>
                            
                            <p className={`text-xs leading-relaxed mb-6 font-light ${
                              isActive ? "text-emerald-155 text-slate-200" : "text-slate-500"
                            }`}>
                              Phù hợp tuyệt đối trang trại có công suất xả thải phân hằng ngày khoảng {model.capacityMin} - {model.capacityMax} m³.
                            </p>
                          </div>

                          <div className={`border-t pt-4 text-xs font-bold ${isActive ? "border-white/15" : "border-slate-100"}`}>
                            Chạm chọn thiết lập model
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Live B2B Estimator Dashboard */}
                  {highlightedModel && (
                    <motion.div 
                      className="p-8 bg-emerald-900 text-white rounded-3xl mb-12 text-left shadow-xl shadow-emerald-950/20 grid grid-cols-1 md:grid-cols-3 gap-8 items-center"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={highlightedModel}
                    >
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300 block mb-1">📝 Dự toán tạm thời</span>
                        <h4 className="text-3xl font-black font-sans">
                          Model {MODELS_DATA.find(m => m.id === highlightedModel)?.name}
                        </h4>
                        <p className="text-xs text-emerald-100 font-light mt-1.5 leading-relaxed">
                          Hệ thống vận hành liên tục 24/7 gối đầu thu hồi bùn phân hoai mục hiệu quả cao bất kể nắng mưa.
                        </p>
                        <button
                          onClick={() => {
                            const modelName = MODELS_DATA.find(m => m.id === highlightedModel)?.name;
                            if (modelName) {
                              setFormData(prev => ({ ...prev, wasteType: `Dòng tháp ${modelName}` }));
                            }
                            scrollToId('contact-form');
                          }}
                          className="mt-6 bg-white hover:bg-slate-50 text-emerald-900 font-bold py-3 px-6 rounded-2xl text-xs shadow transition-all hover:scale-102 flex items-center gap-1.5 animate-bounce-subtle"
                        >
                          Nhận báo giá model này ngay
                        </button>
                      </div>

                      {/* ROI Numbers Display */}
                      <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t md:border-t-0 md:border-l border-emerald-800 pt-6 md:pt-0 md:pl-8">
                        <div>
                          <span className="text-[10px] text-emerald-300 uppercase tracking-widest block font-bold">TẢI TRỌNG CẤP</span>
                          <span className="block text-2xl font-black font-mono mt-2 text-emerald-50">
                            {MODELS_DATA.find(m => m.id === highlightedModel)?.capacityMin} ~ {MODELS_DATA.find(m => m.id === highlightedModel)?.capacityMax} m³/ngày
                          </span>
                          <span className="text-[10px] text-emerald-250 block mt-1">Lượng chất thải hữu cơ thô</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-300 uppercase tracking-widest block font-bold">Ý NGHĨA SẢN LƯỢNG</span>
                          <span className="block text-2xl font-black font-mono mt-2 text-emerald-50">
                            {MODELS_DATA.find(m => m.id === highlightedModel)?.outputMin} ~ {MODELS_DATA.find(m => m.id === highlightedModel)?.outputMax} tấn/ngày
                          </span>
                          <span className="text-[10px] text-emerald-250 block mt-1">Phân hoai ngấu khô ráo</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-300 uppercase tracking-widest block font-bold">ƯỚC TÍNH DÒNG TIỀN</span>
                          <span className="block text-2xl font-black font-mono mt-2 text-amber-300">
                            {((MODELS_DATA.find(m => m.id === highlightedModel)?.outputMin || 1) * 350000).toLocaleString('vi-VN')} ~ {((MODELS_DATA.find(m => m.id === highlightedModel)?.outputMax || 1) * 350000).toLocaleString('vi-VN')} đ/ngày
                          </span>
                          <span className="text-[10px] text-emerald-250 block mt-1">Tiết kiệm & Doanh thu quy đổi</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Comprehensive Detailed Parameters Table (Visible) */}
                  <div className="overflow-x-auto rounded-3xl border border-slate-200 shadow-md bg-white">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="bg-slate-900 text-white font-mono uppercase text-xs">
                        <tr>
                          <th className="p-4 border-r border-slate-800">Thông số kỹ thuật so sánh</th>
                          {MODELS_DATA.map((m) => (
                            <th
                              key={m.id}
                              onClick={() => setHighlightedModel(m.id)}
                              className={`p-4 text-center cursor-pointer border-r border-slate-800 transition-colors ${
                                highlightedModel === m.id ? 'bg-emerald-800' : ''
                              }`}
                            >
                              Model {m.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 text-[13px] text-slate-700">
                        <tr className={highlightedModel ? 'bg-slate-50' : ''}>
                          <td className="p-4 font-bold text-slate-900 border-r border-slate-150">Dung tích bồn chứa thực tế (m³)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-emerald-50 text-emerald-990 font-bold' : ''
                              }`}
                            >
                              {m.volume} m³
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-900 border-r border-slate-150">Lượng nạp chất thải hằng ngày (m³)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-emerald-50 text-emerald-990 font-bold' : ''
                              }`}
                            >
                              {m.capacityMin} ~ {m.capacityMax} m³/ngày
                            </td>
                          ))}
                        </tr>
                        <tr className={highlightedModel ? 'bg-slate-50' : ''}>
                          <td className="p-4 font-bold text-slate-900 border-r border-slate-150">Dòng phân khô thu về hằng ngày (tấn)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-emerald-50 text-emerald-950 font-bold' : ''
                              }`}
                            >
                              {m.outputMin} ~ {m.outputMax} tấn/ngày
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-900 border-r border-slate-150">Tổng chiều cao bồn tháp vững trụ (m)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-emerald-50 text-emerald-990 font-bold' : ''
                              }`}
                            >
                              {m.height} m
                            </td>
                          ))}
                        </tr>
                        <tr className={highlightedModel ? 'bg-slate-50' : ''}>
                          <td className="p-4 font-bold text-slate-900 border-r border-slate-150">Diện tích phần móng trụ cần thiết (m²)</td>
                          {MODELS_DATA.map((m) => (
                            <td
                              key={m.id}
                              className={`p-4 text-center font-mono ${
                                highlightedModel === m.id ? 'bg-emerald-50 text-rose-800 font-bold' : ''
                              }`}
                            >
                              {m.footprint} m²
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

              {/* SECTION 10: PROCESS COOPERATION TIMELINE (4 BASIC STEPS) */}
              <section className="py-20 bg-slate-100 border-y border-slate-200" id="cooperation-process">
                <div className="max-w-5xl mx-auto px-4 md:px-8">
                  
                  {/* Section Title */}
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 uppercase">
                      ĐỒNG HÀNH CHUYÊN NGHIỆP
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-950 tracking-tight mt-4 leading-tight">
                      Quy Trình Triển Khai Gọn Nhẹ 4 Bước
                    </h2>
                    <p className="text-base text-slate-600 font-light mt-3">
                      Từ khảo sát ban đầu đến khi bàn giao vận hành tự động, kỹ sư Cửu Mục trực tiếp hỗ trợ trọn gói kỹ thuật.
                    </p>
                  </div>

                  {/* 4 Steps timeline cards */}
                  <div className="space-y-6 max-w-3xl mx-auto text-left">
                    {[
                      {
                        step: "01",
                        title: "Khảo sát thực địa & Phân tích ROI định lượng",
                        desc: "Kỹ sư Cửu Mục trực tiếp đo đạc diện tích nông trại, phân tích mẫu chất thải và cung cấp bản hạch toán hiệu quả kinh tế số liệu thực tế."
                      },
                      {
                        step: "02",
                        title: "Sản xuất tháp & Thi công hố móng AutoCAD",
                        desc: "Gia công bồn tháp lên men theo cấu hình thích hợp tại xí nghiệp. Đồng thời cung cấp bản vẽ hố móng 3D chi tiết để chuẩn bệ vững trụ."
                      },
                      {
                        step: "03",
                        title: "Vận chuyển lắp đặt & Phân phối mẻ men vi sinh",
                        desc: "Cẩu cắm tháp thô lên bệ móng cố định, liên kết ống dẫn khí. Kỹ thuật viên hướng dẫn cấy chủng men hiếu khí nhiệt cao cường độ mạnh."
                      },
                      {
                        step: "04",
                        title: "Bàn giao khóa trục & Hỗ trợ kỹ thuật hậu mãi",
                        desc: "Kiểm tra hệ thống khuấy tự động, bàn giao quy trình điều khiển PLC thông minh và đồng hành bảo trì sản phẩm lâu bền."
                      }
                    ].map((item, idx) => (
                      <div key={idx} className="flex gap-6 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                        <div className="text-4xl font-black font-mono text-emerald-500/20 group-hover:text-emerald-500 shrink-0 transition-colors">
                          {item.step}
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-500 leading-relaxed font-light">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </section>

              {/* SECTION 12: FAQS */}
              <section className="py-20 bg-white" id="faqs-sections">
                <div className="max-w-4xl mx-auto px-4 md:px-8 text-left">
                  
                  {/* Section Title */}
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 uppercase">
                      HỎI VÀ ĐÁP KHÁCH HÀNG B2B
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-950 tracking-tight mt-4 leading-tight">
                      Giải Đáp Thắc Mắc Kỹ Thuật
                    </h2>
                    <p className="text-base text-slate-600 font-light mt-3">
                      Những câu hỏi thường gặp nhất từ chủ đầu tư, chủ nông trại và đơn vị quản lý xử lý chất thải.
                    </p>
                  </div>

                  {/* FAQ Accordions with Modern Styling */}
                  <div className="space-y-4">
                    {FAQ_DATA.map((faq, idx) => {
                      const isExpanded = expandedFaq === idx;
                      return (
                        <div 
                          key={idx} 
                          className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                            isExpanded ? "border-emerald-500 shadow-md bg-emerald-50/10" : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <button
                            onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                            className="w-full p-6 text-left font-black text-base text-slate-900 flex justify-between items-center bg-transparent transition-colors outline-none cursor-pointer"
                          >
                            <span className="font-sans leading-relaxed text-slate-900">{faq.q}</span>
                            <ChevronDown className={`w-5 h-5 text-emerald-600 transition-transform duration-300 shrink-0 ${isExpanded ? 'transform rotate-180' : ''}`} />
                          </button>
                          
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <div className="p-6 bg-slate-50/50 border-t border-slate-100 text-xs text-slate-600 leading-relaxed font-light font-sans">
                                  {faq.a}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                </div>
              </section>

              {/* SECTION 13: LEAD FORM & CTA */}
              <section className="py-20 bg-slate-50 border-t border-slate-200" id="contact-form">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
                  
                  {/* Left Column: Stitch Premium Information & Benefits */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-8 bg-slate-950 text-white p-8 md:p-12 rounded-3xl shadow-xl relative overflow-hidden text-left">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-emerald-400/5 rounded-full blur-2xl pointer-events-none"></div>
                    
                    <div className="space-y-6 z-10">
                      <span className="inline-block text-xs font-bold text-emerald-300 uppercase bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-500/20">
                        Dịch vụ kỹ thuật chuyên sâu
                      </span>
                      <h2 className="text-3xl md:text-5xl font-black font-sans leading-tight tracking-tight text-white mt-2">
                        Kiến Tạo Trang Trại <span className="text-emerald-400">Xanh &amp; Bền Vững</span>
                      </h2>
                      
                      <p className="text-xs text-slate-400 leading-relaxed font-light">
                        Gửi yêu cầu ngay hôm nay! Đội ngũ kỹ sư trưởng Cửu Mục sẽ lập phác đồ toán điện tử ROI, hỗ trợ thiết kế hố móng tháp 3D AutoCAD và hỗ trợ cấy mẻ men khởi tạo đầu miễn phí hằng quy mô.
                      </p>
 
                      <div className="space-y-5 pt-6 border-t border-slate-800">
                        <div className="flex items-center gap-4 group">
                          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 shrink-0 border border-white/5 group-hover:scale-105 transition-transform">
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-500 font-mono uppercase font-bold">Trạm dịch vụ kỹ thuật</span>
                            <span className="text-sm font-semibold text-white">Toàn quốc Việt Nam</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 group">
                          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 shrink-0 border border-white/5 group-hover:scale-105 transition-transform">
                            <Phone className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-500 font-mono uppercase font-bold">Hotline kỹ thuật 24/7</span>
                            <span className="text-sm font-semibold text-white">0365.987.145</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 group">
                          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 shrink-0 border border-white/5 group-hover:scale-105 transition-transform">
                            <MessageSquare className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-500 font-mono uppercase font-bold">Zalo tư vấn trực tuyến</span>
                            <span className="text-sm font-semibold text-white">Zalo: 0365.987.145</span>
                          </div>
                        </div>
                      </div>
                    </div>
 
                    {/* Gifts inclusion */}
                    <div className="p-5 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm space-y-3 z-10 text-left">
                      <h4 className="text-xs font-black text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
                        <Check className="w-4 h-4" /> Bản Đính Kèm Tặng Miễn Phí:
                      </h4>
                      <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside font-light">
                        <li>Bản toán đồ tính toán tài chính ROI định lượng</li>
                        <li>File thiết kế AutoCAD móng tháp 3D vững chắc</li>
                        <li>Gói men giống vi sinh hiếu khí chịu nhiệt cường độ cao</li>
                      </ul>
                    </div>
                  </div>
 
                  {/* Right Column: Stitch Premium Input Form */}
                  <div className="lg:col-span-7 bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-xl relative overflow-hidden flex flex-col justify-center text-left">
                    
                    {/* Success Screen Overlay inside form card */}
                    {isSubmitSuccess ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-10 flex flex-col items-center justify-center space-y-5"
                      >
                        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner animate-pulse">
                          <Check className="w-10 h-10" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-2xl font-black text-[#0f5238] font-sans">Đăng Ký Thành Công!</h3>
                          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed font-light">
                            Yêu cầu tư vấn định lượng kỹ thuật tháp Cửu Mục đã được ghi nhận thành công trên hệ thống. 
                          </p>
                        </div>
                        
                        {/* Receipt ticket style for Stitch */}
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left w-full max-w-md text-xs space-y-2 font-mono divide-y divide-slate-100 shadow-inner">
                          <div className="text-[11px] text-slate-900 font-bold text-center uppercase tracking-widest pb-3">
                            <span>PHIẾU TƯ VẤN CỬU MỤC</span>
                          </div>
                          <div className="pt-3 space-y-1.5 font-light">
                            <div className="flex justify-between">
                              <span className="text-slate-500">Mã Số Hồ Sơ:</span>
                              <span className="text-slate-950 font-bold">#CM-{Date.now().toString().slice(-6)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Người Liên Hệ:</span>
                              <span className="font-bold text-slate-950">{lastSubmittedLead?.fullName || 'Quý khách'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Số Điện Thoại:</span>
                              <span className="font-bold text-slate-950">{lastSubmittedLead?.phone}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Tỉnh Thành:</span>
                              <span className="font-bold text-emerald-800">{lastSubmittedLead?.province || "Chưa xác định"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Sinh Khối Ủ:</span>
                              <span className="font-bold text-emerald-800">{lastSubmittedLead?.wasteType}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Lượng Xả Thải:</span>
                              <span className="font-bold text-emerald-800 font-mono">{lastSubmittedLead?.volume} m³/ngày</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Trạng Thái:</span>
                              <span className="text-emerald-600 font-bold flex items-center gap-1">✓ Đã lập hồ sơ</span>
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
                            className="w-full bg-[#03a550] hover:bg-[#028a42] text-white py-3.5 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2.5 transition-all shadow-md hover:shadow-lg active:scale-98"
                          >
                            <MessageSquare className="w-5 h-5 fill-current shrink-0" />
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
                            className="text-xs bg-slate-100 font-bold px-4 py-3 rounded-2xl text-slate-800 hover:bg-slate-200 transition-transform active:scale-95 border border-slate-200 flex-1 cursor-pointer"
                          >
                            Gửi form khác
                          </button>
                          <button
                            onClick={() => setActiveTab('leads')}
                            className="text-xs bg-slate-900 border border-slate-950 text-white font-bold px-4 py-3 rounded-2xl hover:bg-slate-850 transition-transform active:scale-95 shadow-md flex-1 cursor-pointer"
                          >
                            Xem Leads của tôi
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleFormSubmit} className="space-y-6">
                        
                        {/* Title of Form */}
                        <div className="pb-4 border-b border-slate-100">
                          <div className="flex items-center gap-2.5">
                            <div className="w-2 h-7 bg-emerald-600 rounded-full"></div>
                            <h3 className="text-2xl font-black text-slate-900 font-sans tracking-tight">
                              Đăng Ký Khảo Sát &amp; Đo ROI
                            </h3>
                          </div>
                          <p className="text-xs text-slate-500 mt-1.5 font-light leading-relaxed">
                            Cung cấp thông tin cơ sở để đội ngũ chuyên gia Cửu Mục liên hệ gửi phương án tối ưu nhất.
                          </p>
                        </div>
 
                        {/* Customer Information split groups */}
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                Họ tên của bạn *
                              </label>
                              <input
                                type="text"
                                name="fullName"
                                required
                                value={formData.fullName}
                                onChange={handleInputChange}
                                placeholder="Ví dụ: Nguyễn Văn A"
                                className="w-full text-sm px-4 py-3.5 border border-slate-200 rounded-2xl focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 bg-slate-50 hover:bg-slate-100/50 text-slate-950 transition-all outline-none"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                Số điện thoại liên hệ *
                              </label>
                              <input
                                type="tel"
                                name="phone"
                                required
                                value={formData.phone}
                                onChange={handleInputChange}
                                placeholder="Ví dụ: 0365987145"
                                className="w-full text-sm px-4 py-3.5 border border-slate-200 rounded-2xl focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 bg-slate-50 hover:bg-slate-100/50 text-slate-950 font-mono transition-all outline-none"
                              />
                            </div>
                          </div>
 
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                Tên trang trại / Cơ sở
                              </label>
                              <input
                                type="text"
                                name="farmName"
                                value={formData.farmName}
                                onChange={handleInputChange}
                                placeholder="Ví dụ: Trang trại heo CP Đồng Nai"
                                className="w-full text-sm px-4 py-3.5 border border-slate-200 rounded-2xl focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 bg-slate-50 hover:bg-slate-100/50 text-slate-950 transition-all outline-none"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                Tỉnh Thành Trang Trại *
                              </label>
                              <select
                                name="province"
                                required
                                value={formData.province}
                                onChange={handleInputChange}
                                className="w-full text-sm px-4 py-3.5 border border-slate-200 rounded-2xl focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 bg-slate-50 hover:bg-slate-100/50 text-slate-950 transition-all outline-none"
                              >
                                <option value="">-- Chọn tỉnh thành --</option>
                                <option value="Bình Dương">Bình Dương</option>
                                <option value="Đồng Nai">Đồng Nai</option>
                                <option value="Đắk Lắk">Đắk Lắk</option>
                                <option value="Lâm Đồng">Lâm Đồng</option>
                                <option value="Gia Lai">Gia Lai</option>
                                <option value="Hà Nội">Hà Nội</option>
                                <option value="TP. HCM">TP. HCM</option>
                                <option value="Khác">Khác (Tỉnh khác)</option>
                              </select>
                            </div>
                          </div>
 
                          {/* Premium Segmented Pills Selection of Waste Type */}
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Loại chất thải chính cần xử lý
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {[
                                { label: 'Phân heo', icon: '🐖', desc: 'heo nái, thịt' },
                                { label: 'Phân bò', icon: '🐄', desc: 'bò sữa, thịt' },
                                { label: 'Phân gà', icon: '🐓', desc: 'gà đẻ, thịt' },
                                { label: 'Xác động vật', icon: '💀', desc: 'phụ phẩm chết' },
                                { label: 'Bùn thải', icon: '💩', desc: 'bùn ao, biogas' },
                                { label: 'Khác', icon: '📦', desc: 'hữu cơ khác' }
                              ].map((option) => (
                                <button
                                  key={option.label}
                                  type="button"
                                  onClick={() => setFormData(prev => ({ ...prev, wasteType: option.label }))}
                                  className={`p-3 text-left rounded-2xl border text-sm font-bold flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                                    formData.wasteType === option.label
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600 shadow-sm'
                                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-base shrink-0">{option.icon}</span>
                                    <span className="truncate">{option.label}</span>
                                  </div>
                                  <span className="text-[10px] opacity-75 font-normal truncate block mt-1">{option.desc}</span>
                                </button>
                              ))}
                            </div>
                          </div>
 
                          {/* Volume Input group combined with Premium Range Slider */}
                          <div className="space-y-3.5 p-5 bg-slate-50 rounded-2xl border border-slate-200">
                            <div className="flex justify-between items-center">
                              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                Lượng chất thải phát sinh hàng ngày
                              </label>
                              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
                                <input
                                  type="number"
                                  name="volume"
                                  value={formData.volume}
                                  onChange={handleInputChange}
                                  min={1}
                                  max={100}
                                  className="w-12 text-sm font-mono font-bold text-slate-900 text-center bg-transparent border-none outline-none focus:ring-0 p-0"
                                />
                                <span className="text-xs text-slate-500 font-mono font-bold">m³/ngày</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-xs text-slate-500 font-mono font-brand">1 m³</span>
                              <input
                                type="range"
                                min={1}
                                max={100}
                                name="volume"
                                value={formData.volume}
                                onChange={handleInputChange}
                                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-700 focus:outline-none"
                              />
                              <span className="text-xs text-slate-500 font-mono font-brand">100 m³</span>
                            </div>
                          </div>
 
                          {/* Notes Textarea */}
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Yêu cầu đặt ra hoặc các thắc mắc riêng biệt
                            </label>
                            <textarea
                              name="notes"
                              value={formData.notes}
                              onChange={handleInputChange}
                              rows={2}
                              placeholder="Ví dụ: Trang trại gần khu dân cư cần khử mùi triệt để, giải phóng hố Biogas cũ..."
                              className="w-full text-sm p-4 border border-slate-200 rounded-2xl focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 bg-slate-50/50 hover:bg-slate-50 text-slate-950 transition-all outline-none"
                            ></textarea>
                          </div>
                        </div>

                        {/* Submit button with micro-motion feedback */}
                        <div className="space-y-4 pt-2">
                          <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-slate-950 hover:bg-slate-900 text-white font-black py-4 px-6 rounded-2xl text-sm sm:text-base shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] active:scale-98 flex items-center justify-center gap-2 cursor-pointer border border-transparent"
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
                                Gửi Yêu Cầu Tìm Hiểu Phương Án & ROI
                                <ArrowRight className="w-5 h-5 text-white shrink-0" />
                              </>
                            )}
                          </button>

                          <p className="text-[10px] text-slate-400 text-center leading-normal italic">
                            * Bản ghi thông tin được bảo mật nội bộ và lưu trữ cục bộ để đảm bảo an toàn tuyệt đối theo chuẩn bảo mật thông tin doanh nghiệp.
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
