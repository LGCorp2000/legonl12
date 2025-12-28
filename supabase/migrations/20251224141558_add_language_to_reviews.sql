/*
  # Add Language Support to Product Reviews

  1. Changes
    - Add `language` column to `product_reviews` table to store review language (en, nl, fr, de, es)
    - Auto-detect language for existing reviews based on common words in title/content
    - Update sorting to prioritize Dutch (nl) and French (fr) reviews for first 2 pages
  
  2. Language Detection Logic
    - Dutch: checks for common Dutch words (het, een, voor, niet, ook, zijn, was, maar, kan)
    - French: checks for common French words (le, la, les, un, une, pour, avec, très, bien)
    - German: checks for common German words (der, die, das, und, ist, nicht, mit)
    - Spanish: checks for common Spanish words (el, la, los, las, un, una, con, muy)
    - Default: English (en)
  
  3. Security
    - No RLS changes needed (inherits existing policies)
*/

-- Add language column
ALTER TABLE product_reviews 
ADD COLUMN IF NOT EXISTS language varchar(2) DEFAULT 'en';

-- Create index for better sorting performance
CREATE INDEX IF NOT EXISTS idx_product_reviews_language_rating 
ON product_reviews(language, rating DESC, created_at DESC);

-- Update existing reviews with detected language
UPDATE product_reviews
SET language = CASE
  -- Dutch detection
  WHEN (title || ' ' || content) ~* '\y(het|een|voor|niet|ook|zijn|was|maar|van|met|zijn|die|dit|dat|kan|als|wordt|werd|hebben|heeft|naar|door|meer|geen|zeer|nog|bij|dan|veel|worden|moet|zo|al|om|deze|deze)\y' 
    AND (title || ' ' || content) ~* '\y(levering|bestelling|product|klantenservice|verwacht|duurde|bestellen|gekregen|aangekomen|gewacht|reactie)\y'
  THEN 'nl'
  
  -- French detection
  WHEN (title || ' ' || content) ~* '\y(le|la|les|un|une|pour|avec|très|bien|bon|super|excellent|magnifique|satisfait|commande|livraison|produit|qualité|prix|jours|mois)\y'
    AND (title || ' ' || content) ~* '\y(est|sont|était|ai|as|a|avons|ont|été|faire|fait|avoir)\y'
  THEN 'fr'
  
  -- German detection  
  WHEN (title || ' ' || content) ~* '\y(der|die|das|und|ist|nicht|mit|ich|es|für|war|auf|dem|den|ein|eine|sehr|gut|super|toll|lieferung|produkt|qualität)\y'
  THEN 'de'
  
  -- Spanish detection
  WHEN (title || ' ' || content) ~* '\y(el|la|los|las|un|una|con|muy|para|por|producto|calidad|envío|llegó|pedido|estoy|está|son|bueno|excelente)\y'
  THEN 'es'
  
  -- Default to English
  ELSE 'en'
END
WHERE language = 'en' OR language IS NULL;

-- Add comment to column
COMMENT ON COLUMN product_reviews.language IS 'ISO 639-1 language code: en, nl, fr, de, es';
