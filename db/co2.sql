-- --------------------------------------------------------
-- CO2NECT - Updated schema (MySQL)
-- --------------------------------------------------------

CREATE DATABASE IF NOT EXISTS `co2nect` DEFAULT CHARACTER SET utf8;
USE `co2nect`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `algae_sale_chain`;
DROP TABLE IF EXISTS `transactions`;
DROP TABLE IF EXISTS `purchases`;
DROP TABLE IF EXISTS `cart`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `algaegrowth`;
DROP TABLE IF EXISTS `industrial`;
DROP TABLE IF EXISTS `consumer`;
DROP TABLE IF EXISTS `farmer`;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE IF NOT EXISTS `farmer` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL DEFAULT '0',
  `email` VARCHAR(100) NOT NULL DEFAULT '0',
  `phone` VARCHAR(100) NOT NULL DEFAULT '0',
  `city` VARCHAR(100) NOT NULL DEFAULT '0',
  `address` VARCHAR(600) NOT NULL DEFAULT '0',
  `password` VARCHAR(100) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `consumer` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL DEFAULT '0',
  `email` VARCHAR(100) NOT NULL DEFAULT '0',
  `phone` VARCHAR(100) NOT NULL DEFAULT '0',
  `city` VARCHAR(100) NOT NULL DEFAULT '0',
  `address` VARCHAR(600) NOT NULL DEFAULT '0',
  `password` VARCHAR(100) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `industrial` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `company_name` VARCHAR(255) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `city` VARCHAR(100) DEFAULT NULL,
  `address` TEXT,
  `password` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `algaegrowth` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `farmer_id` INT(11) DEFAULT NULL,
  `algae_kg` DOUBLE DEFAULT NULL,
  `co2_tons` DOUBLE DEFAULT NULL,
  `credits` DOUBLE DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `light` DOUBLE DEFAULT NULL,
  `nitrate` DOUBLE DEFAULT NULL,
  `iron` DOUBLE DEFAULT NULL,
  `phosphate` DOUBLE DEFAULT NULL,
  `temperature` DOUBLE DEFAULT NULL,
  `ph_level` DOUBLE DEFAULT NULL,
  `co2_level` DOUBLE DEFAULT NULL,
  `predicted_population` DOUBLE DEFAULT NULL,
  `risk_level` VARCHAR(20) DEFAULT NULL,
  `recommendation` TEXT,
  `processed_at` TIMESTAMP NULL DEFAULT NULL,
  `is_saturated` TINYINT(1) DEFAULT 0,
  `entry_source` VARCHAR(30) DEFAULT 'unknown',
  `entry_slot` BIGINT DEFAULT NULL,
  `entry_signature` CHAR(64) DEFAULT NULL,
  `is_verified` TINYINT(1) DEFAULT 0,
  `verification_note` VARCHAR(255) DEFAULT NULL,
  `claimed_at` TIMESTAMP NULL DEFAULT NULL,
  `claimed_by_transaction_id` INT(11) DEFAULT NULL,
  `is_listed_for_sale` TINYINT(1) DEFAULT 0,
  `listed_for_sale_at` TIMESTAMP NULL DEFAULT NULL,
  `credits_at_listing` DOUBLE DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_algaegrowth_farmer` (`farmer_id`),
  KEY `IDX_algaegrowth_listed` (`is_listed_for_sale`),
  KEY `IDX_algaegrowth_verified` (`is_verified`),
  CONSTRAINT `FK_algaegrowth_farmer` FOREIGN KEY (`farmer_id`) REFERENCES `farmer` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `products` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `farmer_id` INT(11) DEFAULT NULL,
  `product_name` VARCHAR(255) DEFAULT NULL,
  `quantity` DOUBLE DEFAULT NULL,
  `price` DOUBLE DEFAULT NULL,
  `image` VARCHAR(500) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_sold` TINYINT(1) DEFAULT 0,
  `sold_at` TIMESTAMP NULL DEFAULT NULL,
  `sold_to_consumer_id` INT(11) DEFAULT NULL,
  `sold_purchase_id` INT(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_products_farmer` (`farmer_id`),
  KEY `IDX_products_sold` (`is_sold`),
  CONSTRAINT `FK_products_farmer` FOREIGN KEY (`farmer_id`) REFERENCES `farmer` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `cart` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `customer_id` INT(11) DEFAULT NULL,
  `product_id` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `FK_cart_customer` (`customer_id`),
  KEY `FK_cart_product` (`product_id`),
  CONSTRAINT `FK_cart_customer` FOREIGN KEY (`customer_id`) REFERENCES `consumer` (`id`),
  CONSTRAINT `FK_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `purchases` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `customer_id` INT(11) DEFAULT NULL,
  `product_id` INT(11) DEFAULT NULL,
  `price` DOUBLE DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `FK_purchases_customer` (`customer_id`),
  KEY `FK_purchases_product` (`product_id`),
  CONSTRAINT `FK_purchases_customer` FOREIGN KEY (`customer_id`) REFERENCES `consumer` (`id`),
  CONSTRAINT `FK_purchases_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `transactions` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `industrialist_id` INT(11) DEFAULT NULL,
  `farmer_id` INT(11) DEFAULT NULL,
  `algaegrowth_id` INT(11) DEFAULT NULL,
  `credits` DOUBLE DEFAULT NULL,
  `amount` DOUBLE DEFAULT NULL,
  `transaction_type` VARCHAR(20) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `FK_transactions_industrial` (`industrialist_id`),
  KEY `FK_transactions_farmer` (`farmer_id`),
  KEY `FK_transactions_growth` (`algaegrowth_id`),
  CONSTRAINT `FK_transactions_industrial` FOREIGN KEY (`industrialist_id`) REFERENCES `industrial` (`id`),
  CONSTRAINT `FK_transactions_farmer` FOREIGN KEY (`farmer_id`) REFERENCES `farmer` (`id`),
  CONSTRAINT `FK_transactions_growth` FOREIGN KEY (`algaegrowth_id`) REFERENCES `algaegrowth` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `algae_sale_chain` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `farmer_id` INT(11) NOT NULL,
  `event_type` VARCHAR(40) NOT NULL,
  `quantity_kg` DOUBLE DEFAULT NULL,
  `reference_table` VARCHAR(40) DEFAULT NULL,
  `reference_id` INT(11) DEFAULT NULL,
  `previous_hash` CHAR(64) DEFAULT NULL,
  `current_hash` CHAR(64) NOT NULL,
  `metadata_json` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `FK_sale_chain_farmer` (`farmer_id`),
  CONSTRAINT `FK_sale_chain_farmer` FOREIGN KEY (`farmer_id`) REFERENCES `farmer` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

INSERT INTO `farmer` (`id`, `name`, `email`, `phone`, `city`, `address`, `password`) VALUES
  (1, 'raita', 'raita@gmail.com', '9874563246', 'mysore', 'hsgsrg', '123');

INSERT INTO `consumer` (`id`, `name`, `email`, `phone`, `city`, `address`, `password`) VALUES
  (1, 'customer', 'customer@gmail.com', '9874563213', 'mysore', 'oijsguseg', '123');

INSERT INTO `industrial` (`id`, `company_name`, `email`, `phone`, `city`, `address`, `password`) VALUES
  (1, 'Mindsetcraft labs pvt ltd', 'mindset@gmail.com', '9874563215', 'mysore', 'srhsergseg', '123456');

INSERT INTO `products` (`id`, `farmer_id`, `product_name`, `quantity`, `price`, `image`) VALUES
  (1, 1, 'dry algae boosa', 10, 200, 'Corner-designed-wall-mounted-mandir-design.jpg'),
  (6, 1, 'boost algae boosa', 10, 120, 'Corner-designed-wall-mounted-mandir-design.jpg');

INSERT INTO `algaegrowth` (`id`, `farmer_id`, `algae_kg`, `co2_tons`, `credits`, `is_listed_for_sale`) VALUES
  (2, 1, 5000, 9.1575, 9.1575, 1);

