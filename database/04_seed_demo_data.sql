-- CampusConnect
-- 04_seed_demo_data.sql
-- Development and examination data only. Data will most deifintely change in following tests etc.
-- WARNING: Replaces all existing users and social content. 

BEGIN;

-- ============================================
-- 1. CLEAN EXISTING DEMO DATA
-- ============================================

TRUNCATE TABLE
    messages,
    conversation_members,
    conversations,
    comment_likes,
    post_likes,
    comments,
    posts,
    users
RESTART IDENTITY;

-- Institutions, educations and educational
-- communities are preserved.


-- ============================================
-- 2. USERS (10 records)
-- ============================================

-- Demo password for all users: CampusDemo123!
-- Password stored as a bcrypt hash, cost 12.

INSERT INTO users (
    id,
    name,
    email,
    password_hash,
    institution_education_id,
    created_at,
    updated_at
)
OVERRIDING SYSTEM VALUE
SELECT
    s.id,
    s.name,
    s.email,
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOl96fkx4XL5yTPYIEVuy.oKauO9SYLKO',
    ie.id,
    now() - INTERVAL '30 days',
    now() - INTERVAL '30 days'
FROM (
    VALUES
        (1, 'Mikkel Jensen', 'mikkel@example.com',
            'UCL', 'Computer Science'),

        (2, 'Emma Nielsen', 'emma@example.com',
            'UCL', 'Computer Science'),

        (3, 'Oliver Hansen', 'oliver@example.com',
            'UCL', 'Computer Science'),

        (4, 'Sofie Andersen', 'sofie@example.com',
            'UCL', 'Computer Science'),

        (5, 'Lucas Pedersen', 'lucas@example.com',
            'UCL', 'Software Development'),

        (6, 'Freja Larsen', 'freja@example.com',
            'UCL', 'Software Development'),

        (7, 'Noah Rasmussen', 'noah@example.com',
            'KEA', 'Computer Science'),

        (8, 'Clara Madsen', 'clara@example.com',
            'KEA', 'Computer Science'),

        (9, 'William Kristensen', 'william@example.com',
            'KEA', 'Software Development'),

        (10, 'Laura Sørensen', 'laura@example.com',
            'KEA', 'Software Development')

) AS s(id, name, email, institution, education)
JOIN institutions i
    ON i.name = s.institution
JOIN educations e
    ON e.name = s.education
JOIN institution_educations ie
    ON ie.institution_id = i.id
    AND ie.education_id = e.id;


-- ============================================
-- 3. POSTS (20 records)
-- ============================================

INSERT INTO posts (
    id,
    title,
    content,
    user_id,
    institution_education_id,
    created_at,
    updated_at
)
OVERRIDING SYSTEM VALUE
SELECT
    s.id,
    s.title,
    s.content,
    u.id,
    u.institution_education_id,
    now() - INTERVAL '22 days'
        + s.id * INTERVAL '1 day',
    now() - INTERVAL '22 days'
        + s.id * INTERVAL '1 day'
FROM (
    VALUES
        (1, 1, 'Database Exam Preparation',
            'Does anyone want to practise SQL queries together?'),

        (2, 2, 'Prisma vs. Native SQL',
            'What are the advantages of using an ORM?'),

        (3, 3, 'Study Group on Friday',
            'Anyone interested in meeting at the library?'),

        (4, 4, 'Docker Compose Help',
            'Has anyone connected their backend container to PostgreSQL?'),

        (5, 1, 'Understanding Database Indexes',
            'When should we create composite indexes?'),

        (6, 2, 'React Project Feedback',
            'I have finished my first React application. Any feedback?'),

        (7, 3, 'GitHub Actions',
            'I finally got my CI pipeline working!'),

        (8, 4, 'Database Normalization',
            'Can someone explain the difference between 2NF and 3NF?'),

        (9, 1, 'JWT Authentication',
            'How are you handling authentication in your exam projects?'),

        (10, 2, 'Internship Opportunities',
            'Has anyone started applying for internships?'),

        (11, 5, 'Clean Architecture',
            'How do you organize larger software projects?'),

        (12, 6, 'Unit Testing',
            'What testing frameworks are you using?'),

        (13, 5, 'Design Patterns',
            'Which design patterns have you found most useful?'),

        (14, 6, 'API Documentation',
            'I recommend using Swagger for documenting REST endpoints.'),

        (15, 7, 'JavaScript Promises',
            'Does anyone have a good example of async and await?'),

        (16, 8, 'Frontend Study Session',
            'Would anyone like to practise TypeScript together?'),

        (17, 7, 'PostgreSQL Transactions',
            'I am experimenting with transaction rollbacks.'),

        (18, 9, $$Microservices Discussion$$,
            $$When does it make sense to split an application into services?$$),

        (19, 10, 'Cloud Deployment',
            'Which cloud hosting providers are you using?'),

        (20, 9, 'Final Project Progress',
            'Our backend is almost finished. How is everyone doing?')

) AS s(id, user_id, title, content)
JOIN users u ON u.id = s.user_id;


