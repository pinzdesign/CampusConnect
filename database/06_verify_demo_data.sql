-- Recounts ALL entries in database

SELECT 'institutions' AS table_name,
       COUNT(*) AS records FROM institutions
UNION ALL
SELECT 'educations', COUNT(*) FROM educations
UNION ALL
SELECT 'institution_educations', COUNT(*)
FROM institution_educations
UNION ALL
SELECT 'users', COUNT(*) FROM users
UNION ALL
SELECT 'posts', COUNT(*) FROM posts
UNION ALL
SELECT 'comments', COUNT(*) FROM comments
UNION ALL
SELECT 'post_likes', COUNT(*) FROM post_likes
UNION ALL
SELECT 'comment_likes', COUNT(*) FROM comment_likes
UNION ALL
SELECT 'conversations', COUNT(*) FROM conversations
UNION ALL
SELECT 'conversation_members', COUNT(*)
FROM conversation_members
UNION ALL
SELECT 'messages', COUNT(*) FROM messages;