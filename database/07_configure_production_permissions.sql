BEGIN;

GRANT CONNECT ON DATABASE postgres
TO campusconnect_app;

GRANT USAGE ON SCHEMA public
TO campusconnect_app;

GRANT SELECT ON
    institutions,
    educations,
    institution_educations
TO campusconnect_app;

GRANT SELECT, INSERT, UPDATE ON
    users
TO campusconnect_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON
    posts,
    comments
TO campusconnect_app;

GRANT SELECT, INSERT, DELETE ON
    post_likes,
    comment_likes
TO campusconnect_app;

GRANT USAGE ON SEQUENCE
    users_id_seq,
    posts_id_seq,
    comments_id_seq
TO campusconnect_app;

COMMIT;