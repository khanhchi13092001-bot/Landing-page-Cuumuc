import type { Evidence } from '../types';
import type { SourceId } from './sources';
import { CHECKED } from './sources';

export interface Article {
  id: string; title: string; en: string; topic: 'Tổng quan' | 'Vi chất' | 'Nam giới' | 'Vaccine' | 'Thụ thai & thai kỳ';
  evidence: Evidence; checked: string; lead: string; sections: [heading: string, body: string[]][]; nodeId: string; src: SourceId[];
}
const a = (id: string, title: string, en: string, topic: Article['topic'], evidence: Evidence, nodeId: string, src: SourceId[], lead: string, sections: Article['sections']): Article => ({ id, title, en, topic, evidence, nodeId, src, lead, sections, checked: CHECKED });

export const ARTICLES: Article[] = [
  a('preconception', 'Chăm sóc tiền thai kỳ', 'Preconception care', 'Tổng quan', 'guideline', 'b4', ['moh1139', 'acogPre', 'nhsPlan'],
    'Chăm sóc trước khi mang thai là tìm và xử trí những yếu tố có thể thay đổi được, trước khi chúng ảnh hưởng đến thai.', [
      ['Vì sao phải làm trước', ['Phần lớn cơ quan của thai bắt đầu hình thành trong vài tuần đầu (organogenesis), thường trước lần khám thai đầu tiên. Bệnh nền chưa kiểm soát, thuốc không phù hợp, thiếu folate hay chưa miễn dịch rubella đều dễ xử trí hơn khi chưa có thai.', 'Ý kiến đồng thuận 762 của ACOG và ASRM khuyên tư vấn cho mọi người có ý định mang thai và lặp lại theo thời gian, vì sức khỏe thay đổi.']],
      ['Buổi khám gồm những gì', ['Tiền sử bệnh, sản khoa, gia đình; thuốc và thực phẩm chức năng; tiêm chủng; nhiễm trùng lây qua đường tình dục; dinh dưỡng, cân nặng; thuốc lá, rượu, chất kích thích; sức khỏe tâm thần và an toàn trong gia đình.', 'Hướng dẫn quốc gia 2026 của Bộ Y tế (QĐ 1139) có phần riêng về chăm sóc trước khi có thai, trong đó có công thức máu để tầm soát thiếu máu, thiếu sắt và thalassemia, cùng bổ sung sắt và axit folic trước khi có thai.']],
      ['Điều nên mang về sau buổi khám', ['Một danh sách ngắn: cần tiêm gì, uống gì, xét nghiệm gì, và khi nào có thể ngừng tránh thai. Bộ Y tế còn nêu: giữ BMI 18,5–24, dùng muối i-ốt, tẩy giun 1–2 lần mỗi năm, tiêm phòng uốn ván và khám phụ khoa hằng năm. Không có bài kiểm tra nào “chứng nhận” đủ điều kiện mang thai; bác sĩ đánh giá tổng thể.']],
    ]),
  a('folic-acid', 'Axit folic', 'Folic acid', 'Vi chất', 'guideline', 'b1.nutri.folic', ['cdcFolic', 'moh1139', 'odsFolate', 'acogPre', 'nhsPlan'],
    '400 mcg mỗi ngày, bắt đầu trước khi có thai, là việc bổ sung có bằng chứng mạnh nhất trong toàn bộ kế hoạch.', [
      ['Cơ chế', ['Folate (vitamin B9) cần cho tổng hợp DNA. Ống thần kinh (neural tube), tiền thân của não và tủy sống, đóng trong khoảng 4 tuần đầu sau thụ thai. Thiếu folate giai đoạn này làm tăng nguy cơ nứt đốt sống (spina bifida) và vô sọ (anencephaly).']],
      ['Dùng như thế nào', ['CDC: 400 mcg mỗi ngày cho mọi người có khả năng mang thai, ít nhất 1 tháng trước khi có thai. Bộ Y tế Việt Nam 2026: 400–800 mcg/ngày, ít nhất 3 tháng trước khi có thai. NHS: tiếp tục đến hết tuần 12.', 'Hai mốc 1 tháng và 3 tháng không mâu thuẫn. Bắt đầu từ tháng 01/2027 đáp ứng cả hai.']],
      ['Khi nào cần liều khác', ['Từng mang thai bị dị tật ống thần kinh: CDC và Bộ Y tế nêu 4.000 mcg (4 mg)/ngày, theo chỉ định bác sĩ. NHS dùng liều 5 mg cho một số nhóm nguy cơ cao như béo phì, đái tháo đường, thalassemia hoặc dùng thuốc chống động kinh. Bằng chứng cho liều cao ở các nhóm này mỏng hơn nhiều so với liều 400 mcg, nên phải do bác sĩ quyết định.']],
      ['An toàn', ['Mức dung nạp tối đa từ viên bổ sung là 1.000 mcg/ngày cho người lớn khi không có chỉ định. Liều cao có thể che lấp thiếu máu do thiếu vitamin B12.']],
    ]),
  a('iron-deficiency', 'Thiếu sắt', 'Iron deficiency', 'Vi chất', 'guideline', 'b1.nutri.iron', ['moh1139', 'odsIron', 'whoIron', 'moh2818'],
    'Thiếu sắt và thiếu máu là hai khái niệm khác nhau, và tại Việt Nam cần nhớ thêm thalassemia.', [
      ['Ba tình huống dễ nhầm', ['Thiếu sắt chưa thiếu máu (iron deficiency without anemia): ferritin thấp, hemoglobin còn bình thường.', 'Thiếu máu thiếu sắt (iron deficiency anemia): cả hai cùng thấp, hồng cầu nhỏ nhược sắc.', 'Mang gen thalassemia: hồng cầu cũng nhỏ nhưng không do thiếu sắt. Uống sắt không giải quyết được nguyên nhân và có thể gây thừa nếu dùng kéo dài không kiểm soát.']],
      ['Khuyến nghị có gì', ['Bộ Y tế 2026 khuyến nghị sắt 30–60 mg/ngày cùng axit folic ít nhất 3 tháng trước khi có thai, hoặc viên đa vi chất có cả hai. Trong thai kỳ, WHO khuyến nghị 30–60 mg sắt nguyên tố cùng 400 mcg axit folic mỗi ngày.', 'Vì bạn chưa làm công thức máu, ứng dụng để mục sắt ở trạng thái “cần bác sĩ đánh giá” để liều được chọn theo kết quả của bạn.']],
      ['Hấp thu tốt hơn', ['Uống cùng vitamin C, cách xa trà, cà phê, sữa và viên canxi. Phân sẫm màu và táo bón là tác dụng phụ thường gặp. Viên sắt là một nguyên nhân ngộ độc nặng ở trẻ nhỏ, phải cất kỹ.']],
    ]),
  a('vitamin-d', 'Vitamin D', 'Vitamin D', 'Vi chất', 'moderate', 'b1.nutri.vitd', ['odsVitD', 'odsPreg'],
    'Cần thiết cho xương, nhưng không phải ai cũng cần xét nghiệm hay uống viên.', [
      ['Nhu cầu và nguồn', ['600 IU (15 mcg) mỗi ngày cho người lớn, kể cả khi mang thai. Ít thực phẩm tự nhiên giàu vitamin D ngoài cá béo; da tự tổng hợp khi có nắng.']],
      ['Đọc kết quả xét nghiệm', ['Xét nghiệm dùng là 25-hydroxyvitamin D [25(OH)D]. Theo tài liệu NIH dẫn, từ 50 nmol/L (20 ng/mL) là đủ cho phần lớn mọi người, dưới 30 nmol/L (12 ng/mL) có nguy cơ thiếu, trên 125 nmol/L (50 ng/mL) có thể gây hại. Bác sĩ diễn giải theo bối cảnh của bạn.']],
      ['Quá liều', ['Mức dung nạp tối đa 4.000 IU/ngày nếu không có theo dõi y tế. Quá liều kéo dài gây tăng canxi máu (hypercalcemia): buồn nôn, tiểu nhiều, sỏi thận, rối loạn nhịp tim.']],
    ]),
  a('iodine', 'I-ốt', 'Iodine', 'Vi chất', 'guideline', 'b1.nutri.iodine', ['odsIodine', 'odsPreg'],
    'Đủ i-ốt giúp tuyến giáp của mẹ hỗ trợ não bộ thai; thừa i-ốt cũng gây rối loạn tuyến giáp.', [
      ['Nhu cầu', ['150 mcg/ngày ở người lớn, 220 mcg khi mang thai, 290 mcg khi cho con bú. Tuyến giáp của thai chưa tự hoạt động trong những tuần đầu nên phụ thuộc hormone của mẹ.']],
      ['Nguồn thực tế', ['Muối i-ốt là nguồn quan trọng. Nhiều loại muối hồng, muối biển thủ công và một số nước mắm, hạt nêm không có i-ốt; hãy đọc nhãn. Hải sản, trứng, sữa bổ sung thêm.']],
      ['Khi có bệnh tuyến giáp', ['Cường giáp, Hashimoto, bướu nhân hoặc từng mổ tuyến giáp: hỏi bác sĩ trước khi dùng bất kỳ viên nào có i-ốt, kể cả viên tổng hợp. Mức dung nạp tối đa là 1.100 mcg/ngày; viên tảo bẹ có thể vượt mức này.']],
    ]),
  a('omega-3', 'Omega-3 và DHA', 'Omega-3 fatty acids', 'Vi chất', 'moderate', 'b1.nutri.dha', ['odsOmega', 'odsPreg', 'fdaFish'],
    'Ăn cá ít thủy ngân 2–3 bữa mỗi tuần là cách đơn giản nhất.', [
      ['Các loại omega-3', ['ALA có trong hạt lanh, hạt chia, óc chó. EPA và DHA có trong cá và tảo. Cơ thể chỉ chuyển một phần nhỏ ALA thành DHA.']],
      ['Khuyến nghị', ['NIH chưa đặt mức khuyến nghị chính thức cho DHA. Các chuyên gia gợi ý ít nhất 250 mg DHA + EPA mỗi ngày cho nữ tuổi sinh sản và thêm 100–200 mg DHA khi mang thai. FDA khuyên 226–340 g cá ít thủy ngân mỗi tuần khi mang thai hoặc cho con bú.']],
      ['Chọn cá và dầu cá', ['Tránh cá kiếm, cá mập, cá cờ, cá thu vua, cá ngừ mắt to. Với dầu cá, xem lượng DHA và EPA trên mỗi viên, không chỉ tổng dầu cá. Dầu gan cá chứa nhiều vitamin A dạng retinol, không phù hợp khi chuẩn bị mang thai.']],
    ]),
  a('male-fertility', 'Khả năng sinh sản nam', 'Male fertility', 'Nam giới', 'guideline', 'b2', ['asrmMale1', 'asrmMale2', 'asrmNatural', 'asrmTobacco', 'cochrane', 'fazst'],
    'Với nam giới khỏe mạnh, loại bỏ yếu tố gây hại có giá trị hơn uống vitamin sinh sản.', [
      ['Việc có tác động rõ', ['Không dùng testosterone hoặc steroid đồng hóa (anabolic steroids): chúng làm giảm hoặc ngừng sinh tinh. Bỏ thuốc lá, vape và chất kích thích; hạn chế rượu; giữ cân nặng khỏe mạnh; tránh nhiệt độ cao kéo dài vùng bìu.']],
      ['Sự thật về vitamin sinh sản', ['Hướng dẫn AUA/ASRM yêu cầu bác sĩ nói rõ rằng lợi ích của chất chống oxy hóa và vitamin trong vô sinh nam còn đáng ngờ. Cochrane 2022 tổng hợp được gợi ý có lợi nhưng độ chắc chắn rất thấp, và lợi ích biến mất khi loại các nghiên cứu có nguy cơ sai lệch cao.', 'Thử nghiệm FAZST trên 2.370 nam giới cho thấy kẽm và axit folic không cải thiện tỷ lệ sinh sống, lại tăng triệu chứng tiêu hóa.']],
      ['Khi nào đi khám', ['Sau 12 tháng chưa có thai (6 tháng nếu vợ từ 35 tuổi), hoặc sớm hơn nếu có bệnh tinh hoàn, từng hóa xạ trị, dùng testosterone, rối loạn cương hoặc xuất tinh.']],
    ]),
  a('sperm-health', 'Sức khỏe tinh trùng', 'Sperm health', 'Nam giới', 'moderate', 'b2.sperm', ['whoSemen', 'asrmMale1', 'nhsSemen', 'nhsLowSperm'],
    'Tinh dịch đồ là một bức ảnh tại một thời điểm, không phải điểm số khả năng làm cha.', [
      ['Các chỉ số', ['Giới hạn tham chiếu dưới theo WHO 2021: thể tích (volume) 1,4 mL; nồng độ (concentration) 16 triệu/mL; tổng di động (total motility) 42%; di động tiến tới (progressive motility) 30%; tỷ lệ sống (vitality) 54%; hình thái bình thường (normal morphology) 4%.', 'Đây là bách phân vị thứ 5 của nhóm nam giới có vợ thụ thai trong vòng 12 tháng. Cẩm nang WHO nhấn mạnh không dùng riêng các ngưỡng này để chẩn đoán vô sinh.']],
      ['Chuẩn bị lấy mẫu', ['Kiêng xuất tinh 2–7 ngày (một số phòng xét nghiệm yêu cầu hẹp hơn), không dùng gel bôi trơn, lấy trọn mẫu, giữ mẫu gần thân nhiệt và giao đúng giờ. Báo nếu gần đây bị sốt.']],
      ['Nếu kết quả bất thường', ['Thường cần làm lại vì dao động lớn giữa các lần. Khám nam khoa (andrology) thay vì tự mua thực phẩm chức năng.']],
    ]),
  a('hpv-vaccine', 'Vaccine HPV', 'HPV vaccine', 'Vaccine', 'guideline', 'b3.hpv', ['moh1139', 'cdcHpv', 'cdcAdult', 'cdcHpvAdult', 'nciHpv', 'cdcPregVax'],
    'Ba mũi trong 6 tháng, không phải vaccine sống, nhưng thời điểm mang thai sau mũi cuối vẫn nên hỏi bác sĩ.', [
      ['Gardasil 9 bảo vệ gì', ['Bảy type nguy cơ cao (16, 18, 31, 33, 45, 52, 58) và hai type gây mụn cóc sinh dục (6, 11). Có lợi cho cả nam và nữ. Không điều trị nhiễm đang có, và không thay thế tầm soát cổ tử cung.']],
      ['Lịch và khoảng cách', ['Người bắt đầu từ 15 tuổi: 3 mũi theo lịch 0, 1–2, 6 tháng. Tối thiểu 4 tuần giữa mũi 1 và 2, 12 tuần giữa mũi 2 và 3, 5 tháng giữa mũi 1 và 3. Trễ lịch thì tiêm tiếp.', 'CDC khuyến nghị thường quy đến hết 26 tuổi; từ 27 đến 45 tuổi là quyết định chung với bác sĩ (shared clinical decision-making). Nhóm tuổi 25–29 của hai bạn nằm ở cả hai phía ranh giới này.']],
      ['Liên quan đến mang thai', ['Không khuyến nghị tiêm trong thai kỳ. Có thai giữa chừng: hoãn mũi còn lại đến sau sinh. Lỡ tiêm khi chưa biết có thai: không cần can thiệp. CDC không đưa ra khoảng chờ sau mũi cuối.', 'Bộ Y tế Việt Nam có khuyến cáo khác: QĐ 1139/2026 xếp HPV vào nhóm nên tiêm trước khi có thai 1–3 tháng theo nhà sản xuất. Với mũi 3 giữa tháng 7, mốc thả bầu tháng 8 chưa đủ 1 tháng, nên cần hỏi bác sĩ.']],
    ]),
  a('mmr-vaccine', 'Vaccine MMR', 'MMR vaccine', 'Vaccine', 'guideline', 'b3.mmr', ['moh1139', 'cdcRubella', 'cdcPregVax', 'cdcAdult', 'cdcSpacing'],
    'Vaccine sống: phải xong trước khi mang thai và cần thời gian tránh thai sau tiêm.', [
      ['Ai cần', ['Người lớn không có bằng chứng miễn dịch (evidence of immunity). Bộ Y tế khuyến cáo cho phụ nữ tuổi sinh sản chưa từng tiêm. Một hoặc hai mũi tùy chỉ định.']],
      ['Bao lâu thì được mang thai', ['CDC: tránh mang thai 28 ngày sau tiêm. Bộ Y tế Việt Nam 2026: khoảng 1–3 tháng tùy vaccine, theo hướng dẫn nhà sản xuất. Ứng dụng hiển thị cả hai mốc; con số cuối cùng do cơ sở tiêm xác nhận.']],
      ['An toàn', ['Chống chỉ định khi mang thai, suy giảm miễn dịch nặng, phản vệ với gelatin hoặc neomycin. Không cần thử thai thường quy trước tiêm theo CDC, nhưng phải hỏi khả năng có thai. Nếu lỡ có thai trong thời gian chờ, hãy gặp bác sĩ; đây không phải lý do để chấm dứt thai kỳ.', 'Người nhà tiêm MMR không gây nguy hiểm cho người mang thai sống cùng.']],
    ]),
  a('varicella-vaccine', 'Vaccine thủy đậu', 'Varicella vaccine', 'Vaccine', 'guideline', 'b3.var', ['cdcVaricella', 'cdcAdult', 'cdcPregVax', 'moh1139'],
    'Từng mắc thủy đậu theo lời kể là một manh mối tốt, chưa phải kết luận.', [
      ['Bằng chứng miễn dịch', ['CDC chấp nhận: giấy tờ 2 mũi vaccine, xét nghiệm có kháng thể, hoặc tiền sử thủy đậu hay zona được nhân viên y tế xác nhận. Nếu chỉ nhớ mang máng, bác sĩ có thể chỉ định Varicella IgG.']],
      ['Lịch tiêm cho người lớn', ['2 mũi cách nhau 4–8 tuần. Người vợ cần tránh thai 1 tháng sau mỗi mũi theo CDC; cơ sở tiêm tại Việt Nam có thể tư vấn lâu hơn.', 'Tiêm cùng ngày với MMR được; nếu khác ngày phải cách nhau ít nhất 28 ngày.']],
      ['Vì sao quan trọng', ['Thủy đậu khi mang thai dễ gây viêm phổi ở mẹ, và một tỷ lệ nhỏ thai bị hội chứng thủy đậu bẩm sinh. Người chưa miễn dịch tiếp xúc với thủy đậu khi có thai cần gọi bác sĩ ngay vì có biện pháp dự phòng sau phơi nhiễm.']],
    ]),
  a('hepatitis-b', 'Viêm gan B', 'Hepatitis B', 'Vaccine', 'guideline', 'b3.hepb', ['cdcHepB', 'cdcHepBTest', 'cdcPregScreen'],
    'Đã tiêm đủ thì không cần tiêm lại, nhưng mỗi thai kỳ vẫn cần xét nghiệm HBsAg.', [
      ['Ba xét nghiệm', ['HBsAg: có đang nhiễm virus không. Anti-HBs: có kháng thể bảo vệ không. Anti-HBc: từng tiếp xúc virus chưa. Người có miễn dịch do vaccine thường có anti-HBs dương tính và anti-HBc âm tính.']],
      ['Có cần tiêm nhắc', ['CDC không khuyến nghị tiêm nhắc hay kiểm tra kháng thể định kỳ cho người có miễn dịch bình thường đã tiêm đủ. Ngoại lệ gồm người lọc máu và một số trường hợp phơi nhiễm đặc biệt.']],
      ['Khi mang thai', ['HBsAg được làm trong mỗi thai kỳ dù đã tiêm. Nếu mẹ nhiễm virus, trẻ được tiêm vaccine và globulin miễn dịch ngay sau sinh, giúp giảm mạnh nguy cơ lây.']],
    ]),
  a('rubella', 'Rubella và thai kỳ', 'Rubella', 'Vaccine', 'guideline', 'b3.mmr.wife', ['cdcRubella', 'moh1139', 'cdcPregVax'],
    'Bệnh nhẹ ở người lớn nhưng có thể gây dị tật nặng cho thai.', [
      ['Hội chứng rubella bẩm sinh', ['Congenital rubella syndrome gồm điếc, đục thủy tinh thể, dị tật tim, chậm phát triển. Nguy cơ cao nhất khi mẹ nhiễm trong 3 tháng đầu. Không có thuốc điều trị đặc hiệu, nên phòng bệnh trước thai kỳ là cách duy nhất chắc chắn.']],
      ['Kiểm tra miễn dịch', ['Rubella IgG dương tính là bằng chứng miễn dịch. Âm tính hoặc không rõ ràng (equivocal) được xem như chưa miễn dịch. Nếu đã có giấy tờ tiêm vaccine chứa rubella, thường không cần xét nghiệm.']],
      ['Nếu đã có thai mà chưa miễn dịch', ['Không tiêm trong thai kỳ. Tránh tiếp xúc người sốt phát ban, báo bác sĩ khi nghi phơi nhiễm, và tiêm MMR ngay sau sinh; cho con bú không phải lý do trì hoãn.']],
    ]),
  a('fertility-awareness', 'Nhận biết thời điểm thụ thai', 'Fertility awareness', 'Thụ thai & thai kỳ', 'guideline', 'b7', ['asrmNatural', 'acogFab', 'asrmEval', 'whoInfertility'],
    'Cửa sổ thụ thai dài 6 ngày. Quan hệ mỗi 1–2 ngày trong giai đoạn đó là đủ.', [
      ['Cửa sổ thụ thai', ['ASRM định nghĩa fertile window là 6 ngày kết thúc vào ngày rụng trứng (ovulation). Khả năng cao nhất trong 2 ngày trước rụng trứng. Quan hệ 2–3 lần mỗi tuần đều đặn cho kết quả gần tương đương việc canh ngày.']],
      ['Các dấu hiệu', ['Dịch nhầy trong, trơn báo hiệu sắp rụng trứng. Que LH dương tính: rụng trứng trong khoảng 24–48 giờ. Thân nhiệt cơ bản (basal body temperature) tăng là đã rụng trứng. Tính theo lịch chỉ là ước lượng.']],
      ['Khi nào cần hỗ trợ', ['Dưới 35 tuổi: sau 12 tháng. Từ 35 tuổi: sau 6 tháng. Khám ngay nếu chu kỳ dưới 25 hoặc trên 35 ngày, mất kinh, nghi bệnh ống dẫn trứng hoặc lạc nội mạc, sảy thai liên tiếp, hoặc chồng có yếu tố nguy cơ.']],
    ]),
  a('first-trimester', 'Ba tháng đầu thai kỳ', 'First trimester', 'Thụ thai & thai kỳ', 'guideline', 'b9.tri', ['moh1139', 'moh2818', 'whoAnc', 'cdcWarning', 'cdcPregScreen'],
    'Khám sớm, không bỏ lỡ mốc 11 tuần – 13 tuần 6 ngày, và nhớ dấu hiệu phải đi cấp cứu.', [
      ['Lịch khám', ['Hướng dẫn 2026 của Bộ Y tế: lần đầu sau trễ kinh 2–3 tuần, lần hai ở 11 tuần – 13 tuần 6 ngày, khuyến cáo 6–8 lần khám trong thai kỳ, tối thiểu 4. WHO khuyến nghị 8 lần tiếp xúc, lần đầu trong 12 tuần đầu.']],
      ['Sàng lọc', ['QĐ 2818 (09/2026): sàng lọc thalassemia bằng công thức máu, càng sớm càng tốt và trước 21 tuần, và xét nghiệm người chồng khi vợ có nguy cơ cao; siêu âm đo khoảng sáng sau gáy (nuchal translucency) và xét nghiệm sinh hóa ở 11 tuần – 13 tuần 6 ngày; NIPT từ khoảng tuần 10.', 'Kết quả sàng lọc nguy cơ cao chưa phải chẩn đoán. Cần tư vấn và xét nghiệm chẩn đoán như sinh thiết gai nhau hoặc chọc ối.']],
      ['Khi nào đi cấp cứu', ['Ra máu, đau bụng dữ dội, ngất, sốt từ 38°C, đau đầu dữ dội, khó thở, đau ngực, nôn không ăn uống được, sưng đau một chân, ý nghĩ tự làm hại bản thân. Gọi 115 hoặc đến bệnh viện gần nhất.']],
    ]),
];
export const ARTICLE = new Map(ARTICLES.map((x) => [x.id, x]));
