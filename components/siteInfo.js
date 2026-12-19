export const SITE_URL = 'https://lexora-consultant.vercel.app';
export const firmContact = {
  name: 'Lexora Advocates & Consultants',
  phone: '+91 73049 16240',
  telephone: '+917304916240',
  email: 'lexoraconsultants@gmail.com',
  streetAddress: '56, Opposite of Kumbhalkar College, Ganeshpeth',
  city: 'Nagpur',
  postalCode: '440018',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=56%2C+Opposite+Kumbhalkar+College%2C+Ganeshpeth%2C+Nagpur+440018',
};

export const firmSchema = {
  '@context': 'https://schema.org',
  '@type': 'LegalService',
  '@id': SITE_URL + '/#firm',
  name: firmContact.name,
  url: SITE_URL,
  logo: SITE_URL + '/home/img/logo-black.png',
  telephone: firmContact.telephone,
  email: firmContact.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: firmContact.streetAddress,
    addressLocality: firmContact.city,
    addressRegion: 'Maharashtra',
    postalCode: firmContact.postalCode,
    addressCountry: 'IN',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'general enquiries',
    telephone: firmContact.telephone,
    email: firmContact.email,
  },
  sameAs: [
    'https://www.instagram.com/lexora_adv/',
    'https://in.linkedin.com/in/lexora-advocates-and-consultants',
  ],
};
