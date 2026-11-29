
/**
 * Remove PER_SLOT pricing.
 * KhelaHobe Resources will use PER_HOUR pricing only.
 */

exports.up = (pgm) => {
  // 1. Convert existing PER_SLOT Resources to PER_HOUR.
  pgm.sql(`
    UPDATE resources
    SET pricing_type = 'PER_HOUR'
    WHERE pricing_type = 'PER_SLOT';
  `);

  // 2. Remove the old pricing constraint.
  pgm.dropConstraint(
    "resources",
    "resources_pricing_type_valid"
  );

  // 3. Allow only PER_HOUR pricing.
  pgm.addConstraint(
    "resources",
    "resources_pricing_type_valid",
    {
      check: "pricing_type = 'PER_HOUR'"
    }
  );
};

exports.down = (pgm) => {
  // Restore the previous constraint.
  // Existing Resources remain PER_HOUR.
  pgm.dropConstraint(
    "resources",
    "resources_pricing_type_valid"
  );

  pgm.addConstraint(
    "resources",
    "resources_pricing_type_valid",
    {
      check: "pricing_type IN ('PER_SLOT', 'PER_HOUR')"
    }
  );
};
