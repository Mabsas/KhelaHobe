export const up = (pgm) => {
  // Fail safely instead of silently changing data if legacy rows already
  // contain names that differ only by case or surrounding whitespace.
  pgm.sql(`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM activities
        GROUP BY category_id, LOWER(BTRIM(name))
        HAVING COUNT(*) > 1
      ) THEN
        RAISE EXCEPTION
          'Cannot add case-insensitive activity uniqueness: duplicate activity names exist within a category';
      END IF;
    END
    $$;

    CREATE UNIQUE INDEX activities_category_normalized_name_unique
      ON activities (category_id, LOWER(BTRIM(name)));
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP INDEX IF EXISTS activities_category_normalized_name_unique;
  `);
};
