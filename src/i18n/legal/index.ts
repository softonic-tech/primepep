import { mergeTranslations } from '../merge';
import { termsTranslations } from './terms';
import { privacyTranslations } from './privacy';
import { refundTranslations } from './refund';
import { legalPageTranslations } from './legal';
import { shippingTranslations } from './shipping';
import { standardsTranslations } from './standards';
import { rewardsTermsTranslations } from './rewardsTerms';

export const legalTranslations = mergeTranslations(
  termsTranslations,
  privacyTranslations,
  refundTranslations,
  legalPageTranslations,
  shippingTranslations,
  standardsTranslations,
  rewardsTermsTranslations,
);
