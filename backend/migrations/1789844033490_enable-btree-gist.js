export const up = (pgm) => {
    pgm.createExtension("btree_gist", {
        ifNotExists: true
    });
};

export const down = (pgm) => {
    pgm.dropExtension("btree_gist", {
        ifExists: true
    });
};