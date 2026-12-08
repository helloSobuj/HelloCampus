export type Locale = 'en' | 'bn'

export interface ScaffoldMessages {
  languageName: string
  heading: string
  description: string
  loading: string
  loadError: string
  pageMissing: string
}

export const messages: Record<Locale, ScaffoldMessages> = {
  en: {
    languageName: 'English',
    heading: 'Demo scaffold',
    description: 'This preview uses sample data.',
    loading: 'Loading the demo…',
    loadError: 'The demo could not load. Refresh the page to try again.',
    pageMissing: 'Page unavailable',
  },
  bn: {
    languageName: 'বাংলা',
    heading: 'ডেমোর প্রাথমিক সংস্করণ',
    description: 'এই প্রিভিউতে নমুনা তথ্য ব্যবহার করা হয়েছে।',
    loading: 'ডেমো লোড হচ্ছে…',
    loadError: 'ডেমো লোড হয়নি। আবার চেষ্টা করতে পৃষ্ঠাটি রিফ্রেশ করুন।',
    pageMissing: 'পৃষ্ঠাটি পাওয়া যায়নি',
  },
}
