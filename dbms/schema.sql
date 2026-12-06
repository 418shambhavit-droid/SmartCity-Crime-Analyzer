DROP DATABASE IF EXISTS chicago_crime_db;
CREATE DATABASE chicago_crime_db;
USE chicago_crime_db;

CREATE TABLE community_areas (
    community_area_id    INT PRIMARY KEY,
    area_name            VARCHAR(100) NOT NULL UNIQUE,
    pct_housing_crowded  DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    pct_below_poverty    DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    pct_unemployed       DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    pct_no_hs_diploma    DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    pct_under_18_over_64 DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    per_capita_income    INT          NOT NULL,
    hardship_index       INT          NOT NULL,
    CONSTRAINT chk_area_id       CHECK (community_area_id BETWEEN 1 AND 77),
    CONSTRAINT chk_crowded_pct   CHECK (pct_housing_crowded BETWEEN 0 AND 100),
    CONSTRAINT chk_poverty_pct   CHECK (pct_below_poverty BETWEEN 0 AND 100),
    CONSTRAINT chk_unemp_pct     CHECK (pct_unemployed BETWEEN 0 AND 100),
    CONSTRAINT chk_income_pos    CHECK (per_capita_income > 0),
    CONSTRAINT chk_hardship_rng  CHECK (hardship_index BETWEEN 1 AND 100)
);

CREATE TABLE police_districts (
    district_id   INT PRIMARY KEY,
    district_name VARCHAR(100) NOT NULL UNIQUE,
    address       VARCHAR(150) NOT NULL,
    zip_code      VARCHAR(10)  NOT NULL DEFAULT '60600',
    phone         VARCHAR(25)  NOT NULL DEFAULT 'UNKNOWN',
    latitude      DECIMAL(9,6) NOT NULL,
    longitude     DECIMAL(9,6) NOT NULL,
    CONSTRAINT chk_dist_id  CHECK (district_id > 0),
    CONSTRAINT chk_dist_lat CHECK (latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_dist_lon CHECK (longitude BETWEEN -180 AND 180)
);

CREATE TABLE offense_types (
    iucr_code    VARCHAR(10)  PRIMARY KEY,
    primary_type VARCHAR(60)  NOT NULL,
    description  VARCHAR(150) NOT NULL,
    fbi_code     VARCHAR(10)  NOT NULL DEFAULT '00'
);

CREATE TABLE location_types (
    location_type_id     INT PRIMARY KEY,
    location_description VARCHAR(120) NOT NULL UNIQUE DEFAULT 'UNKNOWN',
    CONSTRAINT chk_loc_id CHECK (location_type_id > 0)
);

CREATE TABLE crime_incidents (
    incident_id       INT PRIMARY KEY,
    case_number       VARCHAR(16)  NOT NULL,
    incident_date     DATETIME     NOT NULL,
    block             VARCHAR(100) NOT NULL DEFAULT 'UNKNOWN BLOCK',
    iucr_code         VARCHAR(10)  NOT NULL,
    location_type_id  INT          NOT NULL,
    arrest            TINYINT(1)   NOT NULL DEFAULT 0,
    domestic          TINYINT(1)   NOT NULL DEFAULT 0,
    beat              INT          NOT NULL,
    ward              INT          NOT NULL DEFAULT 0,
    district_id       INT          NOT NULL,
    community_area_id INT          NOT NULL,
    latitude          DECIMAL(9,6) NOT NULL,
    longitude         DECIMAL(9,6) NOT NULL,
    CONSTRAINT chk_incident_id CHECK (incident_id > 0),
    CONSTRAINT chk_arrest_flag CHECK (arrest IN (0, 1)),
    CONSTRAINT chk_dom_flag    CHECK (domestic IN (0, 1)),
    CONSTRAINT chk_beat_pos    CHECK (beat > 0),
    CONSTRAINT chk_ward_rng    CHECK (ward BETWEEN 0 AND 50),
    CONSTRAINT chk_crime_lat   CHECK (latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_crime_lon   CHECK (longitude BETWEEN -180 AND 180),
    CONSTRAINT fk_crime_offense  FOREIGN KEY (iucr_code)         REFERENCES offense_types(iucr_code),
    CONSTRAINT fk_crime_location FOREIGN KEY (location_type_id)  REFERENCES location_types(location_type_id),
    CONSTRAINT fk_crime_district FOREIGN KEY (district_id)       REFERENCES police_districts(district_id),
    CONSTRAINT fk_crime_area     FOREIGN KEY (community_area_id) REFERENCES community_areas(community_area_id)
);