import { Product } from '../types';

export function getTranslatedProduct(product: Product, language: 'en' | 'nl' | 'de' | 'fr' | 'es'): Product {
  if (language === 'nl') {
    return {
      ...product,
      name: product.name_nl || product.name,
      description: product.description_nl || product.description,
      theme: product.theme_nl || product.theme,
    };
  }
  if (language === 'de') {
    return {
      ...product,
      name: product.name_de || product.name,
      description: product.description_de || product.description,
      theme: product.theme_de || product.theme,
    };
  }
  if (language === 'fr') {
    return {
      ...product,
      name: product.name_fr || product.name,
      description: product.description_fr || product.description,
      theme: product.theme_fr || product.theme,
    };
  }
  if (language === 'es') {
    return {
      ...product,
      name: product.name_es || product.name,
      description: product.description_es || product.description,
      theme: product.theme_es || product.theme,
    };
  }
  return product;
}

export function getTranslatedProductName(product: Product, language: 'en' | 'nl' | 'de' | 'fr' | 'es'): string {
  if (language === 'nl' && product.name_nl) return product.name_nl;
  if (language === 'de' && product.name_de) return product.name_de;
  if (language === 'fr' && product.name_fr) return product.name_fr;
  if (language === 'es' && product.name_es) return product.name_es;
  return product.name;
}

export function getTranslatedProductDescription(product: Product, language: 'en' | 'nl' | 'de' | 'fr' | 'es'): string | null | undefined {
  if (language === 'nl' && product.description_nl) return product.description_nl;
  if (language === 'de' && product.description_de) return product.description_de;
  if (language === 'fr' && product.description_fr) return product.description_fr;
  if (language === 'es' && product.description_es) return product.description_es;
  return product.description;
}

export function getTranslatedProductTheme(product: Product, language: 'en' | 'nl' | 'de' | 'fr' | 'es'): string {
  if (language === 'nl' && product.theme_nl) return product.theme_nl;
  if (language === 'de' && product.theme_de) return product.theme_de;
  if (language === 'fr' && product.theme_fr) return product.theme_fr;
  if (language === 'es' && product.theme_es) return product.theme_es;
  return product.theme;
}
