/**
 * Add owner-level game catalogues.
 */
exports.up = (pgm) => {
  // Add the Owner reference.
  pgm.addColumn("games", {
    owner_id: {
      type: "bigint",
      notNull: true,
      references: "users(id)",
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
  });

  // Remove global uniqueness of game names.
  pgm.dropConstraint("games", "games_name_key");

  // Game names must be unique only within the same Owner.
  pgm.addConstraint("games", "games_owner_id_name_unique", {
    unique: ["owner_id", "name"],
  });
};

exports.down = (pgm) => {
  pgm.dropConstraint("games", "games_owner_id_name_unique");
  pgm.dropColumn("games", "owner_id");

  pgm.addConstraint("games", "games_name_key", {
    unique: "name",
  });
};