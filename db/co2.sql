-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               5.0.17-nt - MySQL Community Edition (GPL)
-- Server OS:                    Win32
-- HeidiSQL Version:             9.4.0.5174
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;


-- Dumping database structure for co2nect
CREATE DATABASE IF NOT EXISTS `co2nect` /*!40100 DEFAULT CHARACTER SET latin1 */;
USE `co2nect`;

-- Dumping structure for table co2nect.algaegrowth
CREATE TABLE IF NOT EXISTS `algaegrowth` (
  `id` int(11) NOT NULL auto_increment,
  `farmer_id` int(11) default NULL,
  `algae_kg` double default NULL,
  `co2_tons` double default NULL,
  `credits` double default NULL,
  `created_at` timestamp NOT NULL default CURRENT_TIMESTAMP,
  PRIMARY KEY  (`id`),
  KEY `FK_algaegrowth_farmer` (`farmer_id`),
  CONSTRAINT `FK_algaegrowth_farmer` FOREIGN KEY (`farmer_id`) REFERENCES `farmer` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.algaegrowth: ~1 rows (approximately)
/*!40000 ALTER TABLE `algaegrowth` DISABLE KEYS */;
INSERT INTO `algaegrowth` (`id`, `farmer_id`, `algae_kg`, `co2_tons`, `credits`, `created_at`) VALUES
	(2, 1, 5000, 9.1575, 9.1575, '2025-11-25 16:22:55');
/*!40000 ALTER TABLE `algaegrowth` ENABLE KEYS */;

-- Dumping structure for table co2nect.cart
CREATE TABLE IF NOT EXISTS `cart` (
  `id` int(11) NOT NULL auto_increment,
  `customer_id` int(11) default NULL,
  `product_id` int(11) default NULL,
  `created_at` timestamp NOT NULL default CURRENT_TIMESTAMP,
  PRIMARY KEY  (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.cart: ~1 rows (approximately)
/*!40000 ALTER TABLE `cart` DISABLE KEYS */;
INSERT INTO `cart` (`id`, `customer_id`, `product_id`, `created_at`) VALUES
	(4, 1, 6, '2025-11-25 18:34:21');
/*!40000 ALTER TABLE `cart` ENABLE KEYS */;

-- Dumping structure for table co2nect.consumer
CREATE TABLE IF NOT EXISTS `consumer` (
  `id` int(11) NOT NULL auto_increment,
  `name` varchar(100) NOT NULL default '0',
  `email` varchar(100) NOT NULL default '0',
  `phone` varchar(100) NOT NULL default '0',
  `city` varchar(100) NOT NULL default '0',
  `address` varchar(600) NOT NULL default '0',
  `password` varchar(100) NOT NULL default '0',
  PRIMARY KEY  (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.consumer: ~1 rows (approximately)
/*!40000 ALTER TABLE `consumer` DISABLE KEYS */;
INSERT INTO `consumer` (`id`, `name`, `email`, `phone`, `city`, `address`, `password`) VALUES
	(1, 'customer', 'customer@gmail.com', '9874563213', 'mysore', 'oijsguseg', '123');
/*!40000 ALTER TABLE `consumer` ENABLE KEYS */;

-- Dumping structure for table co2nect.farmer
CREATE TABLE IF NOT EXISTS `farmer` (
  `id` int(11) NOT NULL auto_increment,
  `name` varchar(100) NOT NULL default '0',
  `email` varchar(100) NOT NULL default '0',
  `phone` varchar(100) NOT NULL default '0',
  `city` varchar(100) NOT NULL default '0',
  `address` varchar(600) NOT NULL default '0',
  `password` varchar(100) NOT NULL default '0',
  PRIMARY KEY  (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.farmer: ~1 rows (approximately)
/*!40000 ALTER TABLE `farmer` DISABLE KEYS */;
INSERT INTO `farmer` (`id`, `name`, `email`, `phone`, `city`, `address`, `password`) VALUES
	(1, 'raita', 'raita@gmail.com', '9874563246', 'mysore', 'hsgsrg', '123');
/*!40000 ALTER TABLE `farmer` ENABLE KEYS */;

-- Dumping structure for table co2nect.industrial
CREATE TABLE IF NOT EXISTS `industrial` (
  `id` int(11) NOT NULL auto_increment,
  `company_name` varchar(255) default NULL,
  `email` varchar(255) default NULL,
  `phone` varchar(20) default NULL,
  `city` varchar(100) default NULL,
  `address` text,
  `password` varchar(255) default NULL,
  PRIMARY KEY  (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.industrial: ~1 rows (approximately)
/*!40000 ALTER TABLE `industrial` DISABLE KEYS */;
INSERT INTO `industrial` (`id`, `company_name`, `email`, `phone`, `city`, `address`, `password`) VALUES
	(1, 'Mindsetcraft labs pvt ltd', 'mindset@gmail.com', '9874563215', 'mysore', 'srhsergseg', '123456');
/*!40000 ALTER TABLE `industrial` ENABLE KEYS */;

-- Dumping structure for table co2nect.products
CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL auto_increment,
  `farmer_id` int(11) default NULL,
  `product_name` varchar(255) default NULL,
  `quantity` double default NULL,
  `price` double default NULL,
  `image` varchar(500) default NULL,
  `created_at` timestamp NOT NULL default CURRENT_TIMESTAMP,
  PRIMARY KEY  (`id`),
  KEY `FK_products_farmer` (`farmer_id`),
  CONSTRAINT `FK_products_farmer` FOREIGN KEY (`farmer_id`) REFERENCES `farmer` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.products: ~1 rows (approximately)
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` (`id`, `farmer_id`, `product_name`, `quantity`, `price`, `image`, `created_at`) VALUES
	(1, 1, 'dry algae boosa', 10, 200, 'Corner-designed-wall-mounted-mandir-design.jpg', '2025-11-25 15:08:29'),
	(6, 1, 'boost algae boosa', 10, 120, 'Corner-designed-wall-mounted-mandir-design.jpg', '2025-11-25 15:08:29');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;

-- Dumping structure for table co2nect.purchases
CREATE TABLE IF NOT EXISTS `purchases` (
  `id` int(11) NOT NULL auto_increment,
  `customer_id` int(11) default NULL,
  `product_id` int(11) default NULL,
  `price` double default NULL,
  `created_at` timestamp NOT NULL default CURRENT_TIMESTAMP,
  PRIMARY KEY  (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.purchases: ~0 rows (approximately)
/*!40000 ALTER TABLE `purchases` DISABLE KEYS */;
INSERT INTO `purchases` (`id`, `customer_id`, `product_id`, `price`, `created_at`) VALUES
	(1, 1, 1, 200, '2025-11-25 18:30:40'),
	(2, 1, 6, 120, '2025-11-25 18:30:40');
/*!40000 ALTER TABLE `purchases` ENABLE KEYS */;

-- Dumping structure for table co2nect.transactions
CREATE TABLE IF NOT EXISTS `transactions` (
  `id` int(11) NOT NULL auto_increment,
  `industrialist_id` int(11) default NULL,
  `farmer_id` int(11) default NULL,
  `algaegrowth_id` int(11) default NULL,
  `credits` double default NULL,
  `amount` double default NULL,
  `transaction_type` varchar(20) default NULL,
  `created_at` timestamp NOT NULL default CURRENT_TIMESTAMP,
  PRIMARY KEY  (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Dumping data for table co2nect.transactions: ~2 rows (approximately)
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` (`id`, `industrialist_id`, `farmer_id`, `algaegrowth_id`, `credits`, `amount`, `transaction_type`, `created_at`) VALUES
	(1, 1, 1, 1, 1, 800, 'upi', '2025-11-25 16:13:26'),
	(2, 1, 1, 1, 1, 800, 'card', '2025-11-25 16:16:57');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;

/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IF(@OLD_FOREIGN_KEY_CHECKS IS NULL, 1, @OLD_FOREIGN_KEY_CHECKS) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
