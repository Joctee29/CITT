-- Run this first to create the database
-- Connect to PostgreSQL as postgres user and run:
-- psql -U postgres -f database/create-database.sql

CREATE DATABASE must_citt_nav
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'English_United States.1252'
    LC_CTYPE = 'English_United States.1252'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

COMMENT ON DATABASE must_citt_nav IS 'MUST CITT Indoor Navigation System Database';
