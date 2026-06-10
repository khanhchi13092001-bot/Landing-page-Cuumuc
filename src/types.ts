export interface ModelSpec {
  id: string;
  name: string;
  volume: number; // m³
  capacityMin: number; // m³/ngày
  capacityMax: number; // m³/ngày
  outputMin: number; // m³/ngày
  outputMax: number; // m³/ngày
  powerInstalled: number; // kw
  powerOperating: number; // kw
  diameter: number; // m
  height: number; // m
  footprint: number; // m²
}

export interface WasteTypeConfig {
  id: string;
  name: string;
  iconName: string;
  density: number; // kg/m³
  averageMoisture: number; // %
  conversionRate: number; // output ratio from raw waste wet volume to dry organic fertilizer
  fertilizerPrice: number; // VND/kg unit price of organic fertilizer
  treatmentSavings: number; // VND per m³ saved from alternative disposal/penalties
  description: string;
}

export interface ContactRequest {
  id: string;
  fullName: string;
  phone: string;
  farmName: string;
  wasteType: string;
  volume: number;
  notes: string;
  timestamp: string;
  status: 'new' | 'processing' | 'called';
  assignedModel?: string;
}
