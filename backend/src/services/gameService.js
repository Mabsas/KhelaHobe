
import pool from "../db/pool.js";


const createGame = async (ownerId, { name, description }) => {
  const result = await pool.query(
    `
      INSERT INTO games (
        owner_id,
        name,
        description
      )
      VALUES ($1, $2, $3)
      RETURNING
        id,
        owner_id,
        name,
        description,
        created_at,
        updated_at
    `,
    [
      ownerId,
      name.trim(),
      description?.trim() || null
    ]
  );

  return result.rows[0];
};


const getGames = async (ownerId) => {
  const result = await pool.query(
    `
      SELECT
        id,
        owner_id,
        name,
        description,
        created_at,
        updated_at
      FROM games
      WHERE owner_id = $1
      ORDER BY name ASC, id ASC
    `,
    [ownerId]
  );

  return result.rows;
};


const getGameById = async (ownerId, gameId) => {
  const result = await pool.query(
    `
      SELECT
        id,
        owner_id,
        name,
        description,
        created_at,
        updated_at
      FROM games
      WHERE id = $1 AND owner_id = $2
    `,
    [gameId, ownerId]
  );

  if (result.rows.length === 0) {
    const error = new Error("Game not found.");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};


const updateGame = async (ownerId, gameId, data) => {
  const currentGame = await getGameById(ownerId, gameId);

  const name =
    data.name !== undefined
      ? data.name.trim()
      : currentGame.name;

  const description =
    data.description !== undefined
      ? (data.description === null ? null : data.description.trim() || null)
      : currentGame.description;

  const result = await pool.query(
    `
      UPDATE games
      SET
        name = $1,
        description = $2,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND owner_id = $4
      RETURNING
        id,
        owner_id,
        name,
        description,
        created_at,
        updated_at
    `,
    [name, description, gameId, ownerId]
  );

  return result.rows[0];
};


const deleteGame = async (ownerId, gameId) => {
  const game = await getGameById(ownerId, gameId);

  const assignmentResult = await pool.query(
    `
      SELECT 1
      FROM resource_games
      WHERE game_id = $1
      LIMIT 1
    `,
    [gameId]
  );

  if (assignmentResult.rows.length > 0) {
    const error = new Error(
      "This Game is assigned to one or more Resources. Remove its assignments before deleting it."
    );
    error.statusCode = 409;
    throw error;
  }

  await pool.query(
    `
      DELETE FROM games
      WHERE id = $1 AND owner_id = $2
    `,
    [gameId, ownerId]
  );

  return game;
};


export {
  createGame,
  getGames,
  getGameById,
  updateGame,
  deleteGame
};
