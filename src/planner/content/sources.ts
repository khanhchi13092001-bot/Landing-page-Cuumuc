/**
 * Danh mục nguồn. Mọi URL dưới đây lấy từ kết quả tìm kiếm giới hạn trong tên miền của chính tổ chức
 * (không suy đoán đường dẫn). `date` chỉ ghi khi xác định được; '' = chưa xác định.
 * Hai PDF của Bộ Y tế nằm trên máy chủ tệp mà trang vnpa.moh.gov.vn dẫn tới; đã mở và đọc toàn văn.
 * Khi hướng dẫn thay đổi: sửa nội dung ở content/*.ts rồi cập nhật CHECKED.
 */
export const CHECKED = '2027-01-02';

export interface Source { org: string; title: string; url: string; date: string; note?: string; rank: number }

const s = (rank: number, org: string, title: string, url: string, date = '', note?: string): Source => ({ rank, org, title, url, date, note });

const ODS = 'NIH Office of Dietary Supplements';
const ods = (title: string, slug: string) => s(7, ODS, `${title} – Fact Sheet for Health Professionals`, `https://ods.od.nih.gov/factsheets/${slug}-HealthProfessional/`);

export const SOURCES = {
  moh1139: s(1, 'Bộ Y tế Việt Nam', 'Quyết định 1139/QĐ-BYT – Hướng dẫn quốc gia các dịch vụ chăm sóc SKSS: Chăm sóc trước khi có thai và trước khi sinh', 'https://i2.ex-cdn.com/vnpa.moh.gov.vn/files/f1/2026/05/QD-1139-Tai-lieu-huong-dan-cham-soc-SKSS.pdf', '23/04/2026', 'Đã đọc toàn văn bản ký. Văn bản trong nước, ưu tiên khi có khác biệt với nguồn nước ngoài.'),
  moh2818: s(1, 'Bộ Y tế Việt Nam', 'Quyết định 2818/QĐ-BYT – Hướng dẫn chuyên môn kỹ thuật sàng lọc, chẩn đoán, điều trị trước sinh và sơ sinh', 'https://i2.ex-cdn.com/vnpa.moh.gov.vn/files/f1/2026/09/Quyet-dinh-2818.pdf', '07/09/2026', 'Đã đọc toàn văn bản ký. Thay thế Quyết định 1807/QĐ-BYT (2020).'),
  cdcPregVax: s(2, 'CDC', 'Guidelines for Vaccinating Pregnant Women', 'https://www.cdc.gov/vaccines-pregnancy/hcp/vaccination-guidelines/index.html'),
  cdcAdult: s(2, 'CDC', 'Adult Immunization Schedule by Age', 'https://www.cdc.gov/vaccines/hcp/imz-schedules/adult-age.html', 'Phụ lục cập nhật 02/07/2025'),
  cdcSpacing: s(2, 'CDC', 'Timing and Spacing of Immunobiologics', 'https://www.cdc.gov/vaccines/hcp/imz-best-practices/timing-spacing-immunobiologics.html'),
  cdcHpv: s(2, 'CDC Pink Book', 'Chapter 11: Human Papillomavirus', 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-11-human-papillomavirus.html'),
  cdcHpvAdult: s(2, 'CDC / ACIP', 'HPV Vaccination for Adults: Updated Recommendations of the ACIP', 'https://www.cdc.gov/mmwr/volumes/68/wr/mm6832a3.htm', '2019'),
  cdcVaricella: s(2, 'CDC Pink Book', 'Chapter 22: Varicella', 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-22-varicella.html'),
  cdcRubella: s(2, 'CDC', 'Rubella Vaccine Recommendations', 'https://www.cdc.gov/rubella/hcp/vaccine-considerations/index.html'),
  cdcMumps: s(2, 'CDC Pink Book', 'Chapter 15: Mumps', 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-15-mumps.html'),
  cdcHepB: s(2, 'CDC Pink Book', 'Chapter 10: Hepatitis B', 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-10-hepatitis-b.html'),
  cdcHepBTest: s(2, 'CDC', 'Screening and Testing for Hepatitis B Virus Infection: CDC Recommendations', 'https://www.cdc.gov/mmwr/volumes/72/rr/rr7201a1.htm', '2023'),
  cdcFolic: s(2, 'CDC', 'Folic Acid: Facts for Clinicians', 'https://www.cdc.gov/folic-acid/hcp/clinical-overview/index.html'),
  cdcPregScreen: s(2, 'CDC', 'Screening and Testing for HIV, Viral Hepatitis, STD & Tuberculosis in Pregnancy', 'https://www.cdc.gov/pregnancy-hiv-std-tb-hepatitis/php/screening/index.html'),
  cdcWarning: s(2, 'CDC Hear Her', 'Urgent Maternal Warning Signs and Symptoms', 'https://www.cdc.gov/hearher/maternal-warning-signs/index.html'),
  cdcSleep: s(2, 'CDC', 'About Sleep', 'https://www.cdc.gov/sleep/about/index.html'),
  cdcToxo: s(2, 'CDC', 'Preventing Toxoplasmosis', 'https://www.cdc.gov/toxoplasmosis/prevention/index.html'),
  whoActivity: s(3, 'WHO', 'Physical activity – Fact sheet', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'),
  whoInfertility: s(3, 'WHO', 'Infertility – Fact sheet', 'https://www.who.int/news-room/fact-sheets/detail/infertility'),
  whoAnc: s(3, 'WHO', 'New guidelines on antenatal care for a positive pregnancy experience', 'https://www.who.int/news/item/07-11-2016-new-guidelines-on-antenatal-care-for-a-positive-pregnancy-experience', '07/11/2016'),
  whoIron: s(3, 'WHO eLENA', 'Daily iron and folic acid supplementation during pregnancy', 'https://www.who.int/tools/elena/interventions/daily-iron-pregnancy'),
  acogPre: s(4, 'ACOG / ASRM', 'Committee Opinion No. 762: Prepregnancy Counseling', 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2019/01/prepregnancy-counseling', '01/2019, tái khẳng định 2024'),
  acogHemo: s(4, 'ACOG', 'Practice Advisory: Hemoglobinopathies in Pregnancy', 'https://www.acog.org/clinical/clinical-guidance/practice-advisory/articles/2022/08/hemoglobinopathies-in-pregnancy', '08/2022'),
  acogThyroid: s(4, 'ACOG', 'Practice Bulletin No. 223: Thyroid Disease in Pregnancy', 'https://www.acog.org/clinical/clinical-guidance/practice-bulletin/articles/2020/06/thyroid-disease-in-pregnancy', '06/2020'),
  acogFab: s(4, 'ACOG', 'FAQ: Fertility Awareness-Based Methods of Family Planning', 'https://www.acog.org/womens-health/faqs/fertility-awareness-based-methods-of-family-planning'),
  acogAub: s(4, 'ACOG', 'FAQ: Abnormal Uterine Bleeding', 'https://www.acog.org/womens-health/faqs/abnormal-uterine-bleeding'),
  acogVulvo: s(4, 'ACOG', 'FAQ: Vulvovaginal Health', 'https://www.acog.org/womens-health/faqs/vulvovaginal-health'),
  acogVaginitis: s(4, 'ACOG', 'FAQ: Vaginitis', 'https://www.acog.org/womens-health/faqs/vaginitis'),
  acogResp: s(4, 'ACOG', '2026–27 Respiratory Virus Season Immunization Recommendations', 'https://www.acog.org/news/news-releases/2026/09/acog-releases-2026-27-respiratory-virus-season-immunization-recommendations', '09/2026'),
  acogImm: s(4, 'ACOG', 'Updated Guidance on Maternal Immunizations', 'https://www.acog.org/news/news-releases/2026/02/acog-releases-updated-guidance-maternal-immunizations', '02/2026'),
  asrmNatural: s(5, 'ASRM', 'Optimizing natural fertility: a committee opinion', 'https://www.asrm.org/practice-guidance/practice-committee-documents/optimizing-natural-fertility-a-committee-opinion-2021/', '2022'),
  asrmEval: s(5, 'ASRM', 'Fertility evaluation of infertile women: a committee opinion', 'https://www.asrm.org/practice-guidance/practice-committee-documents/fertility-evaluation-of-infertile-women-a-committee-opinion-2026/', '2026'),
  asrmMale1: s(5, 'AUA / ASRM', 'Diagnosis and treatment of infertility in men – guideline part I', 'https://www.asrm.org/practice-guidance/practice-committee-documents/diagnosis-and-treatment-of-infertility-in-men-auaasrm-guideline-part-i-2020/', '2020, bổ sung 2024'),
  asrmMale2: s(5, 'AUA / ASRM', 'Diagnosis and treatment of infertility in men – guideline part II', 'https://www.asrm.org/practice-guidance/practice-committee-documents/diagnosis-and-treatment-of-infertility-in-men-aua-asrm-guideline-part2/', '2020, bổ sung 2024'),
  asrmTobacco: s(5, 'ASRM', 'Tobacco or marijuana use and infertility: a committee opinion', 'https://www.asrm.org/practice-guidance/practice-committee-documents/tobacco-or-marijuana-use/', '2024'),
  nhsPlan: s(6, 'NHS', 'Planning your pregnancy', 'https://www.nhs.uk/pregnancy/trying-for-a-baby/planning-your-pregnancy/'),
  nhsSemen: s(6, 'NHS – Newcastle Hospitals', 'Semen analysis', 'https://www.newcastle-hospitals.nhs.uk/services/fertility-treatment/semen-analysis/'),
  nhsLowSperm: s(6, 'NHS – Bacon Road Medical Centre', 'Low sperm count', 'https://www.baconroadmedicalcentre.nhs.uk/conditions/low-sperm-count/'),
  odsFolate: ods('Folate', 'Folate'),
  odsIron: ods('Iron', 'Iron'),
  odsVitD: ods('Vitamin D', 'VitaminD'),
  odsIodine: ods('Iodine', 'Iodine'),
  odsOmega: ods('Omega-3 Fatty Acids', 'Omega3FattyAcids'),
  odsCalcium: ods('Calcium', 'Calcium'),
  odsB12: ods('Vitamin B12', 'VitaminB12'),
  odsCholine: ods('Choline', 'Choline'),
  odsVitA: ods('Vitamin A and Carotenoids', 'VitaminA'),
  odsZinc: ods('Zinc', 'Zinc'),
  odsSelenium: ods('Selenium', 'Selenium'),
  odsVitC: ods('Vitamin C', 'VitaminC'),
  odsVitE: ods('Vitamin E', 'VitaminE'),
  odsPreg: ods('Dietary Supplements and Life Stages: Pregnancy', 'Pregnancy'),
  nccihQ10: s(8, 'NIH NCCIH', 'Coenzyme Q10', 'https://www.nccih.nih.gov/health/coenzyme-q10'),
  nciHpv: s(8, 'National Cancer Institute', 'Human Papillomavirus (HPV) Vaccine – Fact Sheet', 'https://www.cancer.gov/about-cancer/causes-prevention/risk/infectious-agents/hpv-vaccine-fact-sheet'),
  fdaFish: s(8, 'FDA / EPA', 'Advice about Eating Fish', 'https://www.fda.gov/food/consumers/advice-about-eating-fish'),
  cochrane: s(8, 'Cochrane', 'Antioxidants for male subfertility (de Ligny và cs.)', 'https://www.cochrane.org/evidence/CD007411_antioxidants-male-subfertility', '2022'),
  fazst: s(8, 'JAMA / NICHD', 'FAZST: Folic Acid and Zinc Supplementation in Men – Randomized Clinical Trial', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6990807/', '2020'),
  whoSemen: s(8, 'Life (bài tổng quan về cẩm nang WHO 2021)', 'The Sixth Edition of the WHO Manual for Human Semen Analysis: A Critical Review and SWOT Analysis', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8706130/', '2021'),
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;
