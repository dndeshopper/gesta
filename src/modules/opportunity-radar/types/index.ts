export type Profession =
  | "interior-designer"
  | "architetto"
  | "impresa-edile"
  | "agenzia-marketing"
  | "commercialista"
  | "consulente"
  | "fotovoltaico"
  | "domotica"
  | "immobiliare"
  | "altro";

export type OpportunityStatus =
  | "nuova"
  | "visualizzata"
  | "salvata"
  | "contattata"
  | "ignorata"
  | "convertita";

export type BestClient = {
  id: string;
  nome: string;
  settore: string;
  valoreProgetto: string;
  note: string;
};

export type RadarProfile = {
  profession: Profession | null;
  specializations: string[];
  idealClientDescription: string;
  bestClients: BestClient[];
  onboardingCompleted: boolean;
  idealProfileSummary: string;
};

export type Opportunity = {
  id: string;
  nome: string;
  categoria: string;
  score: number;
  budgetStimato: number;
  compatibilita: number;
  stato: OpportunityStatus;
  createdAt: string;
  aiAnalysis: string[];
  whyNow: string[];
  email?: string;
  telefono?: string;
  note?: string;
  /** true = dati demo, mai presentati come reali */
  isDemo?: boolean;
  dataSource?: DataSourceMeta;
};

export type RadarLearningEvent = {
  opportunityId: string;
  action:
    | "viewed"
    | "saved"
    | "ignored"
    | "added_to_crm"
    | "converted"
    | "contacted";
  at: string;
};

export type RadarFilters = {
  search: string;
  categoria: string;
  compatibilitaMin: number;
  scoreMin: number;
  budgetMin: number;
  stato: string;
  dataDa: string;
};

export type RadarStats = {
  foundToday: number;
  highPriority: number;
  totalBudget: number;
  avgConversion: number;
};

export type RadarInsight = {
  title: string;
  body: string;
  recommendation: string;
};

/** Metadati obbligatori per trasparenza dati */
export type DataSourceMeta = {
  updatedAt: string;
  source: string;
  reliability: "alta" | "media" | "bassa";
  listingsAnalyzed: number;
  isEstimate?: boolean;
  estimateDisclaimer?: string;
};

export type RealEstateSearchParams = {
  /** Singola città (legacy) */
  zona?: string;
  /** Una o più città in tutta Italia */
  citta?: string[];
  tipo?: string;
  prezzoMin?: number;
  prezzoMax?: number;
  superficieMin?: number;
};

export type RealEstateListing = {
  id: string;
  title: string;
  address: string;
  zone: string;
  price: number;
  pricePerSqm: number;
  surfaceSqm: number;
  propertyType: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  /** Solo se calcolato da confronto reale tra annunci verificati */
  comparisonNote?: string;
  /** Campi opzionali da API verificata — mai inventati */
  description?: string;
  imageUrls?: string[];
  furnished?: boolean | null;
  daysOnMarket?: number | null;
  yearBuilt?: number | null;
  condition?: string;
  /** Nome venditore privato (se disponibile dalla fonte) */
  sellerName?: string;
  /** Telefono venditore privato verificato */
  sellerPhone?: string;
  /** URN annuncio Subito per recupero contatto */
  adUrn?: string;
};

export type InteriorDesignValuationEstimate = {
  perceivedValueIncrease: string | null;
  commercialAppeal: string | null;
  photoAppeal: string | null;
  saleVelocity: string | null;
  disclaimer: string;
  isEstimate: true;
};

export type InteriorDesignSuggestions = {
  recommendedStyle: string | null;
  priorityInterventions: string[];
  colorPalette: string[];
  materials: string[];
  lighting: string[];
  investmentLevel: string | null;
};

export type InteriorDesignAnalysis = {
  designPotentialScore: number | null;
  homeStagingScore: number | null;
  commercialOpportunityScore: number | null;
  commercialPriority: "alta" | "media" | "bassa" | null;
  aestheticSummary: string | null;
  photoAnalysisPerformed: boolean;
  scoreBasedOn: "foto-verificate" | "metadati-annuncio" | "non-disponibile";
  scoreRationale: string[];
  valuationEstimate: InteriorDesignValuationEstimate | null;
  designSuggestions: InteriorDesignSuggestions | null;
  sellableServices: string[];
};

export type InteriorDesignProperty = RealEstateListing & {
  analysis: InteriorDesignAnalysis;
};

export type InteriorDesignRadarResult = {
  available: boolean;
  message?: string;
  properties: InteriorDesignProperty[];
  meta: DataSourceMeta | null;
};

export type InteriorDesignSearchParams = RealEstateSearchParams & {
  minDesignScore?: number;
  analyzePhotos?: boolean;
};

export type RealEstateMarketReport = {
  zone: string;
  avgPricePerSqm: number | null;
  listingsCount: number;
  demandSupplyNote: string | null;
  trendNote: string | null;
  investmentOpportunities: string[];
  meta: DataSourceMeta;
};

export type RealEstateRadarResult = {
  available: boolean;
  message?: string;
  listings: RealEstateListing[];
  marketReport: RealEstateMarketReport | null;
  meta: DataSourceMeta | null;
};
