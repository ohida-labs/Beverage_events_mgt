alter table user_reset_tokens
drop column user_id,
drop column token_id,
drop column token_hash,
drop column used_at,
add column is_used boolean,
add column token varchar(6) not null,
add column email text NOT NULL UNIQUE REFERENCES users(email)
ON DELETE CASCADE;
