/*
  # Add Dutch translations for age ranges

  1. Changes
    - Add `label_nl` column to `age_ranges` table
    - Populate Dutch translations for all age ranges
  
  2. Translations
    - "From X years" → "Vanaf X jaar"
*/

-- Add label_nl column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'age_ranges' AND column_name = 'label_nl'
  ) THEN
    ALTER TABLE age_ranges ADD COLUMN label_nl text;
  END IF;
END $$;

-- Update all age ranges with Dutch translations
UPDATE age_ranges SET label_nl = 'Vanaf 0,5 jaar' WHERE label = 'From 0.5 years';
UPDATE age_ranges SET label_nl = 'Vanaf 1,5 jaar' WHERE label = 'From 1.5 years';
UPDATE age_ranges SET label_nl = 'Vanaf 2 jaar' WHERE label = 'From 2 years';
UPDATE age_ranges SET label_nl = 'Vanaf 3 jaar' WHERE label = 'From 3 years';
UPDATE age_ranges SET label_nl = 'Vanaf 4 jaar' WHERE label = 'From 4 years';
UPDATE age_ranges SET label_nl = 'Vanaf 5 jaar' WHERE label = 'From 5 years';
UPDATE age_ranges SET label_nl = 'Vanaf 6 jaar' WHERE label = 'From 6 years';
UPDATE age_ranges SET label_nl = 'Vanaf 7 jaar' WHERE label = 'From 7 years';
UPDATE age_ranges SET label_nl = 'Vanaf 8 jaar' WHERE label = 'From 8 years';
UPDATE age_ranges SET label_nl = 'Vanaf 9 jaar' WHERE label = 'From 9 years';
UPDATE age_ranges SET label_nl = 'Vanaf 10 jaar' WHERE label = 'From 10 years';
UPDATE age_ranges SET label_nl = 'Vanaf 11 jaar' WHERE label = 'From 11 years';
UPDATE age_ranges SET label_nl = 'Vanaf 12 jaar' WHERE label = 'From 12 years';
UPDATE age_ranges SET label_nl = 'Vanaf 13 jaar' WHERE label = 'From 13 years';
UPDATE age_ranges SET label_nl = 'Vanaf 14 jaar' WHERE label = 'From 14 years';
UPDATE age_ranges SET label_nl = 'Vanaf 16 jaar' WHERE label = 'From 16 years';
UPDATE age_ranges SET label_nl = 'Vanaf 18 jaar' WHERE label = 'From 18 years';
