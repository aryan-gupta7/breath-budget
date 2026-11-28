/** Source registry (spec 5.1): every constant and action cites ids from here. */
export interface SourceDef {
  label: string;
  url: string;
}

export const SOURCES = {
  'S-OM-AQ': {
    label: 'Open-Meteo Air Quality API (CAMS, about 45 km)',
    url: 'https://open-meteo.com/en/docs/air-quality-api',
  },
  'S-IES': {
    label: 'IES Arthapedia: National Air Quality Index (breakpoints, 16 h rule)',
    url: 'https://ies.gov.in/arthapedia/concept/national-air-quality-index',
  },
  'S-MOHFW': {
    label: 'NCDC/MoHFW Health Advisory on Air Pollution 2024',
    url: 'https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf',
  },
  'S-GOEL': {
    label: 'Goel et al. 2015, Atmos. Environ. 123: on-road PM2.5 exposure in Delhi',
    url: 'https://urbanemissions.info/wp-content/uploads/docs/2015-12-AE-Delhi-On-Road-Exposures.pdf',
  },
  'S-EFH': {
    label: 'US EPA Exposure Factors Handbook (2011), ch. 6 Inhalation rates',
    url: 'https://www.epa.gov/sites/production/files/2015-09/documents/efh-chapter06.pdf',
  },
  'S-CONTAM': {
    label: 'Liao et al. 2019, IJERPH 16(8):1391 (indoor filter, Delhi household simulation)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106',
  },
  'S-NAZAROFF': {
    label: 'Nazaroff 2004, Indoor particle dynamics, Indoor Air 14(S7)',
    url: 'https://escholarship.org/uc/item/7sq4x34d',
  },
  'S-ALLEN': {
    label: 'Allen et al. 2012, MESA Air infiltration factor, EHP 120(6)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3385439/',
  },
  'S-EBRAHIM': {
    label: 'Ebrahimifakhar et al. 2024, meta-analysis of field portable air cleaner studies',
    url: 'https://impact.ornl.gov/en/publications/a-systematic-review-and-meta-analysis-of-field-studies-of-portabl/',
  },
  'S-CHEEK': {
    label: 'Cheek et al. 2021, Portable air purification review, Sci Total Environ 766',
    url: 'https://doi.org/10.1016/j.scitotenv.2020.142585',
  },
  'S-SHAUGH': {
    label: 'Shaughnessy and Sextro 2006, What is an effective portable air cleaning device?',
    url: 'https://doi.org/10.1080/15459620600580129',
  },
  'S-STROM': {
    label: 'Strom-Tejsen et al. 2016, bedroom air quality and sleep, Indoor Air 26(5)',
    url: 'https://doi.org/10.1111/ina.12254',
  },
  'S-CEPEDA': {
    label: 'Cepeda et al. 2017, Lancet Public Health 2(1): pollution by mode of transport',
    url: 'https://doi.org/10.1016/S2468-2667(16)30021-4',
  },
  'S-CHENZHAO': {
    label: 'Chen and Zhao 2011, Atmos Environ 45: indoor/outdoor ratio and penetration',
    url: 'https://ui.adsabs.harvard.edu/abs/2011AtmEn..45..275C/abstract',
  },
  'S-KLEPEIS': {
    label: 'Klepeis et al. 2001, NHAPS time-activity survey',
    url: 'https://pubmed.ncbi.nlm.nih.gov/11477521/',
  },
  'S-PURHOME': {
    label: 'Real-world purifier CADR 66-90% of rated',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9610078/',
  },
  'S-ENERGYSTAR': {
    label: 'ENERGY STAR: at least 4.8 air changes per hour',
    url: 'https://energystar.gov/products/ask-the-experts/how-choose-room-air-cleaner',
  },
  'S-EPAAC': {
    label: 'EPA Guide to Air Cleaners in the Home',
    url: 'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home',
  },
  'S-UCD': {
    label: 'UC Davis WCEC Corsi-Rosenthal case study',
    url: 'https://energy.ucdavis.edu/wp-content/uploads/Case-Study_DIY-Portable-Air-Cleaners-083121.pdf',
  },
  'S-CHERRIE': {
    label: 'Cherrie et al. 2018, consumer masks total inward leakage, OEM 75',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5969371',
  },
  'S-N95TIL': {
    label: 'N95 total inward leakage about 27-32% (setting unconfirmed)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9904893/table/tab7',
  },
  'S-MEDANTA': {
    label: 'Hospital guidance on masks for children (secondary)',
    url: 'https://www.medanta.org/patient-education-blog/protecting-your-childs-lungs-from-air-pollution-a-parents-preventive-health-guide',
  },
  'S-SHEN': {
    label: 'Shen et al. 2018, LPG stove emissions',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7362386',
  },
  'S-UTKARSH': {
    label: 'Induction vs chulha: kitchen PM2.5 field measurements',
    url: 'https://k-utkarsh.github.io/pdf/stoves_paper.pdf',
  },
  'S-MARSHALL': {
    label: 'Rural India RCT: LPG and chimney kitchen PM2.5',
    url: 'https://depts.washington.edu/airqual/Marshall_152.pdf',
  },
  'S-GHGP': {
    label: 'India GHG Program road transport emission factors',
    url: 'https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf',
  },
  'S-TERI': {
    label:
      'TERI per-passenger emissions, Delhi modes (link dead on 28 Nov 2026; values via search summary)',
    url: 'https://teriin.org/sites/default/transport/Per_passenger_emission_in_Delhi_Different_Modes.pdf',
  },
  'S-CEA': {
    label: 'CEA CO2 baseline database v20: 0.727 t/MWh',
    url: 'https://www.saurenergy.com/solar-energy-news/ceas-co2-baseline-database-impact-of-re-on-indian-grid-emissions-intensity',
  },
  'S-FUEL': {
    label: 'Delhi petrol, LPG and tariff reports (2026)',
    url: 'https://www.businesstoday.in/india/story/lpg-cng-png-prices-today-october-21-check-latest-rates-in-delhi-mumbai-kolkata-other-cities-562661-2026-10-21',
  },
  'S-COIL': {
    label: 'Mosquito coil PM2.5 chamber study (order of magnitude)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1241646',
  },
  'S-WHO': {
    label: 'WHO 2021 air quality guidelines',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK574591/table/ch3.tab26/',
  },
  'S-VYAS': {
    label: 'Vyas, Srivastav and Spears 2016, purifier experiment in Delhi',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5158316/',
  },
} as const satisfies Record<string, SourceDef>;

export type SourceId = keyof typeof SOURCES;
