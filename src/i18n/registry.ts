import { mergeTranslations } from './merge';
import { homeTranslations } from './home';
import { dashboardTranslations } from './dashboard';
import { checkoutTranslations } from './checkout';
import { commonTranslations } from './common';
import { authTranslations } from './auth';
import { productTranslations } from './product';
import { cartTranslations } from './cart';
import { pagesTranslations } from './pages';
import { contactTranslations } from './contact';
import { promoterTranslations } from './promoter';
import { adminTranslations } from './admin';
import { legalTranslations } from './legal';

export const allTranslations = mergeTranslations(
  homeTranslations,
  dashboardTranslations,
  checkoutTranslations,
  commonTranslations,
  authTranslations,
  productTranslations,
  cartTranslations,
  pagesTranslations,
  contactTranslations,
  promoterTranslations,
  adminTranslations,
  legalTranslations,
);

export type TranslationKey = keyof typeof allTranslations.en;
