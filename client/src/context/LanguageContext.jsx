import React, { createContext, useState, useContext } from 'react';

const translations = {
  en: {
    explore: 'Explore', resale: 'Resale', dashboard: 'Dashboard', host: 'Host', validate: 'Validate',
    login: 'Login', signup: 'Sign Up', logout: 'Logout',
    about: 'About', highlights: 'Highlights', thingsToKnow: 'Things to know', more: 'More',
    selectSeats: 'Select your seats', booked: 'Booked', price: 'Price', date: 'Date', seats: 'Seats',
    venueLocation: '📍 Venue Location', directions: 'Directions →',
    faq: 'Frequently asked questions', terms: 'Terms and Conditions',
    getTicket: 'Get Ticket', processing: 'Processing...', soldOut: 'Sold Out', selectSeat: 'Select a seat to continue',
    free: 'Free', left: 'left',
    duration: 'Duration 3 Hours', ageEntry: 'Entry allowed for all ages', kidFriendly: 'Kid friendly',
    ticketAge: 'Ticket needed for ages 2 and above', seatingArrangement: 'Seating Arrangement Seated',
    whyStandout: 'Why this event stands out', whatExperience: "What you'll experience",
    standoutDesc: 'Fire meets flair — this is a blockbuster you simply cannot miss!',
    experienceDesc: 'Electric atmosphere, stunning performances, and memories for a lifetime.',
    carbonFootprint: 'Carbon Footprint', estimatedCO2: 'Estimated CO₂ emission for this trip',
    goGreen: '🚌 Take public transport to reduce emissions by 60%',
    crowdDensity: 'Crowd Density Heatmap', emailSent: '📧 Ticket sent to your email!',
    antiScalping: 'Anti-Scalping Policy', priceCapMsg: 'Resale price cannot exceed 1.5× original price',
    myDashboard: 'My Dashboard', hostEvent: 'Host an Event', notifications: 'Notifications',
    performers: 'Performers', layout: 'Layout',
    stadium: 'Stadium', indoorRoom: 'Indoor Room', outdoor: 'Outdoor',
    seatedEvent: 'This is a seated event', backToLayout: '← Back to Layout Overview', backToStadium: '← Back to Stadium Map',
    selectedSeats: 'Selected Seats', totalPrice: 'Total Price',
    parkingFaq: 'Q: Is parking available?', parkingAns: 'A: Yes, paid parking is available near the venue.',
    refundFaq: 'Q: Are tickets refundable?', refundAns: 'A: Tickets are non-refundable unless the event is cancelled.',
    termsText: 'Please carry a valid ID proof. The organizers hold the right to refuse entry. Outside food and beverages are not allowed inside the venue.',
  },
  hi: {
    explore: 'खोजें', resale: 'पुनर्विक्रय', dashboard: 'डैशबोर्ड', host: 'आयोजन', validate: 'सत्यापन',
    login: 'लॉगिन', signup: 'साइन अप', logout: 'लॉगआउट',
    about: 'इवेंट के बारे में', highlights: 'मुख्य आकर्षण', thingsToKnow: 'जानने योग्य बातें', more: 'और जानें',
    selectSeats: 'अपनी सीट चुनें', booked: 'बुक', price: 'कीमत', date: 'तारीख', seats: 'सीटें',
    venueLocation: '📍 स्थान', directions: 'रास्ता →',
    faq: 'अक्सर पूछे जाने वाले प्रश्न', terms: 'नियम और शर्तें',
    getTicket: 'टिकट प्राप्त करें', processing: 'प्रक्रिया हो रही है...', soldOut: 'बिक चुका है', selectSeat: 'जारी रखने के लिए सीट चुनें',
    free: 'मुफ़्त', left: 'बाकी',
    duration: 'अवधि 3 घंटे', ageEntry: 'सभी उम्र के लिए प्रवेश', kidFriendly: 'बच्चों के अनुकूल',
    ticketAge: '2 साल से ऊपर के लिए टिकट आवश्यक', seatingArrangement: 'बैठक व्यवस्था',
    whyStandout: 'यह इवेंट क्यों खास है', whatExperience: 'आप क्या अनुभव करेंगे',
    standoutDesc: 'जोश और जुनून — एक ब्लॉकबस्टर जिसे आप मिस नहीं कर सकते!',
    experienceDesc: 'शानदार माहौल, अद्भुत प्रदर्शन, और जीवन भर की यादें।',
    carbonFootprint: 'कार्बन फुटप्रिंट', estimatedCO2: 'इस यात्रा के लिए अनुमानित CO₂ उत्सर्जन',
    goGreen: '🚌 उत्सर्जन 60% कम करने के लिए सार्वजनिक परिवहन लें',
    crowdDensity: 'भीड़ घनत्व हीटमैप', emailSent: '📧 टिकट आपके ईमेल पर भेजा गया!',
    antiScalping: 'कालाबाज़ारी विरोधी नीति', priceCapMsg: 'पुनर्विक्रय मूल्य मूल कीमत के 1.5 गुना से अधिक नहीं हो सकता',
    myDashboard: 'मेरा डैशबोर्ड', hostEvent: 'इवेंट बनाएं', notifications: 'सूचनाएं',
    performers: 'कलाकार', layout: 'लेआउट',
    stadium: 'स्टेडियम', indoorRoom: 'इनडोर कमरा', outdoor: 'आउटडोर',
    seatedEvent: 'यह एक सीटिंग इवेंट है', backToLayout: '← लेआउट पर वापस', backToStadium: '← स्टेडियम मैप पर वापस',
    selectedSeats: 'चयनित सीटें', totalPrice: 'कुल कीमत',
    parkingFaq: 'प्रश्न: क्या पार्किंग उपलब्ध है?', parkingAns: 'उत्तर: हाँ, स्थान के पास सशुल्क पार्किंग उपलब्ध है।',
    refundFaq: 'प्रश्न: क्या टिकट वापसी योग्य हैं?', refundAns: 'उत्तर: इवेंट रद्द होने तक टिकट वापसी योग्य नहीं हैं।',
    termsText: 'कृपया एक वैध पहचान पत्र साथ लाएं। आयोजकों के पास प्रवेश अस्वीकार करने का अधिकार है।',
  }
};

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('en');
  const t = (key) => translations[lang]?.[key] || translations.en[key] || key;
  const toggleLang = () => setLang(prev => prev === 'en' ? 'hi' : 'en');
  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => useContext(LanguageContext);
