export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export type Language = 'ja' | 'en';
export type Theme = 'light' | 'dark';

export interface SlideElement {
  type: 'title' | 'subtitle' | 'body' | 'bullet';
  content: string;
  originalText?: string;
}

export interface SlideData {
  title: string;
  elements: SlideElement[];
  notes?: string;
  layoutSuggestion?: 'Title Slide' | 'Title and Content' | 'Two Content' | 'Section Header';
}

export interface PresentationData {
  topic: string;
  slides: SlideData[];
}