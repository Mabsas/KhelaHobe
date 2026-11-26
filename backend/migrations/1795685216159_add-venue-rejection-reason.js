
export const up = (pgm) => {
  pgm.addColumn("venues", {
    rejection_reason: {
      type: "text"
    }
  });
};

export const down = (pgm) => {
  pgm.dropColumn("venues", "rejection_reason");
};