-- ============================================
-- 4. COMMENTS (50 records)
-- ============================================

INSERT INTO comments (
    id,
    post_id,
    user_id,
    content,
    created_at,
    updated_at
)
OVERRIDING SYSTEM VALUE
SELECT
    s.id,
    p.id,
    s.user_id,
    s.content,
    p.created_at + s.id * INTERVAL '10 minutes',
    p.created_at + s.id * INTERVAL '10 minutes'
FROM (
    VALUES
        (1, 1, 2, 'Yes! I could use some practice with joins.'),
        (2, 1, 3, 'Let us meet tomorrow afternoon.'),
        (3, 1, 4, 'I can prepare some example queries.'),

        (4, 2, 1, 'Prisma makes CRUD operations much easier.'),
        (5, 2, 3, 'Native SQL gives you more direct control.'),
        (6, 2, 4, 'I think both approaches have advantages.'),

        (7, 3, 1, 'Friday works for me.'),
        (8, 3, 2, 'Should we book a study room?'),
        (9, 3, 4, 'I will bring my laptop.'),

        (10, 4, 1, 'Use the database service name instead of localhost.'),
        (11, 4, 2, 'Check your environment variables as well.'),
        (12, 4, 3, 'Docker networking confused me at first too.'),

        (13, 5, 2, 'Composite indexes are useful for multiple filters.'),
        (14, 5, 3, 'Remember that column order matters.'),
        (15, 5, 4, 'Try comparing the execution plans.'),

        (16, 6, 1, 'Looks great! I like the navigation.'),
        (17, 6, 3, 'Have you tested it on mobile?'),
        (18, 6, 4, 'The component structure looks clean.'),

        (19, 7, 1, 'Congratulations!'),
        (20, 7, 2, 'Could you share your workflow configuration?'),
        (21, 7, 4, 'I still need to configure automated testing.'),

        (22, 8, 1, '2NF removes partial dependencies.'),
        (23, 8, 2, '3NF addresses transitive dependencies.'),
        (24, 8, 3, 'Our database design is a good example.'),

        (25, 9, 2, 'We are using JWT with NestJS guards.'),
        (26, 9, 3, 'Remember to keep the signing secret private.'),
        (27, 9, 4, 'We use a one-hour token expiration.'),

        (28, 10, 1, 'I have sent three applications this week.'),
        (29, 10, 3, 'Check the university career portal.'),
        (30, 10, 4, 'I am updating my CV this weekend.'),

        (31, 11, 6, 'Separating responsibilities helps a lot.'),
        (32, 11, 5, 'Agreed. Especially when writing tests.'),

        (33, 12, 5, 'We are using Jest for our backend.'),
        (34, 12, 6, 'I will give that a try.'),

        (35, 13, 6, 'The repository pattern is quite useful.'),
        (36, 13, 5, 'Dependency injection is also worth learning.'),

        (37, 14, 5, 'Swagger makes endpoint testing easier.'),
        (38, 14, 6, 'Exactly! It also generates documentation.'),

        (39, 15, 8, 'Async functions always return promises.'),
        (40, 15, 7, 'Thanks, that makes more sense now.'),

        (41, 16, 7, 'I am available on Wednesday.'),
        (42, 16, 8, 'Great, let us meet after class.'),

        (43, 17, 8, 'Try causing a foreign key violation.'),
        (44, 17, 7, 'Good idea for demonstrating atomicity.'),

        (45, 18, 10, 'I would start with a modular monolith.'),
        (46, 18, 9, 'That is probably better for smaller projects.'),

        (47, 19, 9, 'We are using Supabase for PostgreSQL.'),
        (48, 19, 10, 'I have heard good things about it.'),

        (49, 20, 10, 'We are currently working on the frontend.'),
        (50, 20, 9, 'Good luck with the final implementation!')

) AS s(id, post_id, user_id, content)
JOIN posts p ON p.id = s.post_id;


-- ============================================
-- 5. POST LIKES (40 records)
-- ============================================

-- Every post receives a like from each other
-- user within its educational community.
-- Authors do not like their own posts.

INSERT INTO post_likes (
    user_id,
    post_id,
    created_at
)
SELECT
    u.id,
    p.id,
    p.created_at + INTERVAL '12 hours'
FROM posts p
JOIN users u
    ON u.institution_education_id =
       p.institution_education_id
WHERE u.id <> p.user_id;


-- ============================================
-- 6. COMMENT LIKES (50 records)
-- ============================================

-- Each comment receives one like from another
-- student within the same educational community.

