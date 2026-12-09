BEGIN;
ALTER TABLE conversations ADD CONSTRAINT chk_conversation_user_order CHECK (user_one_id < user_two_id);

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_posts_updated_at BEFORE UPDATE ON posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_comments_updated_at BEFORE UPDATE ON comments FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE FUNCTION prevent_community_change() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.institution_education_id IS DISTINCT FROM OLD.institution_education_id THEN
        RAISE EXCEPTION 'Changing educational community is not allowed';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_users_prevent_community_change BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION prevent_community_change();

ALTER TABLE users ADD CONSTRAINT uq_users_id_community UNIQUE (id, institution_education_id);
ALTER TABLE posts ADD CONSTRAINT fk_posts_author_community FOREIGN KEY (user_id, institution_education_id) REFERENCES users (id, institution_education_id) ON DELETE RESTRICT;
COMMIT;
