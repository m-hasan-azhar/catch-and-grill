-- Run once against an existing foodhub database created before M3.
-- Fresh installs already get this column from database.sql.
ALTER TABLE orders
  ADD COLUMN status ENUM('pending', 'delivered') NOT NULL DEFAULT 'pending'
  AFTER total;