INSERT INTO comment_likes (
    user_id,
    comment_id,
    created_at
)
SELECT
    liker.id,
    c.id,
    c.created_at + INTERVAL '2 hours'
FROM comments c
JOIN posts p ON p.id = c.post_id
CROSS JOIN LATERAL (
    SELECT u.id
    FROM users u
    WHERE u.institution_education_id =
          p.institution_education_id
      AND u.id <> c.user_id
    ORDER BY md5(c.id::text || ':' || u.id::text)
    LIMIT 1
) AS liker;


-- ============================================
-- 7. CONVERSATIONS (5 records)
-- ============================================

INSERT INTO conversations (
    id,
    user_one_id,
    user_two_id,
    created_at
)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 1, 2, now() - INTERVAL '5 days'),
    (2, 3, 4, now() - INTERVAL '4 days'),
    (3, 5, 6, now() - INTERVAL '3 days'),
    (4, 7, 8, now() - INTERVAL '2 days'),
    (5, 9, 10, now() - INTERVAL '1 day');


-- ============================================
-- 8. CONVERSATION MEMBERS (10 records)
-- ============================================

INSERT INTO conversation_members (
    conversation_id,
    user_id,
    joined_at
)
SELECT
    id,
    user_one_id,
    created_at
FROM conversations

UNION ALL

SELECT
    id,
    user_two_id,
    created_at
FROM conversations;


-- ============================================
-- 9. MESSAGES (20 records)
-- ============================================

INSERT INTO messages (
    id,
    conversation_id,
    sender_id,
    content,
    created_at
)
OVERRIDING SYSTEM VALUE
SELECT
    s.id,
    c.id,
    s.sender_id,
    s.content,
    c.created_at + s.id * INTERVAL '5 minutes'
FROM (
    VALUES
        (1, 1, 1, 'Hey Emma! Ready for the database exam?'),
        (2, 1, 2, 'Almost! I still need to revise transactions.'),
        (3, 1, 1, 'Want to practise together tomorrow?'),
        (4, 1, 2, 'Absolutely. See you at the library!'),

        (5, 2, 3, 'Hey Sofie, did you solve the Docker issue?'),
        (6, 2, 4, 'Yes! It was a networking problem.'),
        (7, 2, 3, 'Nice. Could you show me your configuration?'),
        (8, 2, 4, 'Sure, I will show you after class.'),

        (9, 3, 5, 'How is the software project going?'),
        (10, 3, 6, 'Pretty well. I am writing unit tests.'),
        (11, 3, 5, 'Let me know if you need help.'),
        (12, 3, 6, 'Thanks Lucas!'),

        (13, 4, 7, 'Are we still meeting on Wednesday?'),
        (14, 4, 8, 'Yes, at 10 in the morning.'),
        (15, 4, 7, 'Should I bring the TypeScript exercises?'),
        (16, 4, 8, 'That would be great.'),

        (17, 5, 9, 'Have you deployed your application yet?'),
        (18, 5, 10, 'Not yet. I am configuring the environment.'),
        (19, 5, 9, 'Remember not to commit your secrets.'),
        (20, 5, 10, 'Of course! Thanks for the reminder.')

) AS s(id, conversation_id, sender_id, content)
JOIN conversations c ON c.id = s.conversation_id;


-- ============================================
-- 10. RESTART IDENTITY COUNTERS
-- ============================================

-- Explicit IDs were used to make relationships
-- predictable. Ensure future registrations and
-- content creation receive unused identifiers.

ALTER TABLE users
    ALTER COLUMN id RESTART WITH 11;

ALTER TABLE posts
    ALTER COLUMN id RESTART WITH 21;

ALTER TABLE comments
    ALTER COLUMN id RESTART WITH 51;

ALTER TABLE conversations
    ALTER COLUMN id RESTART WITH 6;

ALTER TABLE messages
    ALTER COLUMN id RESTART WITH 21;


-- ============================================
-- 11. VALIDATE EXPECTED RECORD COUNTS
-- ============================================

-- Abort the transaction if the seed dataset
-- does not contain the expected records.

DO $$
BEGIN
    IF (SELECT COUNT(*) FROM users) <> 10
    OR (SELECT COUNT(*) FROM posts) <> 20
    OR (SELECT COUNT(*) FROM comments) <> 50
    OR (SELECT COUNT(*) FROM post_likes) <> 40
    OR (SELECT COUNT(*) FROM comment_likes) <> 50
    OR (SELECT COUNT(*) FROM conversations) <> 5
    OR (SELECT COUNT(*) FROM conversation_members) <> 10
    OR (SELECT COUNT(*) FROM messages) <> 20
    THEN
        RAISE EXCEPTION 'Unexpected demo record counts';
    END IF;
END;
$$;

COMMIT;