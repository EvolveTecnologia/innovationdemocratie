export type PartnerCategory = 'lab' | 'academic' | 'financial' | 'network';

export interface PartnerItem {
  id: string;
  name: string;
  logo: string;
  url: string;
  category: PartnerCategory;
  country: string;
  roleFr: string;
  roleEn: string;
}

export const OFFICIAL_PARTNERS: PartnerItem[] = [
  {
    id: 'afd',
    name: 'Agence Française de Développement (AFD)',
    logo: '/partners/afd.png',
    url: 'https://www.afd.fr/en',
    category: 'financial',
    country: 'France',
    roleFr: 'Partenaire financier principal',
    roleEn: 'Principal financial partner',
  },
  {
    id: 'wits',
    name: 'University of the Witwatersrand (Wits)',
    logo: '/partners/wits.jpg',
    url: 'https://www.wits.ac.za/',
    category: 'academic',
    country: 'Afrique du Sud',
    roleFr: 'Siège institutionnel & campus hôte',
    roleEn: 'Institutional headquarters & host campus',
  },
  {
    id: 'ugb',
    name: 'Université Gaston Berger',
    logo: '/partners/ugb.jpg',
    url: 'https://www.ugb.sn/',
    category: 'academic',
    country: 'Sénégal',
    roleFr: 'Laboratoire académique Afrique de l’Ouest',
    roleEn: 'West Africa academic lab',
  },
  {
    id: 'auf',
    name: 'Agence Universitaire de la Francophonie (AUF)',
    logo: '/partners/auf.jpg',
    url: 'https://www.auf.org/',
    category: 'network',
    country: 'International',
    roleFr: 'Réseau universitaire francophone',
    roleEn: 'Francophone university network',
  },
  {
    id: 'goree-institute',
    name: 'Gorée Institute',
    logo: '/partners/goree-institute.jpg',
    url: 'https://goreeinstitut.org/',
    category: 'lab',
    country: 'Sénégal',
    roleFr: 'Laboratoire démocratie & paix',
    roleEn: 'Democracy & peace laboratory',
  },
  {
    id: '16neto',
    name: '16Neto',
    logo: '/partners/16neto.jpg',
    url: 'https://16neto.com/fr/',
    category: 'lab',
    country: 'Cameroun',
    roleFr: 'Espace culturel & innovation civique',
    roleEn: 'Cultural hub & civic innovation',
  },
  {
    id: 'inades-formation',
    name: 'Inades-Formation',
    logo: '/partners/inades-formation.jpg',
    url: 'https://www.inadesformation.net/',
    category: 'lab',
    country: 'Côte d’Ivoire',
    roleFr: 'Laboratoire Ouest-Méditerranée',
    roleEn: 'West-Mediterranean laboratory',
  },
  {
    id: 'okwelians',
    name: 'The Okwelians',
    logo: '/partners/okwelians.jpg',
    url: 'https://www.theokwelians.com/',
    category: 'lab',
    country: 'Cameroun',
    roleFr: 'Laboratoire Afrique Centrale',
    roleEn: 'Central Africa laboratory',
  },
  {
    id: 'ird',
    name: 'Institut de Recherche pour le Développement (IRD)',
    logo: '/partners/ird.jpg',
    url: 'https://www.ird.fr/',
    category: 'academic',
    country: 'France / International',
    roleFr: 'Partenaire de recherche scientifique',
    roleEn: 'Scientific research partner',
  },
  {
    id: 'jma',
    name: "Je m'engage pour l'Afrique (JMA)",
    logo: '/partners/je-mengage-pour-lafrique.jpg',
    url: 'https://www.jemengagepourlafrique.org/',
    category: 'network',
    country: 'France / Afrique',
    roleFr: 'Laboratoire diaspora & politiques publiques',
    roleEn: 'Diaspora & public policy laboratory',
  },
  {
    id: 'ahmed-kathrada-foundation',
    name: 'Ahmed Kathrada Foundation',
    logo: '/partners/ahmed-kathrada-foundation.jpg',
    url: 'https://www.kathradafoundation.org/',
    category: 'lab',
    country: 'Afrique du Sud',
    roleFr: 'Fondation citoyenne & droits humains',
    roleEn: 'Civic foundation & human rights',
  },
  {
    id: 'casa',
    name: 'Centre for Asian Studies in Africa (CASA)',
    logo: '/partners/casa.jpg',
    url: 'https://www.up.ac.za/centre-for-asian-studies-in-africa',
    category: 'academic',
    country: 'Afrique du Sud',
    roleFr: 'Centre de recherche — University of Pretoria',
    roleEn: 'Research center — University of Pretoria',
  },
  {
    id: 'ucm',
    name: 'Université Catholique de Madagascar (UCM)',
    logo: '/partners/ucm.jpg',
    url: 'https://www.ucm.mg/',
    category: 'academic',
    country: 'Madagascar',
    roleFr: 'Laboratoire Océan Indien',
    roleEn: 'Indian Ocean laboratory',
  },
  {
    id: 'icj-kenya',
    name: 'ICJ Kenya',
    logo: '/partners/icj-kenya.jpg',
    url: 'https://icj-kenya.org/',
    category: 'lab',
    country: 'Kenya',
    roleFr: 'Laboratoire Afrique Orientale & justice',
    roleEn: 'East Africa & justice laboratory',
  },
  {
    id: 'kaleidoscopio',
    name: 'Kaleidoscopio',
    logo: '/partners/kaleidoscopio.jpg',
    url: 'https://kaleidoscopio.co.mz/en/',
    category: 'lab',
    country: 'Mozambique',
    roleFr: 'Recherche en politiques publiques & culture',
    roleEn: 'Research in public policy & culture',
  },
  {
    id: 'wiser',
    name: 'WiSER (Wits Institute for Social & Economic Research)',
    logo: '/partners/wiser.jpg',
    url: 'https://wiser.wits.ac.za/',
    category: 'academic',
    country: 'Afrique du Sud',
    roleFr: 'Institut de recherche sociale & économique',
    roleEn: 'Social & economic research institute',
  },
];

export const filterPartnersByCategory = (
  partners: PartnerItem[],
  category: 'all' | PartnerCategory
): PartnerItem[] => {
  if (category === 'all') return partners;
  return partners.filter((p) => p.category === category);
};

export const countPartnersByCategory = (partners: PartnerItem[]): Record<'all' | PartnerCategory, number> => {
  return partners.reduce(
    (acc, p) => {
      acc.all += 1;
      acc[p.category] += 1;
      return acc;
    },
    { all: 0, lab: 0, academic: 0, financial: 0, network: 0 }
  );
};
