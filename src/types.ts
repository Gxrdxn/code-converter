export interface ComplexityInfo {
  time: string;
  space: string;
}

export interface ConversionResponse {
  pythonCode: string;
  explanation: string;
  complexity: ComplexityInfo;
  differences: string[];
  pythonTips: string[];
}

export interface SavedTranslation {
  id: string;
  sourceLanguage: string;
  sourceCode: string;
  pythonCode: string;
  timestamp: number;
}
