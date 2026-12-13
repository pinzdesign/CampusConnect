BEGIN;

-- Database access
GRANT CONNECT ON DATABASE campusconnect
TO campusconnect_app;

-- Schema access
GRANT USAGE ON SCHEMA public
TO campusconnect_app;

-- Reference data: read-only
GRANT SELECT ON
    institutions,
    educations,
    institution_educations
TO campusconnect_app;

-- User accounts
GRANT SELECT, INSERT, UPDATE ON
    users
TO campusconnect_app;

-- Posts and comments
GRANT SELECT, INSERT, UPDATE, DELETE ON
    posts,
    comments
TO campusconnect_app;

-- Likes
GRANT SELECT, INSERT, DELETE ON
    post_likes,
    comment_likes
TO campusconnect_app;

-- Identity sequences required by the core application
GRANT USAGE ON SEQUENCE
    users_id_seq,
    posts_id_seq,
    comments_id_seq
TO campusconnect_app;

-- Private conversations and messages
GRANT SELECT, INSERT ON
    conversations,
    conversation_members,
    messages
TO campusconnect_app;

-- Identity sequences required by messaging
GRANT USAGE ON SEQUENCE
    conversations_id_seq,
    messages_id_seq
TO campusconnect_app;

COMMIT;