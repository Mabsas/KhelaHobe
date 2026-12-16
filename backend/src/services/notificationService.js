import pool from "../db/pool.js";

const getUserNotifications = async (userId) => {
  const result = await pool.query(
    `
      SELECT
        id,
        type,
        title,
        message,
        related_entity_type AS "relatedEntityType",
        related_entity_id AS "relatedEntityId",
        is_read AS "isRead",
        created_at AS "createdAt"
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC
      LIMIT 100
    `,
    [userId]
  );

  const unreadResult = await pool.query(
    `
      SELECT COUNT(*)::int AS count
      FROM notifications
      WHERE user_id = $1
        AND is_read = FALSE
    `,
    [userId]
  );

  return {
    notifications: result.rows,
    unreadCount: unreadResult.rows[0].count
  };
};

const markNotificationAsRead = async ({ userId, notificationId }) => {
  const result = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = $1
        AND user_id = $2
      RETURNING id, is_read AS "isRead"
    `,
    [notificationId, userId]
  );

  if (result.rows.length === 0) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

const markAllNotificationsAsRead = async (userId) => {
  const result = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE user_id = $1
        AND is_read = FALSE
    `,
    [userId]
  );

  return { updatedCount: result.rowCount };
};

export {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
};
