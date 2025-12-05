-- Update users table to add missing columns
ALTER TABLE users
  ADD COLUMN location VARCHAR(200) NULL,
  ADD COLUMN services TEXT NULL,
  ADD COLUMN pincode VARCHAR(10) NULL,
  ADD COLUMN phone VARCHAR(20) NULL,
  ADD COLUMN shop_name VARCHAR(200) NULL;

-- Update requests table to add missing columns and rename device_type to service_code
ALTER TABLE requests
  ADD COLUMN service_code VARCHAR(10) NULL,
  ADD COLUMN pincode VARCHAR(10) NULL;

-- Update existing requests to have default values
UPDATE requests SET service_code = 'ES01' WHERE service_code IS NULL;
UPDATE requests SET pincode = '580021' WHERE pincode IS NULL;

-- Make service_code and pincode NOT NULL after setting default values
ALTER TABLE requests 
  MODIFY COLUMN service_code VARCHAR(10) NOT NULL,
  MODIFY COLUMN pincode VARCHAR(10) NOT NULL;

-- Drop the old device_type column if it exists
-- ALTER TABLE requests DROP COLUMN device_type; 