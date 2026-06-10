import React, { useState, useEffect } from 'react';
import { ContactRequest } from '../types';
import { Trash2, PhoneCall, CheckCircle, FileText, Download, Users } from 'lucide-react';

interface ContactManagerProps {
  onRefreshTrigger?: number;
}

export default function ContactManager({ onRefreshTrigger = 0 }: ContactManagerProps) {
  const [requests, setRequests] = useState<ContactRequest[]>([]);

  useEffect(() => {
    loadRequests();
  }, [onRefreshTrigger]);

  const loadRequests = () => {
    const data = localStorage.getItem('cuumuc_contacts');
    if (data) {
      try {
        setRequests(JSON.parse(data));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Mock some initial leads so the admin page doesn't look empty and boring
      const mockInitial: ContactRequest[] = [
        {
          id: 'lead-1',
          fullName: 'Trần Văn Hoàng',
          phone: '0912345678',
          farmName: 'HTX Chăn Nuôi CP Đồng Nai',
          wasteType: 'Phân heo',
          volume: 12,
          notes: 'Cần tư vấn tháp đôi xử lý dứt điểm mùi hôi phân heo sát cụm dân cư.',
          timestamp: new Date(Date.now() - 3600000 * 4).toLocaleString('vi-VN'),
          status: 'new',
          assignedModel: '11FFG-120'
        },
        {
          id: 'lead-2',
          fullName: 'Nguyễn Thị Bích',
          phone: '0388776655',
          farmName: 'Trang Trại Gà Đẻ Hòa Bình',
          wasteType: 'Phân gà',
          volume: 8,
          notes: 'Muốn đặt tháp sấy phân gà để đóng bao phân bán cho đồn điền chè hữu cơ.',
          timestamp: new Date(Date.now() - 3600000 * 24).toLocaleString('vi-VN'),
          status: 'called',
          assignedModel: '11FFG-100'
        }
      ];
      localStorage.setItem('cuumuc_contacts', JSON.stringify(mockInitial));
      setRequests(mockInitial);
    }
  };

  const updateStatus = (id: string, nextStatus: 'new' | 'processing' | 'called') => {
    const updated = requests.map(req => {
      if (req.id === id) {
        return { ...req, status: nextStatus };
      }
      return req;
    });
    localStorage.setItem('cuumuc_contacts', JSON.stringify(updated));
    setRequests(updated);
  };

  const deleteRequest = (id: string) => {
    const updated = requests.filter(req => req.id !== id);
    localStorage.setItem('cuumuc_contacts', JSON.stringify(updated));
    setRequests(updated);
  };

  const handleExportCSV = () => {
    const headers = 'Họ tên,Số điện thoại,Trang trại,Loại chất thải,Khối lượng,Hẹn tư vấn,Ngày gửi,Trạng thái\n';
    const rows = requests.map(r => 
      `"${r.fullName}","${r.phone}","${r.farmName}","${r.wasteType}",${r.volume},"${r.notes || ''}","${r.timestamp}","${r.status}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Cuumuc_Leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl border border-outline-variant p-8" id="lead-manager">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-5 border-b border-outline-variant mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Users className="w-6 h-6 text-primary" />
            <h4 className="text-2xl font-extrabold text-primary font-sans">
              Bảng Theo Dõi Khách Hàng Tư Vấn
            </h4>
          </div>
          <p className="text-sm md:text-base text-on-surface-variant font-medium mt-2">
            Dành cho Đại diện Kinh doanh Cửu Mục &amp; Bộ phận Chăm sóc trang trại để liên hệ hỗ trợ.
          </p>
        </div>

        {requests.length > 0 && (
          <button
            onClick={handleExportCSV}
            className="text-sm flex items-center gap-2 px-4 py-2.5 border border-outline-variant rounded-xl hover:bg-surface-container bg-white font-bold text-on-surface-variant transition-all self-start sm:self-auto shadow-sm hover:shadow"
          >
            <Download className="w-4 h-4" />
            Xuất dữ liệu Excel (.CSV)
          </button>
        )}
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-16 bg-surface-container-low rounded-2xl">
          <p className="text-base text-on-surface-variant font-medium">Không có yêu cầu tư vấn nào được gửi đi.</p>
          <p className="text-sm text-emerald-800 font-bold mt-2 bg-emerald-500/10 inline-block px-4 py-2 rounded-xl">
            Hãy thử điền form đăng ký tư vấn phía trên!
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant">
          <table className="w-full text-left text-sm md:text-base">
            <thead className="bg-surface-container-highest uppercase text-on-surface-variant font-bold text-xs md:text-sm">
              <tr>
                <th className="p-4">Họ Tên / Trang Trại</th>
                <th className="p-4">Liên Hệ (SĐT)</th>
                <th className="p-4">Đặc tính yêu cầu</th>
                <th className="p-4">Ghi chú & Dự đoán</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-surface-container-low transition-colors text-sm md:text-base">
                  <td className="p-4">
                    <div className="font-extrabold text-on-surface text-base md:text-lg">{r.fullName}</div>
                    <div className="text-xs md:text-sm text-on-surface-variant font-medium mt-1">{r.farmName || 'Kinh doanh hộ cá thể'}</div>
                    <div className="text-xs text-on-surface-variant/80 font-mono mt-1">{r.timestamp}</div>
                  </td>
                  <td className="p-4">
                    <a
                      href={`tel:${r.phone}`}
                      className="font-mono font-bold text-primary hover:underline flex items-center gap-1.5 bg-primary/5 px-3 py-1.5 rounded-lg w-fit text-sm md:text-base"
                    >
                      <PhoneCall className="w-4 h-4 text-cta-orange" />
                      {r.phone}
                    </a>
                  </td>
                  <td className="p-4">
                    <div className="text-sm md:text-base">
                      Loại: <span className="font-extrabold text-on-surface">{r.wasteType}</span>
                    </div>
                    <div className="mt-1 text-sm md:text-base">
                      Lượng: <span className="font-mono text-cta-orange font-black">{r.volume} m³/ngày</span>
                    </div>
                  </td>
                  <td className="p-4 max-w-xs">
                    <p className="text-on-surface-variant line-clamp-2 text-sm md:text-base" title={r.notes}>
                      {r.notes || 'Không có ghi chú thêm.'}
                    </p>
                    {r.volume && (
                      <div className="mt-2">
                        <span className="text-xs bg-emerald-100 text-[#0f5238] font-black px-2.5 py-1 rounded-full">
                          Mô hình khuyên dùng: {r.volume <= 7 ? '11FFG-60' : r.volume <= 10 ? '11FFG-100' : r.volume <= 15 ? '11FFG-120' : '11FFG-160'}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    <select
                      value={r.status}
                      onChange={(e) => updateStatus(r.id, e.target.value as any)}
                      className={`text-xs md:text-sm font-bold uppercase rounded-lg p-2 focus:ring-0 focus:border-transparent text-center cursor-pointer ${
                        r.status === 'called'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'processing'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800 animate-pulse'
                      }`}
                    >
                      <option value="new">🔴 Mới gửi</option>
                      <option value="processing">🟡 Đang gọi</option>
                      <option value="called">🟢 Đã tư vấn</option>
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => deleteRequest(r.id)}
                        className="p-2 text-on-surface-variant hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xóa yêu cầu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
