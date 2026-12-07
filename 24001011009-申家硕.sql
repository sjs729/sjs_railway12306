-- MySQL dump 10.13  Distrib 8.0.28, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: railway12306
-- ------------------------------------------------------
-- Server version	8.0.28

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `railway12306`
--

/*!40000 DROP DATABASE IF EXISTS `railway12306`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `railway12306` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `railway12306`;

--
-- Table structure for table `sjs_accounts`
--

DROP TABLE IF EXISTS `sjs_accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(32) NOT NULL COMMENT '登录名，唯一',
  `password_hash` varchar(255) NOT NULL COMMENT 'PBKDF2 加盐哈希，绝不存明文',
  `salt` varchar(64) NOT NULL COMMENT '每个账号独立的随机盐',
  `nickname` varchar(32) NOT NULL COMMENT '昵称',
  `phone` varchar(16) DEFAULT NULL,
  `role` varchar(16) NOT NULL DEFAULT 'user' COMMENT 'user / admin',
  `created_at` datetime NOT NULL,
  `last_login` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_account_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='账号';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_accounts`
--

LOCK TABLES `sjs_accounts` WRITE;
/*!40000 ALTER TABLE `sjs_accounts` DISABLE KEYS */;
INSERT INTO `sjs_accounts` VALUES (1,'sjsadmin','67eb5334c00e175153bd5f5467c4c034b2526abbf52e6e18dd2dd77bf21ca5cd','5e01fa8f1bb2e74323165262101ec75e','申家硕',NULL,'admin','2026-12-03 19:38:52','2026-12-07 13:52:28'),(2,'sjstest','fa71dad232e0db37c6cc4047ccd7cc6d72923cc6153656bfe92b3ed943edc25e','48c6f2ea441707d9b268334c7e516464','测试用户',NULL,'user','2026-12-03 19:38:52',NULL);
/*!40000 ALTER TABLE `sjs_accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_admin_profile`
--

DROP TABLE IF EXISTS `sjs_admin_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_admin_profile` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL,
  `role_name` varchar(32) NOT NULL,
  `last_login` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台管理员';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_admin_profile`
--

LOCK TABLES `sjs_admin_profile` WRITE;
/*!40000 ALTER TABLE `sjs_admin_profile` DISABLE KEYS */;
INSERT INTO `sjs_admin_profile` VALUES (1,'申家硕','系统管理员','2026-10-12 17:58:00');
/*!40000 ALTER TABLE `sjs_admin_profile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_admin_stats`
--

DROP TABLE IF EXISTS `sjs_admin_stats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_admin_stats` (
  `id` varchar(16) NOT NULL,
  `label` varchar(32) NOT NULL,
  `value` int NOT NULL,
  `unit` varchar(8) NOT NULL,
  `trend` decimal(5,2) NOT NULL COMMENT '环比百分比',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台统计指标';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_admin_stats`
--

LOCK TABLES `sjs_admin_stats` WRITE;
/*!40000 ALTER TABLE `sjs_admin_stats` DISABLE KEYS */;
INSERT INTO `sjs_admin_stats` VALUES ('order','今日订单',8431,'笔',-1.60,1),('refund','今日退票',216,'笔',-0.80,3),('train','在售车次',1268,'趟',3.20,0),('user','注册用户',52304,'人',2.10,2);
/*!40000 ALTER TABLE `sjs_admin_stats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_admin_trains`
--

DROP TABLE IF EXISTS `sjs_admin_trains`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_admin_trains` (
  `no` varchar(16) NOT NULL,
  `route` varchar(64) NOT NULL,
  `depart_time` time NOT NULL,
  `status` varchar(32) NOT NULL COMMENT '正常/晚点 x 分/停止售票',
  `sold` int NOT NULL COMMENT '已售',
  `capacity` int NOT NULL COMMENT '定员',
  PRIMARY KEY (`no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='后台车次管理';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_admin_trains`
--

LOCK TABLES `sjs_admin_trains` WRITE;
/*!40000 ALTER TABLE `sjs_admin_trains` DISABLE KEYS */;
INSERT INTO `sjs_admin_trains` VALUES ('D7721','大连 - 北京朝阳','10:42:00','晚点 12 分',503,610),('G701','大连北 - 北京朝阳','07:20:00','正常',612,720),('G705','大连北 - 北京朝阳','09:05:00','正常',688,720),('G711','大连北 - 北京朝阳','13:18:00','停止售票',720,720),('K55','大连 - 北京','17:12:00','正常',411,980);
/*!40000 ALTER TABLE `sjs_admin_trains` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_captchas`
--

DROP TABLE IF EXISTS `sjs_captchas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_captchas` (
  `id` varchar(32) NOT NULL COMMENT '验证码编号，下发给前端',
  `code` varchar(8) NOT NULL COMMENT '验证码答案，只存服务端',
  `created_at` datetime NOT NULL,
  `used` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='图形验证码';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_captchas`
--

LOCK TABLES `sjs_captchas` WRITE;
/*!40000 ALTER TABLE `sjs_captchas` DISABLE KEYS */;
INSERT INTO `sjs_captchas` VALUES ('144de975603b7e18d88b8ad9','2246','2026-12-07 13:45:02',0),('19d05c910693eea580f05b06','2352','2026-12-07 13:45:02',0),('265b56178a3238ee7ed577e4','6452','2026-12-07 13:45:03',0),('27a511b5785b8a19a18e18fd','2945','2026-12-07 13:45:02',0),('76848d3e6d7cb2a488443c52','4255','2026-12-07 13:43:41',0),('925c5aa623b346d0a0c0e704','9598','2026-12-07 13:52:27',1),('95bb8d2511a7a142a71efe9a','5577','2026-12-07 13:45:02',0),('b055a42a957290880fd38ab9','2535','2026-12-07 13:45:03',0),('b94477055f00b31bba34c0f0','8834','2026-12-07 13:44:04',0);
/*!40000 ALTER TABLE `sjs_captchas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_cities`
--

DROP TABLE IF EXISTS `sjs_cities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_cities` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(32) NOT NULL COMMENT '站点名',
  `pinyin` varchar(64) NOT NULL COMMENT '全拼，用于拼音搜索',
  `initial` char(1) NOT NULL COMMENT '首字母，用于 A-Z 索引',
  `level` varchar(16) NOT NULL DEFAULT 'city' COMMENT 'city=地级市 district=县级市/县/市辖区',
  `province` varchar(32) NOT NULL DEFAULT '' COMMENT '所属省级行政区',
  `is_hot` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否热门城市',
  `is_located` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否默认定位城市',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_city_name` (`name`),
  KEY `idx_city_initial` (`initial`,`pinyin`),
  KEY `idx_city_level` (`level`)
) ENGINE=InnoDB AUTO_INCREMENT=3057 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='全国站点字典';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_cities`
--

LOCK TABLES `sjs_cities` WRITE;
/*!40000 ALTER TABLE `sjs_cities` DISABLE KEYS */;
INSERT INTO `sjs_cities` VALUES (1,'阿坝','aba','A','city','四川',0,0,0),(2,'阿巴嘎旗','abagaqi','A','district','内蒙古',0,0,1),(3,'阿城','acheng','A','district','黑龙江',0,0,2),(4,'阿尔山','aershan','A','district','内蒙古',0,0,3),(5,'阿合奇','aheqi','A','district','新疆',0,0,4),(6,'爱辉','aihui','A','district','黑龙江',0,0,5),(7,'爱民','aimin','A','district','黑龙江',0,0,6),(8,'阿克塞','akesai','A','district','甘肃',0,0,7),(9,'阿克苏','akesu','A','city','新疆',0,0,8),(10,'阿克陶','aketao','A','district','新疆',0,0,9),(11,'阿拉尔','alaer','A','city','新疆',0,0,10),(12,'阿拉山口','alashankou','A','district','新疆',0,0,11),(13,'阿拉善盟','alashanmeng','A','city','内蒙古',0,0,12),(14,'阿拉善右旗','alashanyouqi','A','district','内蒙古',0,0,13),(15,'阿拉善左旗','alashanzuoqi','A','district','内蒙古',0,0,14),(16,'阿勒泰','aleitai','A','city','新疆',0,0,15),(17,'阿里','ali','A','city','西藏',0,0,16),(18,'阿鲁科尔沁旗','alukeerqinqi','A','district','内蒙古',0,0,17),(19,'安次','anci','A','district','河北',0,0,18),(20,'安达','anda','A','district','黑龙江',0,0,19),(21,'安定','anding','A','district','甘肃',0,0,20),(22,'安多','anduo','A','district','西藏',0,0,21),(23,'安福','anfu','A','district','江西',0,0,22),(24,'昂昂溪','angangxi','A','district','黑龙江',0,0,23),(25,'昂仁','angren','A','district','西藏',0,0,24),(26,'安国','anguo','A','district','河北',0,0,25),(27,'安化','anhua','A','district','湖南',0,0,26),(28,'安吉','anji','A','district','浙江',0,0,27),(29,'安居','anju','A','district','四川',0,0,28),(30,'安康','ankang','A','city','陕西',0,0,29),(31,'安龙','anlong','A','district','贵州',0,0,30),(32,'安陆','anlu','A','district','湖北',0,0,31),(33,'安宁','anning','A','district','云南',0,0,32),(34,'安平','anping','A','district','河北',0,0,33),(35,'安庆','anqing','A','city','安徽',0,0,34),(36,'安丘','anqiu','A','district','山东',0,0,35),(37,'安仁','anren','A','district','湖南',0,0,36),(38,'安塞','ansai','A','district','陕西',0,0,37),(39,'鞍山','anshan','A','city','辽宁',0,0,38),(40,'安顺','anshun','A','city','贵州',0,0,39),(41,'安图','antu','A','district','吉林',0,0,40),(42,'安溪','anxi','A','district','福建',0,0,41),(43,'安乡','anxiang','A','district','湖南',0,0,42),(44,'安新','anxin','A','district','河北',0,0,43),(45,'安阳','anyang','A','city','河南',0,0,44),(46,'安义','anyi','A','district','江西',0,0,45),(47,'安源','anyuan','A','district','江西',0,0,46),(48,'安远','anyuan','A','district','江西',0,0,47),(49,'安岳','anyue','A','district','四川',0,0,48),(50,'安泽','anze','A','district','山西',0,0,49),(51,'安州','anzhou','A','district','四川',0,0,50),(52,'敖汉旗','aohanqi','A','district','内蒙古',0,0,51),(53,'澳门','aomen','A','city','澳门特别行政区',0,0,52),(54,'阿荣旗','arongqi','A','district','内蒙古',0,0,53),(55,'阿图什','atushen','A','district','新疆',0,0,54),(56,'阿瓦提','awati','A','district','新疆',0,0,55),(57,'八步','babu','B','district','广西',0,0,56),(58,'巴楚','bachu','B','district','新疆',0,0,57),(59,'巴东','badong','B','district','湖北',0,0,58),(60,'八公山','bagongshan','B','district','安徽',0,0,59),(61,'白城','baicheng','B','city','吉林',0,0,60),(62,'拜城','baicheng','B','district','新疆',0,0,61),(63,'白河','baihe','B','district','陕西',0,0,62),(64,'白碱滩','baijiantan','B','district','新疆',0,0,63),(65,'白朗','bailang','B','district','西藏',0,0,64),(66,'拜泉','baiquan','B','district','黑龙江',0,0,65),(67,'百色','baise','B','city','广西',0,0,66),(68,'白沙','baisha','B','city','海南',0,0,67),(69,'白山','baishan','B','city','吉林',0,0,68),(70,'白水','baishui','B','district','陕西',0,0,69),(71,'白塔','baita','B','district','辽宁',0,0,70),(72,'柏乡','baixiang','B','district','河北',0,0,71),(73,'白杨','baiyang','B','city','新疆',0,0,72),(74,'白银','baiyin','B','city','甘肃',0,0,73),(75,'白玉','baiyu','B','district','四川',0,0,74),(76,'白云','baiyun','B','district','广东',0,0,75),(77,'巴里坤哈萨克','balikunhasake','B','district','新疆',0,0,76),(78,'巴林右旗','balinyouqi','B','district','内蒙古',0,0,77),(79,'巴林左旗','balinzuoqi','B','district','内蒙古',0,0,78),(80,'巴马','bama','B','district','广西',0,0,79),(81,'巴南','banan','B','district','重庆',0,0,80),(82,'班戈','bange','B','district','西藏',0,0,81),(83,'蚌山','bangshan','B','district','安徽',0,0,82),(84,'班玛','banma','B','district','青海',0,0,83),(85,'宝安','baoan','B','district','广东',0,0,84),(86,'保德','baode','B','district','山西',0,0,85),(87,'宝坻','baodi','B','district','天津',0,0,86),(88,'保定','baoding','B','city','河北',0,0,87),(89,'保定白沟新城','baodingbaigouxincheng','B','district','河北',0,0,88),(90,'宝丰','baofeng','B','district','河南',0,0,89),(91,'包河','baohe','B','district','安徽',0,0,90),(92,'宝鸡','baoji','B','city','陕西',0,0,91),(93,'保靖','baojing','B','district','湖南',0,0,92),(94,'保康','baokang','B','district','湖北',0,0,93),(95,'宝清','baoqing','B','district','黑龙江',0,0,94),(96,'宝山','baoshan','B','district','黑龙江',0,0,95),(97,'保山','baoshan','B','city','云南',0,0,96),(98,'宝塔','baota','B','district','陕西',0,0,97),(99,'保亭','baoting','B','city','海南',0,0,98),(100,'包头','baotou','B','city','内蒙古',0,0,99),(101,'宝兴','baoxing','B','district','四川',0,0,100),(102,'宝应','baoying','B','district','江苏',0,0,101),(103,'灞桥','baqiao','B','district','陕西',0,0,102),(104,'巴青','baqing','B','district','西藏',0,0,103),(105,'八宿','basu','B','district','西藏',0,0,104),(106,'巴塘','batang','B','district','四川',0,0,105),(107,'巴彦','bayan','B','district','黑龙江',0,0,106),(108,'巴彦淖尔','bayannaoer','B','city','内蒙古',0,0,107),(109,'巴宜','bayi','B','district','西藏',0,0,108),(110,'巴音郭楞','bayinguoleng','B','city','新疆',0,0,109),(111,'鲅鱼圈','bayuquan','B','district','辽宁',0,0,110),(112,'巴中','bazhong','B','city','四川',0,0,111),(113,'霸州','bazhou','B','district','河北',0,0,112),(114,'巴州','bazhou','B','district','四川',0,0,113),(115,'北安','beian','B','district','黑龙江',0,0,114),(116,'北碚','beibei','B','district','重庆',0,0,115),(117,'北辰','beichen','B','district','天津',0,0,116),(118,'北川','beichuan','B','district','四川',0,0,117),(119,'北戴河','beidaihe','B','district','河北',0,0,118),(120,'北关','beiguan','B','district','河南',0,0,119),(121,'北海','beihai','B','city','广西',0,0,120),(122,'北湖','beihu','B','district','湖南',0,0,121),(123,'北京','beijing','B','city','北京',1,1,122),(124,'北林','beilin','B','district','黑龙江',0,0,123),(125,'碑林','beilin','B','district','陕西',0,0,124),(126,'北流','beiliu','B','district','广西',0,0,125),(127,'北仑','beilun','B','district','浙江',0,0,126),(128,'北票','beipiao','B','district','辽宁',0,0,127),(129,'北塔','beita','B','district','湖南',0,0,128),(130,'北屯','beitun','B','city','新疆',0,0,129),(131,'北镇','beizhen','B','district','辽宁',0,0,130),(132,'蚌埠','bengbu','B','city','安徽',0,0,131),(133,'本溪','benxi','B','city','辽宁',0,0,132),(134,'边坝','bianba','B','district','西藏',0,0,133),(135,'碧江','bijiang','B','district','贵州',0,0,134),(136,'毕节','bijie','B','city','贵州',0,0,135),(137,'滨城','bincheng','B','district','山东',0,0,136),(138,'宾川','binchuan','B','district','云南',0,0,137),(139,'滨海','binhai','B','district','江苏',0,0,138),(140,'滨湖','binhu','B','district','江苏',0,0,139),(141,'滨江','binjiang','B','district','浙江',0,0,140),(142,'宾县','binxian','B','district','黑龙江',0,0,141),(143,'宾阳','binyang','B','district','广西',0,0,142),(144,'滨州','binzhou','B','city','山东',0,0,143),(145,'彬州','binzhou','B','district','陕西',0,0,144),(146,'比如','biru','B','district','西藏',0,0,145),(147,'璧山','bishan','B','district','重庆',0,0,146),(148,'泌阳','biyang','B','district','河南',0,0,147),(149,'博爱','boai','B','district','河南',0,0,148),(150,'博白','bobai','B','district','广西',0,0,149),(151,'博尔塔拉','boertala','B','city','新疆',0,0,150),(152,'博湖','bohu','B','district','新疆',0,0,151),(153,'博乐','bole','B','district','新疆',0,0,152),(154,'勃利','boli','B','district','黑龙江',0,0,153),(155,'博罗','boluo','B','district','广东',0,0,154),(156,'波密','bomi','B','district','西藏',0,0,155),(157,'博山','boshan','B','district','山东',0,0,156),(158,'博望','bowang','B','district','安徽',0,0,157),(159,'博兴','boxing','B','district','山东',0,0,158),(160,'博野','boye','B','district','河北',0,0,159),(161,'亳州','bozhou','B','city','安徽',0,0,160),(162,'播州','bozhou','B','district','贵州',0,0,161),(163,'布尔津','buerjin','B','district','新疆',0,0,162),(164,'布拖','butuo','B','district','四川',0,0,163),(165,'蔡甸','caidian','C','district','湖北',0,0,164),(166,'苍南','cangnan','C','district','浙江',0,0,165),(167,'仓山','cangshan','C','district','福建',0,0,166),(168,'苍梧','cangwu','C','district','广西',0,0,167),(169,'苍溪','cangxi','C','district','四川',0,0,168),(170,'沧县','cangxian','C','district','河北',0,0,169),(171,'沧源','cangyuan','C','district','云南',0,0,170),(172,'沧州','cangzhou','C','city','河北',0,0,171),(173,'曹妃甸','caofeidian','C','district','河北',0,0,172),(174,'曹县','caoxian','C','district','山东',0,0,173),(175,'册亨','ceheng','C','district','贵州',0,0,174),(176,'策勒','celei','C','district','新疆',0,0,175),(177,'曾都','cengdou','C','district','湖北',0,0,176),(178,'岑巩','cengong','C','district','贵州',0,0,177),(179,'岑溪','cenxi','C','district','广西',0,0,178),(180,'察布查尔锡伯','chabuchaerxibo','C','district','新疆',0,0,179),(181,'察哈尔右翼后旗','chahaeryouyihouqi','C','district','内蒙古',0,0,180),(182,'察哈尔右翼前旗','chahaeryouyiqianqi','C','district','内蒙古',0,0,181),(183,'察哈尔右翼中旗','chahaeryouyizhongqi','C','district','内蒙古',0,0,182),(184,'柴桑','chaisang','C','district','江西',0,0,183),(185,'茶陵','chaling','C','district','湖南',0,0,184),(186,'禅城','chancheng','C','district','广东',0,0,185),(187,'长安','changan','C','district','河北',0,0,186),(188,'长春','changchun','C','city','吉林',0,0,187),(189,'常德','changde','C','city','湖南',0,0,188),(190,'昌都','changdou','C','city','西藏',0,0,189),(191,'长海','changhai','C','district','辽宁',0,0,190),(192,'昌吉','changji','C','city','新疆',0,0,191),(193,'昌江','changjiang','C','district','江西',0,0,192),(194,'长乐','changle','C','district','福建',0,0,193),(195,'昌乐','changle','C','district','山东',0,0,194),(196,'昌黎','changli','C','district','河北',0,0,195),(197,'常宁','changning','C','district','湖南',0,0,196),(198,'昌宁','changning','C','district','云南',0,0,197),(199,'昌平','changping','C','district','北京',0,0,198),(200,'长沙','changsha','C','city','湖南',1,0,199),(201,'常山','changshan','C','district','浙江',0,0,200),(202,'长寿','changshou','C','district','重庆',0,0,201),(203,'常熟','changshu','C','district','江苏',0,0,202),(204,'长汀','changting','C','district','福建',0,0,203),(205,'昌图','changtu','C','district','辽宁',0,0,204),(206,'长兴','changxing','C','district','浙江',0,0,205),(207,'昌邑','changyi','C','district','吉林',0,0,206),(208,'长治','changzhi','C','city','山西',0,0,207),(209,'常州','changzhou','C','city','江苏',0,0,208),(210,'瀍河','chanhe','C','district','河南',0,0,209),(211,'潮安','chaoan','C','district','广东',0,0,210),(212,'巢湖','chaohu','C','district','安徽',0,0,211),(213,'潮南','chaonan','C','district','广东',0,0,212),(214,'朝天','chaotian','C','district','四川',0,0,213),(215,'潮阳','chaoyang','C','district','广东',0,0,214),(216,'潮州','chaozhou','C','city','广东',0,0,215),(217,'察雅','chaya','C','district','西藏',0,0,216),(218,'察隅','chayu','C','district','西藏',0,0,217),(219,'陈巴尔虎旗','chenbaerhuqi','C','district','内蒙古',0,0,218),(220,'陈仓','chencang','C','district','陕西',0,0,219),(221,'成安','chengan','C','district','河北',0,0,220),(222,'城北','chengbei','C','district','青海',0,0,221),(223,'城步','chengbu','C','district','湖南',0,0,222),(224,'澄城','chengcheng','C','district','陕西',0,0,223),(225,'承德','chengde','C','city','河北',0,0,224),(226,'城东','chengdong','C','district','青海',0,0,225),(227,'成都','chengdu','C','city','四川',1,0,226),(228,'称多','chengduo','C','district','青海',0,0,227),(229,'呈贡','chenggong','C','district','云南',0,0,228),(230,'城固','chenggu','C','district','陕西',0,0,229),(231,'城关','chengguan','C','district','西藏',0,0,230),(232,'澄海','chenghai','C','district','广东',0,0,231),(233,'成华','chenghua','C','district','四川',0,0,232),(234,'澄江','chengjiang','C','district','云南',0,0,233),(235,'城口','chengkou','C','district','重庆',0,0,234),(236,'澄迈','chengmai','C','city','海南',0,0,235),(237,'成武','chengwu','C','district','山东',0,0,236),(238,'城西','chengxi','C','district','青海',0,0,237),(239,'成县','chengxian','C','district','甘肃',0,0,238),(240,'城厢','chengxiang','C','district','福建',0,0,239),(241,'城阳','chengyang','C','district','山东',0,0,240),(242,'城中','chengzhong','C','district','广西',0,0,241),(243,'城子河','chengzihe','C','district','黑龙江',0,0,242),(244,'辰溪','chenxi','C','district','湖南',0,0,243),(245,'郴州','chenzhou','C','city','湖南',0,0,244),(246,'赤壁','chibi','C','district','湖北',0,0,245),(247,'赤城','chicheng','C','district','河北',0,0,246),(248,'赤峰','chifeng','C','city','内蒙古',0,0,247),(249,'赤坎','chikan','C','district','广东',0,0,248),(250,'茌平','chiping','C','district','山东',0,0,249),(251,'赤水','chishui','C','district','贵州',0,0,250),(252,'池州','chizhou','C','city','安徽',0,0,251),(253,'崇川','chongchuan','C','district','江苏',0,0,252),(254,'崇礼','chongli','C','district','河北',0,0,253),(255,'崇明','chongming','C','district','上海',0,0,254),(256,'重庆','chongqing','C','city','重庆',1,0,255),(257,'崇仁','chongren','C','district','江西',0,0,256),(258,'崇信','chongxin','C','district','甘肃',0,0,257),(259,'崇阳','chongyang','C','district','湖北',0,0,258),(260,'崇义','chongyi','C','district','江西',0,0,259),(261,'崇州','chongzhou','C','district','四川',0,0,260),(262,'崇左','chongzuo','C','city','广西',0,0,261),(263,'川汇','chuanhui','C','district','河南',0,0,262),(264,'船山','chuanshan','C','district','四川',0,0,263),(265,'船营','chuanying','C','district','吉林',0,0,264),(266,'淳安','chunan','C','district','浙江',0,0,265),(267,'淳化','chunhua','C','district','陕西',0,0,266),(268,'楚雄','chuxiong','C','city','云南',0,0,267),(269,'滁州','chuzhou','C','city','安徽',0,0,268),(270,'慈利','cili','C','district','湖南',0,0,269),(271,'慈溪','cixi','C','district','浙江',0,0,270),(272,'磁县','cixian','C','district','河北',0,0,271),(273,'从化','conghua','C','district','广东',0,0,272),(274,'从江','congjiang','C','district','贵州',0,0,273),(275,'丛台','congtai','C','district','河北',0,0,274),(276,'翠屏','cuiping','C','district','四川',0,0,275),(277,'措美','cuomei','C','district','西藏',0,0,276),(278,'错那','cuona','C','district','西藏',0,0,277),(279,'措勤','cuoqin','C','district','西藏',0,0,278),(280,'大安','daan','D','district','吉林',0,0,279),(281,'达坂城','dabancheng','D','district','新疆',0,0,280),(282,'大埔','dabu','D','district','广东',0,0,281),(283,'大厂','dachang','D','district','河北',0,0,282),(284,'大城','dacheng','D','district','河北',0,0,283),(285,'达川','dachuan','D','district','四川',0,0,284),(286,'大东','dadong','D','district','辽宁',0,0,285),(287,'大渡口','dadukou','D','district','重庆',0,0,286),(288,'达尔罕茂明安联合旗','daerhanmaominganlianheqi','D','district','内蒙古',0,0,287),(289,'大方','dafang','D','district','贵州',0,0,288),(290,'大丰','dafeng','D','district','江苏',0,0,289),(291,'大观','daguan','D','district','安徽',0,0,290),(292,'大关','daguan','D','district','云南',0,0,291),(293,'大化','dahua','D','district','广西',0,0,292),(294,'岱山','daishan','D','district','浙江',0,0,293),(295,'代县','daixian','D','district','山西',0,0,294),(296,'岱岳','daiyue','D','district','山东',0,0,295),(297,'达拉特旗','dalateqi','D','district','内蒙古',0,0,296),(298,'大理','dali','D','city','云南',0,0,297),(299,'大荔','dali','D','district','陕西',0,0,298),(300,'大连','dalian','D','city','辽宁',1,0,299),(301,'大名','daming','D','district','河北',0,0,300),(302,'丹巴','danba','D','district','四川',0,0,301),(303,'郸城','dancheng','D','district','河南',0,0,302),(304,'丹东','dandong','D','city','辽宁',0,0,303),(305,'丹凤','danfeng','D','district','陕西',0,0,304),(306,'宕昌','dangchang','D','district','甘肃',0,0,305),(307,'砀山','dangshan','D','district','安徽',0,0,306),(308,'当涂','dangtu','D','district','安徽',0,0,307),(309,'当雄','dangxiong','D','district','西藏',0,0,308),(310,'当阳','dangyang','D','district','湖北',0,0,309),(311,'大宁','daning','D','district','山西',0,0,310),(312,'丹江口','danjiangkou','D','district','湖北',0,0,311),(313,'丹棱','danleng','D','district','四川',0,0,312),(314,'丹徒','dantu','D','district','江苏',0,0,313),(315,'丹阳','danyang','D','district','江苏',0,0,314),(316,'丹寨','danzhai','D','district','贵州',0,0,315),(317,'儋州','danzhou','D','city','海南',0,0,316),(318,'稻城','daocheng','D','district','四川',0,0,317),(319,'道孚','daofu','D','district','四川',0,0,318),(320,'道里','daoli','D','district','黑龙江',0,0,319),(321,'道外','daowai','D','district','黑龙江',0,0,320),(322,'道县','daoxian','D','district','湖南',0,0,321),(323,'道真','daozhen','D','district','贵州',0,0,322),(324,'大庆','daqing','D','city','黑龙江',0,0,323),(325,'大箐山','daqingshan','D','district','黑龙江',0,0,324),(326,'达日','dari','D','district','青海',0,0,325),(327,'大石桥','dashiqiao','D','district','辽宁',0,0,326),(328,'大田','datian','D','district','福建',0,0,327),(329,'大同','datong','D','city','山西',0,0,328),(330,'大通','datong','D','district','安徽',0,0,329),(331,'大洼','dawa','D','district','辽宁',0,0,330),(332,'大悟','dawu','D','district','湖北',0,0,331),(333,'大武口','dawukou','D','district','宁夏',0,0,332),(334,'大祥','daxiang','D','district','湖南',0,0,333),(335,'大新','daxin','D','district','广西',0,0,334),(336,'大兴','daxing','D','district','北京',0,0,335),(337,'大兴安岭','daxinganling','D','city','黑龙江',0,0,336),(338,'大姚','dayao','D','district','云南',0,0,337),(339,'大冶','daye','D','district','湖北',0,0,338),(340,'大邑','dayi','D','district','四川',0,0,339),(341,'大英','daying','D','district','四川',0,0,340),(342,'大余','dayu','D','district','江西',0,0,341),(343,'达州','dazhou','D','city','四川',0,0,342),(344,'大竹','dazhu','D','district','四川',0,0,343),(345,'达孜','dazi','D','district','西藏',0,0,344),(346,'大足','dazu','D','district','重庆',0,0,345),(347,'德安','dean','D','district','江西',0,0,346),(348,'德保','debao','D','district','广西',0,0,347),(349,'德昌','dechang','D','district','四川',0,0,348),(350,'德城','decheng','D','district','山东',0,0,349),(351,'德格','dege','D','district','四川',0,0,350),(352,'德宏','dehong','D','city','云南',0,0,351),(353,'德化','dehua','D','district','福建',0,0,352),(354,'德惠','dehui','D','district','吉林',0,0,353),(355,'德江','dejiang','D','district','贵州',0,0,354),(356,'德令哈','delingha','D','district','青海',0,0,355),(357,'登封','dengfeng','D','district','河南',0,0,356),(358,'磴口','dengkou','D','district','内蒙古',0,0,357),(359,'灯塔','dengta','D','district','辽宁',0,0,358),(360,'邓州','dengzhou','D','district','河南',0,0,359),(361,'德钦','deqin','D','district','云南',0,0,360),(362,'德清','deqing','D','district','浙江',0,0,361),(363,'德庆','deqing','D','district','广东',0,0,362),(364,'得荣','derong','D','district','四川',0,0,363),(365,'德兴','dexing','D','district','江西',0,0,364),(366,'德阳','deyang','D','city','四川',0,0,365),(367,'德州','dezhou','D','city','山东',0,0,366),(368,'电白','dianbai','D','district','广东',0,0,367),(369,'垫江','dianjiang','D','district','重庆',0,0,368),(370,'点军','dianjun','D','district','湖北',0,0,369),(371,'调兵山','diaobingshan','D','district','辽宁',0,0,370),(372,'滴道','didao','D','district','黑龙江',0,0,371),(373,'迭部','diebu','D','district','甘肃',0,0,372),(374,'叠彩','diecai','D','district','广西',0,0,373),(375,'定安','dingan','D','city','海南',0,0,374),(376,'定边','dingbian','D','district','陕西',0,0,375),(377,'鼎城','dingcheng','D','district','湖南',0,0,376),(378,'定海','dinghai','D','district','浙江',0,0,377),(379,'鼎湖','dinghu','D','district','广东',0,0,378),(380,'定结','dingjie','D','district','西藏',0,0,379),(381,'定南','dingnan','D','district','江西',0,0,380),(382,'丁青','dingqing','D','district','西藏',0,0,381),(383,'定日','dingri','D','district','西藏',0,0,382),(384,'定陶','dingtao','D','district','山东',0,0,383),(385,'定西','dingxi','D','city','甘肃',0,0,384),(386,'定襄','dingxiang','D','district','山西',0,0,385),(387,'定兴','dingxing','D','district','河北',0,0,386),(388,'定远','dingyuan','D','district','安徽',0,0,387),(389,'定州','dingzhou','D','district','河北',0,0,388),(390,'迪庆','diqing','D','city','云南',0,0,389),(391,'东安','dongan','D','district','黑龙江',0,0,390),(392,'东宝','dongbao','D','district','湖北',0,0,391),(393,'东昌','dongchang','D','district','吉林',0,0,392),(394,'东昌府','dongchangfu','D','district','山东',0,0,393),(395,'东城','dongcheng','D','district','北京',0,0,394),(396,'东川','dongchuan','D','district','云南',0,0,395),(397,'东阿','donge','D','district','山东',0,0,396),(398,'东方','dongfang','D','city','海南',0,0,397),(399,'东丰','dongfeng','D','district','吉林',0,0,398),(400,'东风','dongfeng','D','district','黑龙江',0,0,399),(401,'东港','donggang','D','district','辽宁',0,0,400),(402,'东莞','dongguan','D','city','广东',0,0,401),(403,'东光','dongguang','D','district','河北',0,0,402),(404,'东海','donghai','D','district','江苏',0,0,403),(405,'东河','donghe','D','district','内蒙古',0,0,404),(406,'东湖','donghu','D','district','江西',0,0,405),(407,'洞口','dongkou','D','district','湖南',0,0,406),(408,'东兰','donglan','D','district','广西',0,0,407),(409,'东丽','dongli','D','district','天津',0,0,408),(410,'东辽','dongliao','D','district','吉林',0,0,409),(411,'东明','dongming','D','district','山东',0,0,410),(412,'东宁','dongning','D','district','黑龙江',0,0,411),(413,'东平','dongping','D','district','山东',0,0,412),(414,'东坡','dongpo','D','district','四川',0,0,413),(415,'东区','dongqu','D','district','四川',0,0,414),(416,'东山','dongshan','D','district','黑龙江',0,0,415),(417,'东胜','dongsheng','D','district','内蒙古',0,0,416),(418,'东台','dongtai','D','district','江苏',0,0,417),(419,'洞头','dongtou','D','district','浙江',0,0,418),(420,'东乌珠穆沁旗','dongwuzhumuqinqi','D','district','内蒙古',0,0,419),(421,'东乡','dongxiang','D','district','江西',0,0,420),(422,'东西湖','dongxihu','D','district','湖北',0,0,421),(423,'东兴','dongxing','D','district','广西',0,0,422),(424,'东阳','dongyang','D','district','浙江',0,0,423),(425,'东营','dongying','D','city','山东',0,0,424),(426,'东源','dongyuan','D','district','广东',0,0,425),(427,'东至','dongzhi','D','district','安徽',0,0,426),(428,'东洲','dongzhou','D','district','辽宁',0,0,427),(429,'都安','douan','D','district','广西',0,0,428),(430,'都昌','douchang','D','district','江西',0,0,429),(431,'都兰','doulan','D','district','青海',0,0,430),(432,'斗门','doumen','D','district','广东',0,0,431),(433,'都匀','douyun','D','district','贵州',0,0,432),(434,'端州','duanzhou','D','district','广东',0,0,433),(435,'杜尔伯特','duerbote','D','district','黑龙江',0,0,434),(436,'堆龙德庆','duilongdeqing','D','district','西藏',0,0,435),(437,'杜集','duji','D','district','安徽',0,0,436),(438,'都江堰','dujiangyan','D','district','四川',0,0,437),(439,'敦化','dunhua','D','district','吉林',0,0,438),(440,'敦煌','dunhuang','D','district','甘肃',0,0,439),(441,'掇刀','duodao','D','district','湖北',0,0,440),(442,'多伦','duolun','D','district','内蒙古',0,0,441),(443,'独山','dushan','D','district','贵州',0,0,442),(444,'独山子','dushanzi','D','district','新疆',0,0,443),(445,'峨边','ebian','E','district','四川',0,0,444),(446,'鄂城','echeng','E','district','湖北',0,0,445),(447,'鄂尔多斯','eerduosi','E','city','内蒙古',0,0,446),(448,'额尔古纳','eerguna','E','district','内蒙古',0,0,447),(449,'额济纳旗','ejinaqi','E','district','内蒙古',0,0,448),(450,'鄂伦春旗','elunchunqi','E','district','内蒙古',0,0,449),(451,'峨眉山','emeishan','E','district','四川',0,0,450),(452,'额敏','emin','E','district','新疆',0,0,451),(453,'恩平','enping','E','district','广东',0,0,452),(454,'恩施','enshi','E','city','湖北',0,0,453),(455,'恩阳','enyang','E','district','四川',0,0,454),(456,'二道','erdao','E','district','吉林',0,0,455),(457,'二道江','erdaojiang','E','district','吉林',0,0,456),(458,'二连浩特','erlianhaote','E','district','内蒙古',0,0,457),(459,'二七','erqi','E','district','河南',0,0,458),(460,'洱源','eryuan','E','district','云南',0,0,459),(461,'峨山','eshan','E','district','云南',0,0,460),(462,'鄂托克旗','etuokeqi','E','district','内蒙古',0,0,461),(463,'鄂托克前旗','etuokeqianqi','E','district','内蒙古',0,0,462),(464,'鄂州','ezhou','E','city','湖北',0,0,463),(465,'法库','faku','F','district','辽宁',0,0,464),(466,'繁昌','fanchang','F','district','安徽',0,0,465),(467,'樊城','fancheng','F','district','湖北',0,0,466),(468,'方城','fangcheng','F','district','河南',0,0,467),(469,'防城','fangcheng','F','district','广西',0,0,468),(470,'防城港','fangchenggang','F','city','广西',0,0,469),(471,'房山','fangshan','F','district','北京',0,0,470),(472,'方山','fangshan','F','district','山西',0,0,471),(473,'房县','fangxian','F','district','湖北',0,0,472),(474,'方正','fangzheng','F','district','黑龙江',0,0,473),(475,'坊子','fangzi','F','district','山东',0,0,474),(476,'范县','fanxian','F','district','河南',0,0,475),(477,'繁峙','fanzhi','F','district','山西',0,0,476),(478,'肥城','feicheng','F','district','山东',0,0,477),(479,'肥东','feidong','F','district','安徽',0,0,478),(480,'肥西','feixi','F','district','安徽',0,0,479),(481,'费县','feixian','F','district','山东',0,0,480),(482,'肥乡','feixiang','F','district','河北',0,0,481),(483,'凤城','fengcheng','F','district','辽宁',0,0,482),(484,'丰城','fengcheng','F','district','江西',0,0,483),(485,'丰都','fengdou','F','district','重庆',0,0,484),(486,'凤冈','fenggang','F','district','贵州',0,0,485),(487,'奉化','fenghua','F','district','浙江',0,0,486),(488,'凤凰','fenghuang','F','district','湖南',0,0,487),(489,'奉节','fengjie','F','district','重庆',0,0,488),(490,'封开','fengkai','F','district','广东',0,0,489),(491,'丰林','fenglin','F','district','黑龙江',0,0,490),(492,'丰满','fengman','F','district','吉林',0,0,491),(493,'丰南','fengnan','F','district','河北',0,0,492),(494,'丰宁','fengning','F','district','河北',0,0,493),(495,'凤庆','fengqing','F','district','云南',0,0,494),(496,'封丘','fengqiu','F','district','河南',0,0,495),(497,'凤泉','fengquan','F','district','河南',0,0,496),(498,'丰润','fengrun','F','district','河北',0,0,497),(499,'凤山','fengshan','F','district','广西',0,0,498),(500,'丰顺','fengshun','F','district','广东',0,0,499),(501,'丰台','fengtai','F','district','北京',0,0,500),(502,'凤台','fengtai','F','district','安徽',0,0,501),(503,'奉贤','fengxian','F','district','上海',0,0,502),(504,'丰县','fengxian','F','district','江苏',0,0,503),(505,'凤县','fengxian','F','district','陕西',0,0,504),(506,'凤翔','fengxiang','F','district','陕西',0,0,505),(507,'奉新','fengxin','F','district','江西',0,0,506),(508,'凤阳','fengyang','F','district','安徽',0,0,507),(509,'丰泽','fengze','F','district','福建',0,0,508),(510,'丰镇','fengzhen','F','district','内蒙古',0,0,509),(511,'汾西','fenxi','F','district','山西',0,0,510),(512,'汾阳','fenyang','F','district','山西',0,0,511),(513,'分宜','fenyi','F','district','江西',0,0,512),(514,'佛山','foshan','F','city','广东',0,0,513),(515,'福安','fuan','F','district','福建',0,0,514),(516,'阜城','fucheng','F','district','河北',0,0,515),(517,'涪城','fucheng','F','district','四川',0,0,516),(518,'富川','fuchuan','F','district','广西',0,0,517),(519,'福鼎','fuding','F','district','福建',0,0,518),(520,'扶风','fufeng','F','district','陕西',0,0,519),(521,'佛冈','fugang','F','district','广东',0,0,520),(522,'福贡','fugong','F','district','云南',0,0,521),(523,'扶沟','fugou','F','district','河南',0,0,522),(524,'府谷','fugu','F','district','陕西',0,0,523),(525,'福海','fuhai','F','district','新疆',0,0,524),(526,'富锦','fujin','F','district','黑龙江',0,0,525),(527,'阜康','fukang','F','district','新疆',0,0,526),(528,'富拉尔基','fulaerji','F','district','黑龙江',0,0,527),(529,'浮梁','fuliang','F','district','江西',0,0,528),(530,'涪陵','fuling','F','district','重庆',0,0,529),(531,'福绵','fumian','F','district','广西',0,0,530),(532,'富民','fumin','F','district','云南',0,0,531),(533,'阜南','funan','F','district','安徽',0,0,532),(534,'抚宁','funing','F','district','河北',0,0,533),(535,'阜宁','funing','F','district','江苏',0,0,534),(536,'富宁','funing','F','district','云南',0,0,535),(537,'阜平','fuping','F','district','河北',0,0,536),(538,'富平','fuping','F','district','陕西',0,0,537),(539,'佛坪','fuping','F','district','陕西',0,0,538),(540,'福清','fuqing','F','district','福建',0,0,539),(541,'福泉','fuquan','F','district','贵州',0,0,540),(542,'芙蓉','furong','F','district','湖南',0,0,541),(543,'浮山','fushan','F','district','山西',0,0,542),(544,'福山','fushan','F','district','山东',0,0,543),(545,'抚顺','fushun','F','city','辽宁',0,0,544),(546,'富顺','fushun','F','district','四川',0,0,545),(547,'抚松','fusong','F','district','吉林',0,0,546),(548,'扶绥','fusui','F','district','广西',0,0,547),(549,'福田','futian','F','district','广东',0,0,548),(550,'富县','fuxian','F','district','陕西',0,0,549),(551,'阜新','fuxin','F','city','辽宁',0,0,550),(552,'复兴','fuxing','F','district','河北',0,0,551),(553,'富阳','fuyang','F','district','浙江',0,0,552),(554,'阜阳','fuyang','F','city','安徽',0,0,553),(555,'扶余','fuyu','F','district','吉林',0,0,554),(556,'富裕','fuyu','F','district','黑龙江',0,0,555),(557,'抚远','fuyuan','F','district','黑龙江',0,0,556),(558,'富源','fuyuan','F','district','云南',0,0,557),(559,'富蕴','fuyun','F','district','新疆',0,0,558),(560,'福州','fuzhou','F','city','福建',1,0,559),(561,'抚州','fuzhou','F','city','江西',0,0,560),(562,'噶尔','gaer','G','district','西藏',0,0,561),(563,'改则','gaize','G','district','西藏',0,0,562),(564,'盖州','gaizhou','G','district','辽宁',0,0,563),(565,'甘德','gande','G','district','青海',0,0,564),(566,'岗巴','gangba','G','district','西藏',0,0,565),(567,'港北','gangbei','G','district','广西',0,0,566),(568,'刚察','gangcha','G','district','青海',0,0,567),(569,'钢城','gangcheng','G','district','山东',0,0,568),(570,'港口','gangkou','G','district','广西',0,0,569),(571,'港南','gangnan','G','district','广西',0,0,570),(572,'甘谷','gangu','G','district','甘肃',0,0,571),(573,'甘井子','ganjingzi','G','district','辽宁',0,0,572),(574,'甘洛','ganluo','G','district','四川',0,0,573),(575,'甘南','gannan','G','district','黑龙江',0,0,574),(576,'甘泉','ganquan','G','district','陕西',0,0,575),(577,'赣县','ganxian','G','district','江西',0,0,576),(578,'赣榆','ganyu','G','district','江苏',0,0,577),(579,'赣州','ganzhou','G','city','江西',0,0,578),(580,'甘州','ganzhou','G','district','甘肃',0,0,579),(581,'甘孜','ganzi','G','city','四川',0,0,580),(582,'高安','gaoan','G','district','江西',0,0,581),(583,'高碑店','gaobeidian','G','district','河北',0,0,582),(584,'高昌','gaochang','G','district','新疆',0,0,583),(585,'藁城','gaocheng','G','district','河北',0,0,584),(586,'高淳','gaochun','G','district','江苏',0,0,585),(587,'高港','gaogang','G','district','江苏',0,0,586),(588,'皋兰','gaolan','G','district','甘肃',0,0,587),(589,'高陵','gaoling','G','district','陕西',0,0,588),(590,'高密','gaomi','G','district','山东',0,0,589),(591,'高明','gaoming','G','district','广东',0,0,590),(592,'高平','gaoping','G','district','山西',0,0,591),(593,'高坪','gaoping','G','district','四川',0,0,592),(594,'高青','gaoqing','G','district','山东',0,0,593),(595,'高台','gaotai','G','district','甘肃',0,0,594),(596,'高唐','gaotang','G','district','山东',0,0,595),(597,'高县','gaoxian','G','district','四川',0,0,596),(598,'高雄','gaoxiong','G','district','台湾省',0,0,597),(599,'高阳','gaoyang','G','district','河北',0,0,598),(600,'高要','gaoyao','G','district','广东',0,0,599),(601,'高邑','gaoyi','G','district','河北',0,0,600),(602,'高邮','gaoyou','G','district','江苏',0,0,601),(603,'高州','gaozhou','G','district','广东',0,0,602),(604,'格尔木','geermu','G','district','青海',0,0,603),(605,'革吉','geji','G','district','西藏',0,0,604),(606,'个旧','gejiu','G','district','云南',0,0,605),(607,'耿马','gengma','G','district','云南',0,0,606),(608,'根河','genhe','G','district','内蒙古',0,0,607),(609,'公安','gongan','G','district','湖北',0,0,608),(610,'工布江达','gongbujiangda','G','district','西藏',0,0,609),(611,'恭城','gongcheng','G','district','广西',0,0,610),(612,'贡嘎','gongga','G','district','西藏',0,0,611),(613,'共和','gonghe','G','district','青海',0,0,612),(614,'贡井','gongjing','G','district','四川',0,0,613),(615,'贡觉','gongjue','G','district','西藏',0,0,614),(616,'巩留','gongliu','G','district','新疆',0,0,615),(617,'工农','gongnong','G','district','黑龙江',0,0,616),(618,'共青城','gongqingcheng','G','district','江西',0,0,617),(619,'贡山','gongshan','G','district','云南',0,0,618),(620,'拱墅','gongshu','G','district','浙江',0,0,619),(621,'珙县','gongxian','G','district','四川',0,0,620),(622,'巩义','gongyi','G','district','河南',0,0,621),(623,'弓长岭','gongzhangling','G','district','辽宁',0,0,622),(624,'公主岭','gongzhuling','G','district','吉林',0,0,623),(625,'固安','guan','G','district','河北',0,0,624),(626,'管城','guancheng','G','district','河南',0,0,625),(627,'官渡','guandu','G','district','云南',0,0,626),(628,'广安','guangan','G','city','四川',0,0,627),(629,'广昌','guangchang','G','district','江西',0,0,628),(630,'广德','guangde','G','district','安徽',0,0,629),(631,'广丰','guangfeng','G','district','江西',0,0,630),(632,'广汉','guanghan','G','district','四川',0,0,631),(633,'广河','guanghe','G','district','甘肃',0,0,632),(634,'广灵','guangling','G','district','山西',0,0,633),(635,'广陵','guangling','G','district','江苏',0,0,634),(636,'光明','guangming','G','district','广东',0,0,635),(637,'广南','guangnan','G','district','云南',0,0,636),(638,'广宁','guangning','G','district','广东',0,0,637),(639,'广平','guangping','G','district','河北',0,0,638),(640,'广饶','guangrao','G','district','山东',0,0,639),(641,'光山','guangshan','G','district','河南',0,0,640),(642,'广水','guangshui','G','district','湖北',0,0,641),(643,'广信','guangxin','G','district','江西',0,0,642),(644,'广阳','guangyang','G','district','河北',0,0,643),(645,'广元','guangyuan','G','city','四川',0,0,644),(646,'光泽','guangze','G','district','福建',0,0,645),(647,'广州','guangzhou','G','city','广东',1,0,646),(648,'广宗','guangzong','G','district','河北',0,0,647),(649,'关岭','guanling','G','district','贵州',0,0,648),(650,'灌南','guannan','G','district','江苏',0,0,649),(651,'观山湖','guanshanhu','G','district','贵州',0,0,650),(652,'馆陶','guantao','G','district','河北',0,0,651),(653,'冠县','guanxian','G','district','山东',0,0,652),(654,'灌阳','guanyang','G','district','广西',0,0,653),(655,'灌云','guanyun','G','district','江苏',0,0,654),(656,'瓜州','guazhou','G','district','甘肃',0,0,655),(657,'故城','gucheng','G','district','河北',0,0,656),(658,'谷城','gucheng','G','district','湖北',0,0,657),(659,'古城','gucheng','G','district','云南',0,0,658),(660,'贵池','guichi','G','district','安徽',0,0,659),(661,'贵德','guide','G','district','青海',0,0,660),(662,'贵定','guiding','G','district','贵州',0,0,661),(663,'桂东','guidong','G','district','湖南',0,0,662),(664,'贵港','guigang','G','city','广西',0,0,663),(665,'桂林','guilin','G','city','广西',0,0,664),(666,'贵南','guinan','G','district','青海',0,0,665),(667,'桂平','guiping','G','district','广西',0,0,666),(668,'贵溪','guixi','G','district','江西',0,0,667),(669,'桂阳','guiyang','G','district','湖南',0,0,668),(670,'贵阳','guiyang','G','city','贵州',1,0,669),(671,'古交','gujiao','G','district','山西',0,0,670),(672,'古浪','gulang','G','district','甘肃',0,0,671),(673,'古蔺','gulin','G','district','四川',0,0,672),(674,'鼓楼','gulou','G','district','江苏',0,0,673),(675,'果洛','guoluo','G','city','青海',0,0,674),(676,'固始','gushi','G','district','河南',0,0,675),(677,'姑苏','gusu','G','district','江苏',0,0,676),(678,'古塔','guta','G','district','辽宁',0,0,677),(679,'古田','gutian','G','district','福建',0,0,678),(680,'古县','guxian','G','district','山西',0,0,679),(681,'固阳','guyang','G','district','内蒙古',0,0,680),(682,'古冶','guye','G','district','河北',0,0,681),(683,'沽源','guyuan','G','district','河北',0,0,682),(684,'固原','guyuan','G','city','宁夏',0,0,683),(685,'古丈','guzhang','G','district','湖南',0,0,684),(686,'固镇','guzhen','G','district','安徽',0,0,685),(687,'哈巴河','habahe','H','district','新疆',0,0,686),(688,'哈尔滨','haerbin','H','city','黑龙江',1,0,687),(689,'海安','haian','H','district','江苏',0,0,688),(690,'海北','haibei','H','city','青海',0,0,689),(691,'海勃湾','haibowan','H','district','内蒙古',0,0,690),(692,'海沧','haicang','H','district','福建',0,0,691),(693,'海城','haicheng','H','district','辽宁',0,0,692),(694,'海淀','haidian','H','district','北京',0,0,693),(695,'海东','haidong','H','city','青海',0,0,694),(696,'海丰','haifeng','H','district','广东',0,0,695),(697,'海港','haigang','H','district','河北',0,0,696),(698,'海口','haikou','H','city','海南',0,0,697),(699,'海拉尔','hailaer','H','district','内蒙古',0,0,698),(700,'海林','hailin','H','district','黑龙江',0,0,699),(701,'海陵','hailing','H','district','江苏',0,0,700),(702,'海伦','hailun','H','district','黑龙江',0,0,701),(703,'海门','haimen','H','district','江苏',0,0,702),(704,'海南','hainan','H','district','内蒙古',0,0,703),(705,'海宁','haining','H','district','浙江',0,0,704),(706,'海曙','haishu','H','district','浙江',0,0,705),(707,'海棠','haitang','H','district','海南',0,0,706),(708,'海西','haixi','H','city','青海',0,0,707),(709,'海兴','haixing','H','district','河北',0,0,708),(710,'海盐','haiyan','H','district','浙江',0,0,709),(711,'海晏','haiyan','H','district','青海',0,0,710),(712,'海阳','haiyang','H','district','山东',0,0,711),(713,'海原','haiyuan','H','district','宁夏',0,0,712),(714,'海州','haizhou','H','district','辽宁',0,0,713),(715,'海珠','haizhu','H','district','广东',0,0,714),(716,'哈密','hami','H','city','新疆',0,0,715),(717,'汉滨','hanbin','H','district','陕西',0,0,716),(718,'韩城','hancheng','H','district','陕西',0,0,717),(719,'汉川','hanchuan','H','district','湖北',0,0,718),(720,'邯郸','handan','H','city','河北',0,0,719),(721,'杭锦后旗','hangjinhouqi','H','district','内蒙古',0,0,720),(722,'杭锦旗','hangjinqi','H','district','内蒙古',0,0,721),(723,'杭州','hangzhou','H','city','浙江',1,0,722),(724,'邗江','hanjiang','H','district','江苏',0,0,723),(725,'涵江','hanjiang','H','district','福建',0,0,724),(726,'汉南','hannan','H','district','湖北',0,0,725),(727,'邯山','hanshan','H','district','河北',0,0,726),(728,'含山','hanshan','H','district','安徽',0,0,727),(729,'汉寿','hanshou','H','district','湖南',0,0,728),(730,'汉台','hantai','H','district','陕西',0,0,729),(731,'寒亭','hanting','H','district','山东',0,0,730),(732,'汉阳','hanyang','H','district','湖北',0,0,731),(733,'汉阴','hanyin','H','district','陕西',0,0,732),(734,'汉源','hanyuan','H','district','四川',0,0,733),(735,'汉中','hanzhong','H','city','陕西',0,0,734),(736,'濠江','haojiang','H','district','广东',0,0,735),(737,'河北','hebei','H','district','天津',0,0,736),(738,'鹤壁','hebi','H','city','河南',0,0,737),(739,'和布克赛尔','hebukesaier','H','district','新疆',0,0,738),(740,'鹤城','hecheng','H','district','湖南',0,0,739),(741,'河池','hechi','H','city','广西',0,0,740),(742,'合川','hechuan','H','district','重庆',0,0,741),(743,'河东','hedong','H','district','天津',0,0,742),(744,'合肥','hefei','H','city','安徽',1,0,743),(745,'鹤峰','hefeng','H','district','湖北',0,0,744),(746,'鹤岗','hegang','H','city','黑龙江',0,0,745),(747,'黑河','heihe','H','city','黑龙江',0,0,746),(748,'黑山','heishan','H','district','辽宁',0,0,747),(749,'黑水','heishui','H','district','四川',0,0,748),(750,'河间','hejian','H','district','河北',0,0,749),(751,'合江','hejiang','H','district','四川',0,0,750),(752,'河津','hejin','H','district','山西',0,0,751),(753,'和静','hejing','H','district','新疆',0,0,752),(754,'河口','hekou','H','district','山东',0,0,753),(755,'贺兰','helan','H','district','宁夏',0,0,754),(756,'和林格尔','helingeer','H','district','内蒙古',0,0,755),(757,'和龙','helong','H','district','吉林',0,0,756),(758,'河南','henan','H','district','青海',0,0,757),(759,'衡东','hengdong','H','district','湖南',0,0,758),(760,'横峰','hengfeng','H','district','江西',0,0,759),(761,'衡南','hengnan','H','district','湖南',0,0,760),(762,'恒山','hengshan','H','district','黑龙江',0,0,761),(763,'衡山','hengshan','H','district','湖南',0,0,762),(764,'横山','hengshan','H','district','陕西',0,0,763),(765,'衡水','hengshui','H','city','河北',0,0,764),(766,'衡阳','hengyang','H','city','湖南',0,0,765),(767,'横州','hengzhou','H','district','广西',0,0,766),(768,'和平','heping','H','district','天津',0,0,767),(769,'合浦','hepu','H','district','广西',0,0,768),(770,'鹤庆','heqing','H','district','云南',0,0,769),(771,'河曲','hequ','H','district','山西',0,0,770),(772,'鹤山','heshan','H','district','河南',0,0,771),(773,'赫山','heshan','H','district','湖南',0,0,772),(774,'合山','heshan','H','district','广西',0,0,773),(775,'合水','heshui','H','district','甘肃',0,0,774),(776,'和顺','heshun','H','district','山西',0,0,775),(777,'和硕','heshuo','H','district','新疆',0,0,776),(778,'荷塘','hetang','H','district','湖南',0,0,777),(779,'和田','hetian','H','city','新疆',0,0,778),(780,'河西','hexi','H','district','天津',0,0,779),(781,'和县','hexian','H','district','安徽',0,0,780),(782,'合阳','heyang','H','district','陕西',0,0,781),(783,'河源','heyuan','H','city','广东',0,0,782),(784,'菏泽','heze','H','city','山东',0,0,783),(785,'赫章','hezhang','H','district','贵州',0,0,784),(786,'和政','hezheng','H','district','甘肃',0,0,785),(787,'贺州','hezhou','H','city','广西',0,0,786),(788,'合作','hezuo','H','district','甘肃',0,0,787),(789,'红安','hongan','H','district','湖北',0,0,788),(790,'洪洞','hongdong','H','district','山西',0,0,789),(791,'红岗','honggang','H','district','黑龙江',0,0,790),(792,'红古','honggu','H','district','甘肃',0,0,791),(793,'红谷滩','honggutan','H','district','江西',0,0,792),(794,'红河','honghe','H','city','云南',0,0,793),(795,'洪湖','honghu','H','district','湖北',0,0,794),(796,'红花岗','honghuagang','H','district','贵州',0,0,795),(797,'洪江','hongjiang','H','district','湖南',0,0,796),(798,'虹口','hongkou','H','district','上海',0,0,797),(799,'红旗','hongqi','H','district','河南',0,0,798),(800,'红桥','hongqiao','H','district','天津',0,0,799),(801,'红山','hongshan','H','district','内蒙古',0,0,800),(802,'洪山','hongshan','H','district','湖北',0,0,801),(803,'红寺堡','hongsibao','H','district','宁夏',0,0,802),(804,'红塔','hongta','H','district','云南',0,0,803),(805,'宏伟','hongwei','H','district','辽宁',0,0,804),(806,'洪雅','hongya','H','district','四川',0,0,805),(807,'红原','hongyuan','H','district','四川',0,0,806),(808,'洪泽','hongze','H','district','江苏',0,0,807),(809,'侯马','houma','H','district','山西',0,0,808),(810,'华安','huaan','H','district','福建',0,0,809),(811,'华池','huachi','H','district','甘肃',0,0,810),(812,'桦川','huachuan','H','district','黑龙江',0,0,811),(813,'化德','huade','H','district','内蒙古',0,0,812),(814,'桦甸','huadian','H','district','吉林',0,0,813),(815,'花都','huadou','H','district','广东',0,0,814),(816,'怀安','huaian','H','district','河北',0,0,815),(817,'淮安','huaian','H','city','江苏',0,0,816),(818,'淮北','huaibei','H','city','安徽',0,0,817),(819,'淮滨','huaibin','H','district','河南',0,0,818),(820,'怀化','huaihua','H','city','湖南',0,0,819),(821,'怀集','huaiji','H','district','广东',0,0,820),(822,'怀来','huailai','H','district','河北',0,0,821),(823,'淮南','huainan','H','city','安徽',0,0,822),(824,'怀宁','huaining','H','district','安徽',0,0,823),(825,'怀仁','huairen','H','district','山西',0,0,824),(826,'怀柔','huairou','H','district','北京',0,0,825),(827,'淮上','huaishang','H','district','安徽',0,0,826),(828,'淮阳','huaiyang','H','district','河南',0,0,827),(829,'淮阴','huaiyin','H','district','江苏',0,0,828),(830,'槐荫','huaiyin','H','district','山东',0,0,829),(831,'怀远','huaiyuan','H','district','安徽',0,0,830),(832,'华龙','hualong','H','district','河南',0,0,831),(833,'化隆','hualong','H','district','青海',0,0,832),(834,'桦南','huanan','H','district','黑龙江',0,0,833),(835,'环翠','huancui','H','district','山东',0,0,834),(836,'潢川','huangchuan','H','district','河南',0,0,835),(837,'黄岛','huangdao','H','district','山东',0,0,836),(838,'黄冈','huanggang','H','city','湖北',0,0,837),(839,'皇姑','huanggu','H','district','辽宁',0,0,838),(840,'黄骅','huanghua','H','district','河北',0,0,839),(841,'黄陵','huangling','H','district','陕西',0,0,840),(842,'黄龙','huanglong','H','district','陕西',0,0,841),(843,'黄梅','huangmei','H','district','湖北',0,0,842),(844,'黄南','huangnan','H','city','青海',0,0,843),(845,'黄陂','huangpi','H','district','湖北',0,0,844),(846,'黄平','huangping','H','district','贵州',0,0,845),(847,'黄浦','huangpu','H','district','上海',0,0,846),(848,'黄埔','huangpu','H','district','广东',0,0,847),(849,'黄山','huangshan','H','city','安徽',0,0,848),(850,'黄石','huangshi','H','city','湖北',0,0,849),(851,'黄石港','huangshigang','H','district','湖北',0,0,850),(852,'黄岩','huangyan','H','district','浙江',0,0,851),(853,'湟源','huangyuan','H','district','青海',0,0,852),(854,'湟中','huangzhong','H','district','青海',0,0,853),(855,'黄州','huangzhou','H','district','湖北',0,0,854),(856,'华宁','huaning','H','district','云南',0,0,855),(857,'环江','huanjiang','H','district','广西',0,0,856),(858,'桓仁','huanren','H','district','辽宁',0,0,857),(859,'桓台','huantai','H','district','山东',0,0,858),(860,'环县','huanxian','H','district','甘肃',0,0,859),(861,'华坪','huaping','H','district','云南',0,0,860),(862,'华容','huarong','H','district','湖北',0,0,861),(863,'花山','huashan','H','district','安徽',0,0,862),(864,'华亭','huating','H','district','甘肃',0,0,863),(865,'花溪','huaxi','H','district','贵州',0,0,864),(866,'滑县','huaxian','H','district','河南',0,0,865),(867,'华阴','huayin','H','district','陕西',0,0,866),(868,'华蓥','huaying','H','district','四川',0,0,867),(869,'花垣','huayuan','H','district','湖南',0,0,868),(870,'化州','huazhou','H','district','广东',0,0,869),(871,'华州','huazhou','H','district','陕西',0,0,870),(872,'湖滨','hubin','H','district','河南',0,0,871),(873,'壶关','huguan','H','district','山西',0,0,872),(874,'呼和浩特','huhehaote','H','city','内蒙古',0,0,873),(875,'惠安','huian','H','district','福建',0,0,874),(876,'会昌','huichang','H','district','江西',0,0,875),(877,'惠城','huicheng','H','district','广东',0,0,876),(878,'汇川','huichuan','H','district','贵州',0,0,877),(879,'珲春','huichun','H','district','吉林',0,0,878),(880,'惠东','huidong','H','district','广东',0,0,879),(881,'会东','huidong','H','district','四川',0,0,880),(882,'惠济','huiji','H','district','河南',0,0,881),(883,'惠来','huilai','H','district','广东',0,0,882),(884,'会理','huili','H','district','四川',0,0,883),(885,'回民','huimin','H','district','内蒙古',0,0,884),(886,'惠民','huimin','H','district','山东',0,0,885),(887,'辉南','huinan','H','district','吉林',0,0,886),(888,'会宁','huining','H','district','甘肃',0,0,887),(889,'惠农','huinong','H','district','宁夏',0,0,888),(890,'惠山','huishan','H','district','江苏',0,0,889),(891,'惠水','huishui','H','district','贵州',0,0,890),(892,'会同','huitong','H','district','湖南',0,0,891),(893,'辉县','huixian','H','district','河南',0,0,892),(894,'徽县','huixian','H','district','甘肃',0,0,893),(895,'惠阳','huiyang','H','district','广东',0,0,894),(896,'会泽','huize','H','district','云南',0,0,895),(897,'徽州','huizhou','H','district','安徽',0,0,896),(898,'惠州','huizhou','H','city','广东',0,0,897),(899,'湖口','hukou','H','district','江西',0,0,898),(900,'呼兰','hulan','H','district','黑龙江',0,0,899),(901,'湖里','huli','H','district','福建',0,0,900),(902,'虎林','hulin','H','district','黑龙江',0,0,901),(903,'葫芦岛','huludao','H','city','辽宁',0,0,902),(904,'呼伦贝尔','hulunbeier','H','city','内蒙古',0,0,903),(905,'呼玛','huma','H','district','黑龙江',0,0,904),(906,'浑江','hunjiang','H','district','吉林',0,0,905),(907,'浑南','hunnan','H','district','辽宁',0,0,906),(908,'浑源','hunyuan','H','district','山西',0,0,907),(909,'霍城','huocheng','H','district','新疆',0,0,908),(910,'霍尔果斯','huoerguosi','H','district','新疆',0,0,909),(911,'获嘉','huojia','H','district','河南',0,0,910),(912,'霍林郭勒','huolinguolei','H','district','内蒙古',0,0,911),(913,'霍邱','huoqiu','H','district','安徽',0,0,912),(914,'霍山','huoshan','H','district','安徽',0,0,913),(915,'霍州','huozhou','H','district','山西',0,0,914),(916,'虎丘','huqiu','H','district','江苏',0,0,915),(917,'呼图壁','hutubi','H','district','新疆',0,0,916),(918,'胡杨河','huyanghe','H','city','新疆',0,0,917),(919,'鄠邑','huyi','H','district','陕西',0,0,918),(920,'呼中','huzhong','H','district','黑龙江',0,0,919),(921,'湖州','huzhou','H','city','浙江',0,0,920),(922,'互助','huzhu','H','district','青海',0,0,921),(923,'加查','jiacha','J','district','西藏',0,0,922),(924,'嘉定','jiading','J','district','上海',0,0,923),(925,'加格达奇','jiagedaqi','J','district','黑龙江',0,0,924),(926,'嘉禾','jiahe','J','district','湖南',0,0,925),(927,'夹江','jiajiang','J','district','四川',0,0,926),(928,'嘉黎','jiali','J','district','西藏',0,0,927),(929,'嘉陵','jialing','J','district','四川',0,0,928),(930,'佳木斯','jiamusi','J','city','黑龙江',0,0,929),(931,'集安','jian','J','district','吉林',0,0,930),(932,'吉安','jian','J','city','江西',0,0,931),(933,'建安','jianan','J','district','河南',0,0,932),(934,'尖草坪','jiancaoping','J','district','山西',0,0,933),(935,'建昌','jianchang','J','district','辽宁',0,0,934),(936,'剑川','jianchuan','J','district','云南',0,0,935),(937,'建德','jiande','J','district','浙江',0,0,936),(938,'江岸','jiangan','J','district','湖北',0,0,937),(939,'江安','jiangan','J','district','四川',0,0,938),(940,'江北','jiangbei','J','district','浙江',0,0,939),(941,'江城','jiangcheng','J','district','广东',0,0,940),(942,'江川','jiangchuan','J','district','云南',0,0,941),(943,'江达','jiangda','J','district','西藏',0,0,942),(944,'江都','jiangdu','J','district','江苏',0,0,943),(945,'剑阁','jiange','J','district','四川',0,0,944),(946,'江海','jianghai','J','district','广东',0,0,945),(947,'江汉','jianghan','J','district','湖北',0,0,946),(948,'江华','jianghua','J','district','湖南',0,0,947),(949,'江津','jiangjin','J','district','重庆',0,0,948),(950,'江口','jiangkou','J','district','贵州',0,0,949),(951,'将乐','jiangle','J','district','福建',0,0,950),(952,'江陵','jiangling','J','district','湖北',0,0,951),(953,'江门','jiangmen','J','city','广东',0,0,952),(954,'江南','jiangnan','J','district','广西',0,0,953),(955,'江宁','jiangning','J','district','江苏',0,0,954),(956,'江山','jiangshan','J','district','浙江',0,0,955),(957,'江夏','jiangxia','J','district','湖北',0,0,956),(958,'绛县','jiangxian','J','district','山西',0,0,957),(959,'姜堰','jiangyan','J','district','江苏',0,0,958),(960,'江阳','jiangyang','J','district','四川',0,0,959),(961,'江阴','jiangyin','J','district','江苏',0,0,960),(962,'江永','jiangyong','J','district','湖南',0,0,961),(963,'江油','jiangyou','J','district','四川',0,0,962),(964,'江源','jiangyuan','J','district','吉林',0,0,963),(965,'江州','jiangzhou','J','district','广西',0,0,964),(966,'江孜','jiangzi','J','district','西藏',0,0,965),(967,'剑河','jianhe','J','district','贵州',0,0,966),(968,'建湖','jianhu','J','district','江苏',0,0,967),(969,'建华','jianhua','J','district','黑龙江',0,0,968),(970,'监利','jianli','J','district','湖北',0,0,969),(971,'建宁','jianning','J','district','福建',0,0,970),(972,'建瓯','jianou','J','district','福建',0,0,971),(973,'建平','jianping','J','district','辽宁',0,0,972),(974,'尖山','jianshan','J','district','黑龙江',0,0,973),(975,'建始','jianshi','J','district','湖北',0,0,974),(976,'建水','jianshui','J','district','云南',0,0,975),(977,'涧西','jianxi','J','district','河南',0,0,976),(978,'建阳','jianyang','J','district','福建',0,0,977),(979,'简阳','jianyang','J','district','四川',0,0,978),(980,'建邺','jianye','J','district','江苏',0,0,979),(981,'尖扎','jianzha','J','district','青海',0,0,980),(982,'交城','jiaocheng','J','district','山西',0,0,981),(983,'蕉城','jiaocheng','J','district','福建',0,0,982),(984,'蛟河','jiaohe','J','district','吉林',0,0,983),(985,'椒江','jiaojiang','J','district','浙江',0,0,984),(986,'交口','jiaokou','J','district','山西',0,0,985),(987,'蕉岭','jiaoling','J','district','广东',0,0,986),(988,'胶州','jiaozhou','J','district','山东',0,0,987),(989,'焦作','jiaozuo','J','city','河南',0,0,988),(990,'嘉善','jiashan','J','district','浙江',0,0,989),(991,'伽师','jiashi','J','district','新疆',0,0,990),(992,'贾汪','jiawang','J','district','江苏',0,0,991),(993,'郏县','jiaxian','J','district','河南',0,0,992),(994,'佳县','jiaxian','J','district','陕西',0,0,993),(995,'嘉祥','jiaxiang','J','district','山东',0,0,994),(996,'嘉兴','jiaxing','J','city','浙江',0,0,995),(997,'嘉义','jiayi','J','district','台湾省',0,0,996),(998,'嘉荫','jiayin','J','district','黑龙江',0,0,997),(999,'嘉鱼','jiayu','J','district','湖北',0,0,998),(1000,'嘉峪关','jiayuguan','J','city','甘肃',0,0,999),(1001,'鸡东','jidong','J','district','黑龙江',0,0,1000),(1002,'揭东','jiedong','J','district','广东',0,0,1001),(1003,'解放','jiefang','J','district','河南',0,0,1002),(1004,'界首','jieshou','J','district','安徽',0,0,1003),(1005,'揭西','jiexi','J','district','广东',0,0,1004),(1006,'介休','jiexiu','J','district','山西',0,0,1005),(1007,'揭阳','jieyang','J','city','广东',0,0,1006),(1008,'鸡冠','jiguan','J','district','黑龙江',0,0,1007),(1009,'吉林','jilin','J','city','吉林',0,0,1008),(1010,'吉隆','jilong','J','district','西藏',0,0,1009),(1011,'基隆','jilong','J','district','台湾省',0,0,1010),(1012,'集美','jimei','J','district','福建',0,0,1011),(1013,'即墨','jimo','J','district','山东',0,0,1012),(1014,'吉木乃','jimunai','J','district','新疆',0,0,1013),(1015,'吉木萨尔','jimusaer','J','district','新疆',0,0,1014),(1016,'金安','jinan','J','district','安徽',0,0,1015),(1017,'晋安','jinan','J','district','福建',0,0,1016),(1018,'济南','jinan','J','city','山东',1,0,1017),(1019,'金昌','jinchang','J','city','甘肃',0,0,1018),(1020,'晋城','jincheng','J','city','山西',0,0,1019),(1021,'金城江','jinchengjiang','J','district','广西',0,0,1020),(1022,'金川','jinchuan','J','district','四川',0,0,1021),(1023,'金东','jindong','J','district','浙江',0,0,1022),(1024,'金凤','jinfeng','J','district','宁夏',0,0,1023),(1025,'静安','jingan','J','district','上海',0,0,1024),(1026,'靖安','jingan','J','district','江西',0,0,1025),(1027,'靖边','jingbian','J','district','陕西',0,0,1026),(1028,'泾川','jingchuan','J','district','甘肃',0,0,1027),(1029,'旌德','jingde','J','district','安徽',0,0,1028),(1030,'景德镇','jingdezhen','J','city','江西',0,0,1029),(1031,'景东','jingdong','J','district','云南',0,0,1030),(1032,'井冈山','jinggangshan','J','district','江西',0,0,1031),(1033,'景谷','jinggu','J','district','云南',0,0,1032),(1034,'静海','jinghai','J','district','天津',0,0,1033),(1035,'精河','jinghe','J','district','新疆',0,0,1034),(1036,'景洪','jinghong','J','district','云南',0,0,1035),(1037,'镜湖','jinghu','J','district','安徽',0,0,1036),(1038,'靖江','jingjiang','J','district','江苏',0,0,1037),(1039,'京口','jingkou','J','district','江苏',0,0,1038),(1040,'静乐','jingle','J','district','山西',0,0,1039),(1041,'荆门','jingmen','J','city','湖北',0,0,1040),(1042,'景宁','jingning','J','district','浙江',0,0,1041),(1043,'静宁','jingning','J','district','甘肃',0,0,1042),(1044,'京山','jingshan','J','district','湖北',0,0,1043),(1045,'景泰','jingtai','J','district','甘肃',0,0,1044),(1046,'靖西','jingxi','J','district','广西',0,0,1045),(1047,'景县','jingxian','J','district','河北',0,0,1046),(1048,'泾县','jingxian','J','district','安徽',0,0,1047),(1049,'井陉','jingxing','J','district','河北',0,0,1048),(1050,'竞秀','jingxiu','J','district','河北',0,0,1049),(1051,'井研','jingyan','J','district','四川',0,0,1050),(1052,'旌阳','jingyang','J','district','四川',0,0,1051),(1053,'泾阳','jingyang','J','district','陕西',0,0,1052),(1054,'靖宇','jingyu','J','district','吉林',0,0,1053),(1055,'靖远','jingyuan','J','district','甘肃',0,0,1054),(1056,'泾源','jingyuan','J','district','宁夏',0,0,1055),(1057,'荆州','jingzhou','J','city','湖北',0,0,1056),(1058,'靖州','jingzhou','J','district','湖南',0,0,1057),(1059,'金湖','jinhu','J','district','江苏',0,0,1058),(1060,'金华','jinhua','J','city','浙江',0,0,1059),(1061,'集宁','jining','J','district','内蒙古',0,0,1060),(1062,'济宁','jining','J','city','山东',0,0,1061),(1063,'晋江','jinjiang','J','district','福建',0,0,1062),(1064,'锦江','jinjiang','J','district','四川',0,0,1063),(1065,'金口河','jinkouhe','J','district','四川',0,0,1064),(1066,'金林','jinlin','J','district','黑龙江',0,0,1065),(1067,'金门','jinmen','J','district','福建',0,0,1066),(1068,'津南','jinnan','J','district','天津',0,0,1067),(1069,'晋宁','jinning','J','district','云南',0,0,1068),(1070,'金牛','jinniu','J','district','四川',0,0,1069),(1071,'金平','jinping','J','district','广东',0,0,1070),(1072,'锦屏','jinping','J','district','贵州',0,0,1071),(1073,'金沙','jinsha','J','district','贵州',0,0,1072),(1074,'金山','jinshan','J','district','上海',0,0,1073),(1075,'津市','jinshi','J','district','湖南',0,0,1074),(1076,'金水','jinshui','J','district','河南',0,0,1075),(1077,'金塔','jinta','J','district','甘肃',0,0,1076),(1078,'金台','jintai','J','district','陕西',0,0,1077),(1079,'金坛','jintan','J','district','江苏',0,0,1078),(1080,'金堂','jintang','J','district','四川',0,0,1079),(1081,'金湾','jinwan','J','district','广东',0,0,1080),(1082,'金溪','jinxi','J','district','江西',0,0,1081),(1083,'进贤','jinxian','J','district','江西',0,0,1082),(1084,'金乡','jinxiang','J','district','山东',0,0,1083),(1085,'金秀','jinxiu','J','district','广西',0,0,1084),(1086,'金阳','jinyang','J','district','四川',0,0,1085),(1087,'晋源','jinyuan','J','district','山西',0,0,1086),(1088,'缙云','jinyun','J','district','浙江',0,0,1087),(1089,'金寨','jinzhai','J','district','安徽',0,0,1088),(1090,'晋中','jinzhong','J','city','山西',0,0,1089),(1091,'晋州','jinzhou','J','district','河北',0,0,1090),(1092,'金州','jinzhou','J','district','辽宁',0,0,1091),(1093,'锦州','jinzhou','J','city','辽宁',0,0,1092),(1094,'稷山','jishan','J','district','山西',0,0,1093),(1095,'积石山','jishishan','J','district','甘肃',0,0,1094),(1096,'吉首','jishou','J','district','湖南',0,0,1095),(1097,'吉水','jishui','J','district','江西',0,0,1096),(1098,'鸠江','jiujiang','J','district','安徽',0,0,1097),(1099,'九江','jiujiang','J','city','江西',0,0,1098),(1100,'九龙','jiulong','J','district','四川',0,0,1099),(1101,'九龙坡','jiulongpo','J','district','重庆',0,0,1100),(1102,'酒泉','jiuquan','J','city','甘肃',0,0,1101),(1103,'九台','jiutai','J','district','吉林',0,0,1102),(1104,'九原','jiuyuan','J','district','内蒙古',0,0,1103),(1105,'九寨沟','jiuzhaigou','J','district','四川',0,0,1104),(1106,'久治','jiuzhi','J','district','青海',0,0,1105),(1107,'鸡西','jixi','J','city','黑龙江',0,0,1106),(1108,'绩溪','jixi','J','district','安徽',0,0,1107),(1109,'吉县','jixian','J','district','山西',0,0,1108),(1110,'集贤','jixian','J','district','黑龙江',0,0,1109),(1111,'济阳','jiyang','J','district','山东',0,0,1110),(1112,'吉阳','jiyang','J','district','海南',0,0,1111),(1113,'济源','jiyuan','J','city','河南',0,0,1112),(1114,'鸡泽','jize','J','district','河北',0,0,1113),(1115,'蓟州','jizhou','J','district','天津',0,0,1114),(1116,'冀州','jizhou','J','district','河北',0,0,1115),(1117,'吉州','jizhou','J','district','江西',0,0,1116),(1118,'鄄城','juancheng','J','district','山东',0,0,1117),(1119,'巨鹿','julu','J','district','河北',0,0,1118),(1120,'莒南','junan','J','district','山东',0,0,1119),(1121,'筠连','junlian','J','district','四川',0,0,1120),(1122,'君山','junshan','J','district','湖南',0,0,1121),(1123,'句容','jurong','J','district','江苏',0,0,1122),(1124,'莒县','juxian','J','district','山东',0,0,1123),(1125,'巨野','juye','J','district','山东',0,0,1124),(1126,'开封','kaifeng','K','city','河南',0,0,1125),(1127,'开福','kaifu','K','district','湖南',0,0,1126),(1128,'开化','kaihua','K','district','浙江',0,0,1127),(1129,'开江','kaijiang','K','district','四川',0,0,1128),(1130,'凯里','kaili','K','district','贵州',0,0,1129),(1131,'开鲁','kailu','K','district','内蒙古',0,0,1130),(1132,'开平','kaiping','K','district','河北',0,0,1131),(1133,'开阳','kaiyang','K','district','贵州',0,0,1132),(1134,'开原','kaiyuan','K','district','辽宁',0,0,1133),(1135,'开远','kaiyuan','K','district','云南',0,0,1134),(1136,'开州','kaizhou','K','district','重庆',0,0,1135),(1137,'喀喇沁旗','kalaqinqi','K','district','内蒙古',0,0,1136),(1138,'喀喇沁左翼','kalaqinzuoyi','K','district','辽宁',0,0,1137),(1139,'康保','kangbao','K','district','河北',0,0,1138),(1140,'康巴什','kangbashen','K','district','内蒙古',0,0,1139),(1141,'康定','kangding','K','district','四川',0,0,1140),(1142,'康乐','kangle','K','district','甘肃',0,0,1141),(1143,'康马','kangma','K','district','西藏',0,0,1142),(1144,'康平','kangping','K','district','辽宁',0,0,1143),(1145,'康县','kangxian','K','district','甘肃',0,0,1144),(1146,'卡若','karuo','K','district','西藏',0,0,1145),(1147,'喀什','kashi','K','city','新疆',0,0,1146),(1148,'柯城','kecheng','K','district','浙江',0,0,1147),(1149,'克东','kedong','K','district','黑龙江',0,0,1148),(1150,'科尔沁','keerqin','K','district','内蒙古',0,0,1149),(1151,'科尔沁右翼前旗','keerqinyouyiqianqi','K','district','内蒙古',0,0,1150),(1152,'科尔沁右翼中旗','keerqinyouyizhongqi','K','district','内蒙古',0,0,1151),(1153,'科尔沁左翼后旗','keerqinzuoyihouqi','K','district','内蒙古',0,0,1152),(1154,'科尔沁左翼中旗','keerqinzuoyizhongqi','K','district','内蒙古',0,0,1153),(1155,'可克达拉','kekedala','K','city','新疆',0,0,1154),(1156,'克拉玛依','kelamayi','K','city','新疆',0,0,1155),(1157,'岢岚','kelan','K','district','山西',0,0,1156),(1158,'垦利','kenli','K','district','山东',0,0,1157),(1159,'柯坪','keping','K','district','新疆',0,0,1158),(1160,'柯桥','keqiao','K','district','浙江',0,0,1159),(1161,'克山','keshan','K','district','黑龙江',0,0,1160),(1162,'克什克腾旗','keshenketengqi','K','district','内蒙古',0,0,1161),(1163,'克孜勒苏','kezileisu','K','city','新疆',0,0,1162),(1164,'崆峒','kongdong','K','district','甘肃',0,0,1163),(1165,'宽城','kuancheng','K','district','河北',0,0,1164),(1166,'宽甸','kuandian','K','district','辽宁',0,0,1165),(1167,'库车','kuche','K','district','新疆',0,0,1166),(1168,'库尔勒','kuerlei','K','district','新疆',0,0,1167),(1169,'奎屯','kuitun','K','district','新疆',0,0,1168),(1170,'奎文','kuiwen','K','district','山东',0,0,1169),(1171,'库伦旗','kulunqi','K','district','内蒙古',0,0,1170),(1172,'昆都仑','kundoulun','K','district','内蒙古',0,0,1171),(1173,'昆明','kunming','K','city','云南',1,0,1172),(1174,'昆山','kunshan','K','district','江苏',0,0,1173),(1175,'昆玉','kunyu','K','city','新疆',0,0,1174),(1176,'来安','laian','L','district','安徽',0,0,1175),(1177,'来宾','laibin','L','city','广西',0,0,1176),(1178,'来凤','laifeng','L','district','湖北',0,0,1177),(1179,'莱山','laishan','L','district','山东',0,0,1178),(1180,'涞水','laishui','L','district','河北',0,0,1179),(1181,'莱芜','laiwu','L','district','山东',0,0,1180),(1182,'莱西','laixi','L','district','山东',0,0,1181),(1183,'莱阳','laiyang','L','district','山东',0,0,1182),(1184,'涞源','laiyuan','L','district','河北',0,0,1183),(1185,'莱州','laizhou','L','district','山东',0,0,1184),(1186,'澜沧','lancang','L','district','云南',0,0,1185),(1187,'岚皋','langao','L','district','陕西',0,0,1186),(1188,'廊坊','langfang','L','city','河北',0,0,1187),(1189,'浪卡子','langqiazi','L','district','西藏',0,0,1188),(1190,'郎溪','langxi','L','district','安徽',0,0,1189),(1191,'朗县','langxian','L','district','西藏',0,0,1190),(1192,'琅琊','langya','L','district','安徽',0,0,1191),(1193,'阆中','langzhong','L','district','四川',0,0,1192),(1194,'兰考','lankao','L','district','河南',0,0,1193),(1195,'兰陵','lanling','L','district','山东',0,0,1194),(1196,'兰坪','lanping','L','district','云南',0,0,1195),(1197,'岚山','lanshan','L','district','山东',0,0,1196),(1198,'兰山','lanshan','L','district','山东',0,0,1197),(1199,'蓝山','lanshan','L','district','湖南',0,0,1198),(1200,'蓝田','lantian','L','district','陕西',0,0,1199),(1201,'兰西','lanxi','L','district','黑龙江',0,0,1200),(1202,'兰溪','lanxi','L','district','浙江',0,0,1201),(1203,'岚县','lanxian','L','district','山西',0,0,1202),(1204,'兰州','lanzhou','L','city','甘肃',0,0,1203),(1205,'老边','laobian','L','district','辽宁',0,0,1204),(1206,'老城','laocheng','L','district','河南',0,0,1205),(1207,'老河口','laohekou','L','district','湖北',0,0,1206),(1208,'崂山','laoshan','L','district','山东',0,0,1207),(1209,'乐亭','laoting','L','district','河北',0,0,1208),(1210,'拉萨','lasa','L','city','西藏',0,0,1209),(1211,'拉孜','lazi','L','district','西藏',0,0,1210),(1212,'乐安','lean','L','district','江西',0,0,1211),(1213,'乐昌','lechang','L','district','广东',0,0,1212),(1214,'乐东','ledong','L','city','海南',0,0,1213),(1215,'乐都','ledu','L','district','青海',0,0,1214),(1216,'雷波','leibo','L','district','四川',0,0,1215),(1217,'雷山','leishan','L','district','贵州',0,0,1216),(1218,'类乌齐','leiwuqi','L','district','西藏',0,0,1217),(1219,'耒阳','leiyang','L','district','湖南',0,0,1218),(1220,'雷州','leizhou','L','district','广东',0,0,1219),(1221,'乐陵','leling','L','district','山东',0,0,1220),(1222,'冷水江','lengshuijiang','L','district','湖南',0,0,1221),(1223,'冷水滩','lengshuitan','L','district','湖南',0,0,1222),(1224,'乐平','leping','L','district','江西',0,0,1223),(1225,'乐山','leshan','L','city','四川',0,0,1224),(1226,'乐业','leye','L','district','广西',0,0,1225),(1227,'乐至','lezhi','L','district','四川',0,0,1226),(1228,'连城','liancheng','L','district','福建',0,0,1227),(1229,'莲池','lianchi','L','district','河北',0,0,1228),(1230,'莲都','liandou','L','district','浙江',0,0,1229),(1231,'凉城','liangcheng','L','district','内蒙古',0,0,1230),(1232,'两当','liangdang','L','district','甘肃',0,0,1231),(1233,'梁河','lianghe','L','district','云南',0,0,1232),(1234,'梁平','liangping','L','district','重庆',0,0,1233),(1235,'良庆','liangqing','L','district','广西',0,0,1234),(1236,'梁山','liangshan','L','district','山东',0,0,1235),(1237,'凉山','liangshan','L','city','四川',0,0,1236),(1238,'梁溪','liangxi','L','district','江苏',0,0,1237),(1239,'凉州','liangzhou','L','district','甘肃',0,0,1238),(1240,'梁子湖','liangzihu','L','district','湖北',0,0,1239),(1241,'莲湖','lianhu','L','district','陕西',0,0,1240),(1242,'莲花','lianhua','L','district','江西',0,0,1241),(1243,'连江','lianjiang','L','district','福建',0,0,1242),(1244,'廉江','lianjiang','L','district','广东',0,0,1243),(1245,'连南','liannan','L','district','广东',0,0,1244),(1246,'连平','lianping','L','district','广东',0,0,1245),(1247,'连山','lianshan','L','district','辽宁',0,0,1246),(1248,'涟水','lianshui','L','district','江苏',0,0,1247),(1249,'濂溪','lianxi','L','district','江西',0,0,1248),(1250,'涟源','lianyuan','L','district','湖南',0,0,1249),(1251,'连云','lianyun','L','district','江苏',0,0,1250),(1252,'连云港','lianyungang','L','city','江苏',0,0,1251),(1253,'连州','lianzhou','L','district','广东',0,0,1252),(1254,'聊城','liaocheng','L','city','山东',0,0,1253),(1255,'辽阳','liaoyang','L','city','辽宁',0,0,1254),(1256,'辽源','liaoyuan','L','city','吉林',0,0,1255),(1257,'辽中','liaozhong','L','district','辽宁',0,0,1256),(1258,'荔波','libo','L','district','贵州',0,0,1257),(1259,'李沧','licang','L','district','山东',0,0,1258),(1260,'黎城','licheng','L','district','山西',0,0,1259),(1261,'荔城','licheng','L','district','福建',0,0,1260),(1262,'鲤城','licheng','L','district','福建',0,0,1261),(1263,'历城','licheng','L','district','山东',0,0,1262),(1264,'黎川','lichuan','L','district','江西',0,0,1263),(1265,'利川','lichuan','L','district','湖北',0,0,1264),(1266,'烈山','lieshan','L','district','安徽',0,0,1265),(1267,'丽江','lijiang','L','city','云南',0,0,1266),(1268,'利津','lijin','L','district','山东',0,0,1267),(1269,'醴陵','liling','L','district','湖南',0,0,1268),(1270,'临安','linan','L','district','浙江',0,0,1269),(1271,'临沧','lincang','L','city','云南',0,0,1270),(1272,'临城','lincheng','L','district','河北',0,0,1271),(1273,'临川','linchuan','L','district','江西',0,0,1272),(1274,'林甸','lindian','L','district','黑龙江',0,0,1273),(1275,'临汾','linfen','L','city','山西',0,0,1274),(1276,'临高','lingao','L','city','海南',0,0,1275),(1277,'灵宝','lingbao','L','district','河南',0,0,1276),(1278,'灵璧','lingbi','L','district','安徽',0,0,1277),(1279,'陵城','lingcheng','L','district','山东',0,0,1278),(1280,'陵川','lingchuan','L','district','山西',0,0,1279),(1281,'灵川','lingchuan','L','district','广西',0,0,1280),(1282,'岭东','lingdong','L','district','黑龙江',0,0,1281),(1283,'凌海','linghai','L','district','辽宁',0,0,1282),(1284,'凌河','linghe','L','district','辽宁',0,0,1283),(1285,'零陵','lingling','L','district','湖南',0,0,1284),(1286,'灵丘','lingqiu','L','district','山西',0,0,1285),(1287,'灵山','lingshan','L','district','广西',0,0,1286),(1288,'灵石','lingshi','L','district','山西',0,0,1287),(1289,'灵寿','lingshou','L','district','河北',0,0,1288),(1290,'陵水','lingshui','L','city','海南',0,0,1289),(1291,'灵台','lingtai','L','district','甘肃',0,0,1290),(1292,'临桂','lingui','L','district','广西',0,0,1291),(1293,'灵武','lingwu','L','district','宁夏',0,0,1292),(1294,'凌源','lingyuan','L','district','辽宁',0,0,1293),(1295,'凌云','lingyun','L','district','广西',0,0,1294),(1296,'临海','linhai','L','district','浙江',0,0,1295),(1297,'临河','linhe','L','district','内蒙古',0,0,1296),(1298,'临江','linjiang','L','district','吉林',0,0,1297),(1299,'林口','linkou','L','district','黑龙江',0,0,1298),(1300,'临澧','linli','L','district','湖南',0,0,1299),(1301,'临平','linping','L','district','浙江',0,0,1300),(1302,'临清','linqing','L','district','山东',0,0,1301),(1303,'临朐','linqu','L','district','山东',0,0,1302),(1304,'临泉','linquan','L','district','安徽',0,0,1303),(1305,'临沭','linshu','L','district','山东',0,0,1304),(1306,'邻水','linshui','L','district','四川',0,0,1305),(1307,'临潭','lintan','L','district','甘肃',0,0,1306),(1308,'临洮','lintao','L','district','甘肃',0,0,1307),(1309,'临潼','lintong','L','district','陕西',0,0,1308),(1310,'临渭','linwei','L','district','陕西',0,0,1309),(1311,'临武','linwu','L','district','湖南',0,0,1310),(1312,'临西','linxi','L','district','河北',0,0,1311),(1313,'林西','linxi','L','district','内蒙古',0,0,1312),(1314,'临夏','linxia','L','city','甘肃',0,0,1313),(1315,'临县','linxian','L','district','山西',0,0,1314),(1316,'临湘','linxiang','L','district','湖南',0,0,1315),(1317,'临翔','linxiang','L','district','云南',0,0,1316),(1318,'临猗','linyi','L','district','山西',0,0,1317),(1319,'临沂','linyi','L','city','山东',0,0,1318),(1320,'临邑','linyi','L','district','山东',0,0,1319),(1321,'临颍','linying','L','district','河南',0,0,1320),(1322,'麟游','linyou','L','district','陕西',0,0,1321),(1323,'临泽','linze','L','district','甘肃',0,0,1322),(1324,'临漳','linzhang','L','district','河北',0,0,1323),(1325,'林芝','linzhi','L','city','西藏',0,0,1324),(1326,'林州','linzhou','L','district','河南',0,0,1325),(1327,'林周','linzhou','L','district','西藏',0,0,1326),(1328,'临淄','linzi','L','district','山东',0,0,1327),(1329,'黎平','liping','L','district','贵州',0,0,1328),(1330,'荔浦','lipu','L','district','广西',0,0,1329),(1331,'礼泉','liquan','L','district','陕西',0,0,1330),(1332,'立山','lishan','L','district','辽宁',0,0,1331),(1333,'离石','lishi','L','district','山西',0,0,1332),(1334,'梨树','lishu','L','district','吉林',0,0,1333),(1335,'溧水','lishui','L','district','江苏',0,0,1334),(1336,'丽水','lishui','L','city','浙江',0,0,1335),(1337,'理塘','litang','L','district','四川',0,0,1336),(1338,'利通','litong','L','district','宁夏',0,0,1337),(1339,'留坝','liuba','L','district','陕西',0,0,1338),(1340,'柳北','liubei','L','district','广西',0,0,1339),(1341,'柳城','liucheng','L','district','广西',0,0,1340),(1342,'柳河','liuhe','L','district','吉林',0,0,1341),(1343,'六合','liuhe','L','district','江苏',0,0,1342),(1344,'柳江','liujiang','L','district','广西',0,0,1343),(1345,'柳林','liulin','L','district','山西',0,0,1344),(1346,'柳南','liunan','L','district','广西',0,0,1345),(1347,'六盘水','liupanshui','L','city','贵州',0,0,1346),(1348,'浏阳','liuyang','L','district','湖南',0,0,1347),(1349,'六枝特','liuzhite','L','district','贵州',0,0,1348),(1350,'柳州','liuzhou','L','city','广西',0,0,1349),(1351,'荔湾','liwan','L','district','广东',0,0,1350),(1352,'历下','lixia','L','district','山东',0,0,1351),(1353,'蠡县','lixian','L','district','河北',0,0,1352),(1354,'澧县','lixian','L','district','湖南',0,0,1353),(1355,'理县','lixian','L','district','四川',0,0,1354),(1356,'礼县','lixian','L','district','甘肃',0,0,1355),(1357,'利辛','lixin','L','district','安徽',0,0,1356),(1358,'溧阳','liyang','L','district','江苏',0,0,1357),(1359,'利州','lizhou','L','district','四川',0,0,1358),(1360,'龙安','longan','L','district','河南',0,0,1359),(1361,'隆安','longan','L','district','广西',0,0,1360),(1362,'隆昌','longchang','L','district','四川',0,0,1361),(1363,'龙城','longcheng','L','district','辽宁',0,0,1362),(1364,'龙川','longchuan','L','district','广东',0,0,1363),(1365,'陇川','longchuan','L','district','云南',0,0,1364),(1366,'隆德','longde','L','district','宁夏',0,0,1365),(1367,'龙凤','longfeng','L','district','黑龙江',0,0,1366),(1368,'龙港','longgang','L','district','辽宁',0,0,1367),(1369,'龙岗','longgang','L','district','广东',0,0,1368),(1370,'龙海','longhai','L','district','福建',0,0,1369),(1371,'龙湖','longhu','L','district','广东',0,0,1370),(1372,'隆化','longhua','L','district','河北',0,0,1371),(1373,'龙华','longhua','L','district','广东',0,0,1372),(1374,'隆回','longhui','L','district','湖南',0,0,1373),(1375,'龙江','longjiang','L','district','黑龙江',0,0,1374),(1376,'龙井','longjing','L','district','吉林',0,0,1375),(1377,'龙口','longkou','L','district','山东',0,0,1376),(1378,'龙里','longli','L','district','贵州',0,0,1377),(1379,'隆林','longlin','L','district','广西',0,0,1378),(1380,'龙陵','longling','L','district','云南',0,0,1379),(1381,'龙马潭','longmatan','L','district','四川',0,0,1380),(1382,'龙门','longmen','L','district','广东',0,0,1381),(1383,'龙南','longnan','L','district','江西',0,0,1382),(1384,'陇南','longnan','L','city','甘肃',0,0,1383),(1385,'龙泉','longquan','L','district','浙江',0,0,1384),(1386,'龙泉驿','longquanyi','L','district','四川',0,0,1385),(1387,'龙沙','longsha','L','district','黑龙江',0,0,1386),(1388,'龙山','longshan','L','district','吉林',0,0,1387),(1389,'龙胜','longsheng','L','district','广西',0,0,1388),(1390,'龙潭','longtan','L','district','吉林',0,0,1389),(1391,'龙亭','longting','L','district','河南',0,0,1390),(1392,'龙湾','longwan','L','district','浙江',0,0,1391),(1393,'龙圩','longwei','L','district','广西',0,0,1392),(1394,'龙文','longwen','L','district','福建',0,0,1393),(1395,'陇西','longxi','L','district','甘肃',0,0,1394),(1396,'陇县','longxian','L','district','陕西',0,0,1395),(1397,'龙岩','longyan','L','city','福建',0,0,1396),(1398,'隆阳','longyang','L','district','云南',0,0,1397),(1399,'隆尧','longyao','L','district','河北',0,0,1398),(1400,'龙游','longyou','L','district','浙江',0,0,1399),(1401,'龙州','longzhou','L','district','广西',0,0,1400),(1402,'隆子','longzi','L','district','西藏',0,0,1401),(1403,'龙子湖','longzihu','L','district','安徽',0,0,1402),(1404,'娄底','loudi','L','city','湖南',0,0,1403),(1405,'娄烦','loufan','L','district','山西',0,0,1404),(1406,'娄星','louxing','L','district','湖南',0,0,1405),(1407,'六安','luan','L','city','安徽',0,0,1406),(1408,'栾城','luancheng','L','district','河北',0,0,1407),(1409,'栾川','luanchuan','L','district','河南',0,0,1408),(1410,'滦南','luannan','L','district','河北',0,0,1409),(1411,'滦平','luanping','L','district','河北',0,0,1410),(1412,'滦州','luanzhou','L','district','河北',0,0,1411),(1413,'路北','lubei','L','district','河北',0,0,1412),(1414,'潞城','lucheng','L','district','山西',0,0,1413),(1415,'鹿城','lucheng','L','district','浙江',0,0,1414),(1416,'陆川','luchuan','L','district','广西',0,0,1415),(1417,'鲁甸','ludian','L','district','云南',0,0,1416),(1418,'泸定','luding','L','district','四川',0,0,1417),(1419,'陆丰','lufeng','L','district','广东',0,0,1418),(1420,'禄丰','lufeng','L','district','云南',0,0,1419),(1421,'陆河','luhe','L','district','广东',0,0,1420),(1422,'炉霍','luhuo','L','district','四川',0,0,1421),(1423,'庐江','lujiang','L','district','安徽',0,0,1422),(1424,'渌口','lukou','L','district','湖南',0,0,1423),(1425,'陆良','luliang','L','district','云南',0,0,1424),(1426,'卢龙','lulong','L','district','河北',0,0,1425),(1427,'路南','lunan','L','district','河北',0,0,1426),(1428,'轮台','luntai','L','district','新疆',0,0,1427),(1429,'萝北','luobei','L','district','黑龙江',0,0,1428),(1430,'罗城','luocheng','L','district','广西',0,0,1429),(1431,'洛川','luochuan','L','district','陕西',0,0,1430),(1432,'罗甸','luodian','L','district','贵州',0,0,1431),(1433,'罗定','luoding','L','district','广东',0,0,1432),(1434,'罗湖','luohu','L','district','广东',0,0,1433),(1435,'洛江','luojiang','L','district','福建',0,0,1434),(1436,'罗江','luojiang','L','district','四川',0,0,1435),(1437,'洛龙','luolong','L','district','河南',0,0,1436),(1438,'洛隆','luolong','L','district','西藏',0,0,1437),(1439,'洛南','luonan','L','district','陕西',0,0,1438),(1440,'洛宁','luoning','L','district','河南',0,0,1439),(1441,'罗平','luoping','L','district','云南',0,0,1440),(1442,'洛浦','luopu','L','district','新疆',0,0,1441),(1443,'罗山','luoshan','L','district','河南',0,0,1442),(1444,'罗田','luotian','L','district','湖北',0,0,1443),(1445,'洛阳','luoyang','L','city','河南',0,0,1444),(1446,'罗源','luoyuan','L','district','福建',0,0,1445),(1447,'洛扎','luozha','L','district','西藏',0,0,1446),(1448,'罗庄','luozhuang','L','district','山东',0,0,1447),(1449,'路桥','luqiao','L','district','浙江',0,0,1448),(1450,'碌曲','luqu','L','district','甘肃',0,0,1449),(1451,'鹿泉','luquan','L','district','河北',0,0,1450),(1452,'禄劝','luquan','L','district','云南',0,0,1451),(1453,'庐山','lushan','L','district','江西',0,0,1452),(1454,'鲁山','lushan','L','district','河南',0,0,1453),(1455,'芦山','lushan','L','district','四川',0,0,1454),(1456,'卢氏','lushi','L','district','河南',0,0,1455),(1457,'泸水','lushui','L','district','云南',0,0,1456),(1458,'芦淞','lusong','L','district','湖南',0,0,1457),(1459,'芦溪','luxi','L','district','江西',0,0,1458),(1460,'泸溪','luxi','L','district','湖南',0,0,1459),(1461,'泸西','luxi','L','district','云南',0,0,1460),(1462,'泸县','luxian','L','district','四川',0,0,1461),(1463,'庐阳','luyang','L','district','安徽',0,0,1462),(1464,'鹿邑','luyi','L','district','河南',0,0,1463),(1465,'鹿寨','luzhai','L','district','广西',0,0,1464),(1466,'潞州','luzhou','L','district','山西',0,0,1465),(1467,'泸州','luzhou','L','city','四川',0,0,1466),(1468,'绿春','lvchun','L','district','云南',0,0,1467),(1469,'略阳','lveyang','L','district','陕西',0,0,1468),(1470,'吕梁','lvliang','L','city','山西',0,0,1469),(1471,'旅顺口','lvshunkou','L','district','辽宁',0,0,1470),(1472,'马鞍山','maanshan','M','city','安徽',0,0,1471),(1473,'马边','mabian','M','district','四川',0,0,1472),(1474,'麻城','macheng','M','district','湖北',0,0,1473),(1475,'马村','macun','M','district','河南',0,0,1474),(1476,'玛多','maduo','M','district','青海',0,0,1475),(1477,'马尔康','maerkang','M','district','四川',0,0,1476),(1478,'马关','maguan','M','district','云南',0,0,1477),(1479,'麦盖提','maigaiti','M','district','新疆',0,0,1478),(1480,'麦积','maiji','M','district','甘肃',0,0,1479),(1481,'麻江','majiang','M','district','贵州',0,0,1480),(1482,'麻栗坡','malipo','M','district','云南',0,0,1481),(1483,'马龙','malong','M','district','云南',0,0,1482),(1484,'玛纳斯','manasi','M','district','新疆',0,0,1483),(1485,'满城','mancheng','M','district','河北',0,0,1484),(1486,'芒康','mangkang','M','district','西藏',0,0,1485),(1487,'芒市','mangshi','M','district','云南',0,0,1486),(1488,'茫崖','mangya','M','district','青海',0,0,1487),(1489,'满洲里','manzhouli','M','district','内蒙古',0,0,1488),(1490,'茅箭','maojian','M','district','湖北',0,0,1489),(1491,'茂名','maoming','M','city','广东',0,0,1490),(1492,'茂南','maonan','M','district','广东',0,0,1491),(1493,'茂县','maoxian','M','district','四川',0,0,1492),(1494,'玛沁','maqin','M','district','青海',0,0,1493),(1495,'玛曲','maqu','M','district','甘肃',0,0,1494),(1496,'麻山','mashan','M','district','黑龙江',0,0,1495),(1497,'马山','mashan','M','district','广西',0,0,1496),(1498,'麻阳','mayang','M','district','湖南',0,0,1497),(1499,'马尾','mayi','M','district','福建',0,0,1498),(1500,'麻章','mazhang','M','district','广东',0,0,1499),(1501,'美姑','meigu','M','district','四川',0,0,1500),(1502,'梅河口','meihekou','M','district','吉林',0,0,1501),(1503,'梅江','meijiang','M','district','广东',0,0,1502),(1504,'美兰','meilan','M','district','海南',0,0,1503),(1505,'梅里斯','meilisi','M','district','黑龙江',0,0,1504),(1506,'眉山','meishan','M','city','四川',0,0,1505),(1507,'湄潭','meitan','M','district','贵州',0,0,1506),(1508,'梅县','meixian','M','district','广东',0,0,1507),(1509,'眉县','meixian','M','district','陕西',0,0,1508),(1510,'梅州','meizhou','M','city','广东',0,0,1509),(1511,'蒙城','mengcheng','M','district','安徽',0,0,1510),(1512,'孟村','mengcun','M','district','河北',0,0,1511),(1513,'勐海','menghai','M','district','云南',0,0,1512),(1514,'孟津','mengjin','M','district','河南',0,0,1513),(1515,'勐腊','mengla','M','district','云南',0,0,1514),(1516,'孟连','menglian','M','district','云南',0,0,1515),(1517,'蒙山','mengshan','M','district','广西',0,0,1516),(1518,'蒙阴','mengyin','M','district','山东',0,0,1517),(1519,'孟州','mengzhou','M','district','河南',0,0,1518),(1520,'蒙自','mengzi','M','district','云南',0,0,1519),(1521,'门头沟','mentougou','M','district','北京',0,0,1520),(1522,'门源','menyuan','M','district','青海',0,0,1521),(1523,'渑池','mianchi','M','district','河南',0,0,1522),(1524,'冕宁','mianning','M','district','四川',0,0,1523),(1525,'勉县','mianxian','M','district','陕西',0,0,1524),(1526,'绵阳','mianyang','M','city','四川',0,0,1525),(1527,'绵竹','mianzhu','M','district','四川',0,0,1526),(1528,'米东','midong','M','district','新疆',0,0,1527),(1529,'弥渡','midu','M','district','云南',0,0,1528),(1530,'弥勒','mile','M','district','云南',0,0,1529),(1531,'米林','milin','M','district','西藏',0,0,1530),(1532,'汨罗','miluo','M','district','湖南',0,0,1531),(1533,'民丰','minfeng','M','district','新疆',0,0,1532),(1534,'明光','mingguang','M','district','安徽',0,0,1533),(1535,'明山','mingshan','M','district','辽宁',0,0,1534),(1536,'名山','mingshan','M','district','四川',0,0,1535),(1537,'明水','mingshui','M','district','黑龙江',0,0,1536),(1538,'明溪','mingxi','M','district','福建',0,0,1537),(1539,'民和','minhe','M','district','青海',0,0,1538),(1540,'闽侯','minhou','M','district','福建',0,0,1539),(1541,'民勤','minqin','M','district','甘肃',0,0,1540),(1542,'闽清','minqing','M','district','福建',0,0,1541),(1543,'民权','minquan','M','district','河南',0,0,1542),(1544,'岷县','minxian','M','district','甘肃',0,0,1543),(1545,'闵行','minxing','M','district','上海',0,0,1544),(1546,'民乐','minyue','M','district','甘肃',0,0,1545),(1547,'密山','mishan','M','district','黑龙江',0,0,1546),(1548,'米易','miyi','M','district','四川',0,0,1547),(1549,'密云','miyun','M','district','北京',0,0,1548),(1550,'米脂','mizhi','M','district','陕西',0,0,1549),(1551,'漠河','mohe','M','district','黑龙江',0,0,1550),(1552,'墨江','mojiang','M','district','云南',0,0,1551),(1553,'莫力达瓦旗','molidawaqi','M','district','内蒙古',0,0,1552),(1554,'墨脱','motuo','M','district','西藏',0,0,1553),(1555,'牟定','mouding','M','district','云南',0,0,1554),(1556,'墨玉','moyu','M','district','新疆',0,0,1555),(1557,'墨竹工卡','mozhugongka','M','district','西藏',0,0,1556),(1558,'沐川','muchuan','M','district','四川',0,0,1557),(1559,'牡丹','mudan','M','district','山东',0,0,1558),(1560,'牡丹江','mudanjiang','M','city','黑龙江',0,0,1559),(1561,'木兰','mulan','M','district','黑龙江',0,0,1560),(1562,'木垒哈萨克','muleihasake','M','district','新疆',0,0,1561),(1563,'穆棱','muleng','M','district','黑龙江',0,0,1562),(1564,'木里','muli','M','district','四川',0,0,1563),(1565,'牟平','muping','M','district','山东',0,0,1564),(1566,'牧野','muye','M','district','河南',0,0,1565),(1567,'乃东','naidong','N','district','西藏',0,0,1566),(1568,'奈曼旗','naimanqi','N','district','内蒙古',0,0,1567),(1569,'南安','nanan','N','district','福建',0,0,1568),(1570,'南岸','nanan','N','district','重庆',0,0,1569),(1571,'南澳','nanao','N','district','广东',0,0,1570),(1572,'南部','nanbu','N','district','四川',0,0,1571),(1573,'南岔','nancha','N','district','黑龙江',0,0,1572),(1574,'南昌','nanchang','N','city','江西',1,0,1573),(1575,'南城','nancheng','N','district','江西',0,0,1574),(1576,'南充','nanchong','N','city','四川',0,0,1575),(1577,'南川','nanchuan','N','district','重庆',0,0,1576),(1578,'南丹','nandan','N','district','广西',0,0,1577),(1579,'南芬','nanfen','N','district','辽宁',0,0,1578),(1580,'南丰','nanfeng','N','district','江西',0,0,1579),(1581,'南岗','nangang','N','district','黑龙江',0,0,1580),(1582,'南宫','nangong','N','district','河北',0,0,1581),(1583,'囊谦','nangqian','N','district','青海',0,0,1582),(1584,'南关','nanguan','N','district','吉林',0,0,1583),(1585,'南海','nanhai','N','district','广东',0,0,1584),(1586,'南和','nanhe','N','district','河北',0,0,1585),(1587,'南湖','nanhu','N','district','浙江',0,0,1586),(1588,'南华','nanhua','N','district','云南',0,0,1587),(1589,'南涧','nanjian','N','district','云南',0,0,1588),(1590,'南江','nanjiang','N','district','四川',0,0,1589),(1591,'南京','nanjing','N','city','江苏',1,0,1590),(1592,'南靖','nanjing','N','district','福建',0,0,1591),(1593,'南开','nankai','N','district','天津',0,0,1592),(1594,'南康','nankang','N','district','江西',0,0,1593),(1595,'南陵','nanling','N','district','安徽',0,0,1594),(1596,'南明','nanming','N','district','贵州',0,0,1595),(1597,'南木林','nanmulin','N','district','西藏',0,0,1596),(1598,'南宁','nanning','N','city','广西',0,0,1597),(1599,'南皮','nanpi','N','district','河北',0,0,1598),(1600,'南票','nanpiao','N','district','辽宁',0,0,1599),(1601,'南平','nanping','N','city','福建',0,0,1600),(1602,'南谯','nanqiao','N','district','安徽',0,0,1601),(1603,'南沙','nansha','N','district','广东',0,0,1602),(1604,'南山','nanshan','N','district','黑龙江',0,0,1603),(1605,'南沙群岛','nanshaqundao','N','district','海南',0,0,1604),(1606,'南通','nantong','N','city','江苏',0,0,1605),(1607,'南溪','nanxi','N','district','四川',0,0,1606),(1608,'南县','nanxian','N','district','湖南',0,0,1607),(1609,'南雄','nanxiong','N','district','广东',0,0,1608),(1610,'南浔','nanxun','N','district','浙江',0,0,1609),(1611,'南阳','nanyang','N','city','河南',0,0,1610),(1612,'南乐','nanyue','N','district','河南',0,0,1611),(1613,'南岳','nanyue','N','district','湖南',0,0,1612),(1614,'南漳','nanzhang','N','district','湖北',0,0,1613),(1615,'南召','nanzhao','N','district','河南',0,0,1614),(1616,'南郑','nanzheng','N','district','陕西',0,0,1615),(1617,'那坡','napo','N','district','广西',0,0,1616),(1618,'那曲','naqu','N','city','西藏',0,0,1617),(1619,'纳溪','naxi','N','district','四川',0,0,1618),(1620,'纳雍','nayong','N','district','贵州',0,0,1619),(1621,'讷河','nehe','N','district','黑龙江',0,0,1620),(1622,'内黄','neihuang','N','district','河南',0,0,1621),(1623,'内江','neijiang','N','city','四川',0,0,1622),(1624,'内丘','neiqiu','N','district','河北',0,0,1623),(1625,'内乡','neixiang','N','district','河南',0,0,1624),(1626,'嫩江','nenjiang','N','district','黑龙江',0,0,1625),(1627,'碾子山','nianzishan','N','district','黑龙江',0,0,1626),(1628,'聂拉木','nielamu','N','district','西藏',0,0,1627),(1629,'聂荣','nierong','N','district','西藏',0,0,1628),(1630,'尼勒克','nileike','N','district','新疆',0,0,1629),(1631,'尼玛','nima','N','district','西藏',0,0,1630),(1632,'尼木','nimu','N','district','西藏',0,0,1631),(1633,'宁安','ningan','N','district','黑龙江',0,0,1632),(1634,'宁波','ningbo','N','city','浙江',0,0,1633),(1635,'宁城','ningcheng','N','district','内蒙古',0,0,1634),(1636,'宁德','ningde','N','city','福建',0,0,1635),(1637,'宁都','ningdou','N','district','江西',0,0,1636),(1638,'宁洱','ninger','N','district','云南',0,0,1637),(1639,'宁国','ningguo','N','district','安徽',0,0,1638),(1640,'宁海','ninghai','N','district','浙江',0,0,1639),(1641,'宁河','ninghe','N','district','天津',0,0,1640),(1642,'宁化','ninghua','N','district','福建',0,0,1641),(1643,'宁江','ningjiang','N','district','吉林',0,0,1642),(1644,'宁晋','ningjin','N','district','河北',0,0,1643),(1645,'宁津','ningjin','N','district','山东',0,0,1644),(1646,'宁蒗','ninglang','N','district','云南',0,0,1645),(1647,'宁陵','ningling','N','district','河南',0,0,1646),(1648,'宁明','ningming','N','district','广西',0,0,1647),(1649,'宁南','ningnan','N','district','四川',0,0,1648),(1650,'宁强','ningqiang','N','district','陕西',0,0,1649),(1651,'宁陕','ningshan','N','district','陕西',0,0,1650),(1652,'宁武','ningwu','N','district','山西',0,0,1651),(1653,'宁县','ningxian','N','district','甘肃',0,0,1652),(1654,'宁乡','ningxiang','N','district','湖南',0,0,1653),(1655,'宁阳','ningyang','N','district','山东',0,0,1654),(1656,'宁远','ningyuan','N','district','湖南',0,0,1655),(1657,'农安','nongan','N','district','吉林',0,0,1656),(1658,'怒江','nujiang','N','city','云南',0,0,1657),(1659,'瓯海','ouhai','O','district','浙江',0,0,1658),(1660,'磐安','panan','P','district','浙江',0,0,1659),(1661,'潘集','panji','P','district','安徽',0,0,1660),(1662,'盘锦','panjin','P','city','辽宁',0,0,1661),(1663,'盘龙','panlong','P','district','云南',0,0,1662),(1664,'盘山','panshan','P','district','辽宁',0,0,1663),(1665,'磐石','panshi','P','district','吉林',0,0,1664),(1666,'番禺','panyu','P','district','广东',0,0,1665),(1667,'攀枝花','panzhihua','P','city','四川',0,0,1666),(1668,'盘州','panzhou','P','district','贵州',0,0,1667),(1669,'沛县','peixian','P','district','江苏',0,0,1668),(1670,'蓬安','pengan','P','district','四川',0,0,1669),(1671,'蓬江','pengjiang','P','district','广东',0,0,1670),(1672,'蓬莱','penglai','P','district','山东',0,0,1671),(1673,'彭山','pengshan','P','district','四川',0,0,1672),(1674,'彭水','pengshui','P','district','重庆',0,0,1673),(1675,'蓬溪','pengxi','P','district','四川',0,0,1674),(1676,'彭阳','pengyang','P','district','宁夏',0,0,1675),(1677,'彭泽','pengze','P','district','江西',0,0,1676),(1678,'彭州','pengzhou','P','district','四川',0,0,1677),(1679,'偏关','pianguan','P','district','山西',0,0,1678),(1680,'郫都','pidu','P','district','四川',0,0,1679),(1681,'平安','pingan','P','district','青海',0,0,1680),(1682,'平坝','pingba','P','district','贵州',0,0,1681),(1683,'屏边','pingbian','P','district','云南',0,0,1682),(1684,'平昌','pingchang','P','district','四川',0,0,1683),(1685,'平城','pingcheng','P','district','山西',0,0,1684),(1686,'平川','pingchuan','P','district','甘肃',0,0,1685),(1687,'平定','pingding','P','district','山西',0,0,1686),(1688,'平顶山','pingdingshan','P','city','河南',0,0,1687),(1689,'平度','pingdu','P','district','山东',0,0,1688),(1690,'平房','pingfang','P','district','黑龙江',0,0,1689),(1691,'平谷','pinggu','P','district','北京',0,0,1690),(1692,'平桂','pinggui','P','district','广西',0,0,1691),(1693,'平果','pingguo','P','district','广西',0,0,1692),(1694,'平和','pinghe','P','district','福建',0,0,1693),(1695,'平湖','pinghu','P','district','浙江',0,0,1694),(1696,'平江','pingjiang','P','district','湖南',0,0,1695),(1697,'平乐','pingle','P','district','广西',0,0,1696),(1698,'平利','pingli','P','district','陕西',0,0,1697),(1699,'平凉','pingliang','P','city','甘肃',0,0,1698),(1700,'平鲁','pinglu','P','district','山西',0,0,1699),(1701,'平陆','pinglu','P','district','山西',0,0,1700),(1702,'平罗','pingluo','P','district','宁夏',0,0,1701),(1703,'屏南','pingnan','P','district','福建',0,0,1702),(1704,'平南','pingnan','P','district','广西',0,0,1703),(1705,'平桥','pingqiao','P','district','河南',0,0,1704),(1706,'平泉','pingquan','P','district','河北',0,0,1705),(1707,'平山','pingshan','P','district','河北',0,0,1706),(1708,'坪山','pingshan','P','district','广东',0,0,1707),(1709,'屏山','pingshan','P','district','四川',0,0,1708),(1710,'平顺','pingshun','P','district','山西',0,0,1709),(1711,'平潭','pingtan','P','district','福建',0,0,1710),(1712,'平塘','pingtang','P','district','贵州',0,0,1711),(1713,'平武','pingwu','P','district','四川',0,0,1712),(1714,'平乡','pingxiang','P','district','河北',0,0,1713),(1715,'萍乡','pingxiang','P','city','江西',0,0,1714),(1716,'凭祥','pingxiang','P','district','广西',0,0,1715),(1717,'平阳','pingyang','P','district','浙江',0,0,1716),(1718,'平遥','pingyao','P','district','山西',0,0,1717),(1719,'平邑','pingyi','P','district','山东',0,0,1718),(1720,'平阴','pingyin','P','district','山东',0,0,1719),(1721,'平舆','pingyu','P','district','河南',0,0,1720),(1722,'平原','pingyuan','P','district','山东',0,0,1721),(1723,'平远','pingyuan','P','district','广东',0,0,1722),(1724,'皮山','pishan','P','district','新疆',0,0,1723),(1725,'邳州','pizhou','P','district','江苏',0,0,1724),(1726,'泊头','potou','P','district','河北',0,0,1725),(1727,'坡头','potou','P','district','广东',0,0,1726),(1728,'鄱阳','poyang','P','district','江西',0,0,1727),(1729,'普安','puan','P','district','贵州',0,0,1728),(1730,'浦北','pubei','P','district','广西',0,0,1729),(1731,'浦城','pucheng','P','district','福建',0,0,1730),(1732,'蒲城','pucheng','P','district','陕西',0,0,1731),(1733,'普定','puding','P','district','贵州',0,0,1732),(1734,'普洱','puer','P','city','云南',0,0,1733),(1735,'普格','puge','P','district','四川',0,0,1734),(1736,'浦江','pujiang','P','district','浙江',0,0,1735),(1737,'蒲江','pujiang','P','district','四川',0,0,1736),(1738,'浦口','pukou','P','district','江苏',0,0,1737),(1739,'普兰','pulan','P','district','西藏',0,0,1738),(1740,'普兰店','pulandian','P','district','辽宁',0,0,1739),(1741,'普宁','puning','P','district','广东',0,0,1740),(1742,'莆田','putian','P','city','福建',0,0,1741),(1743,'普陀','putuo','P','district','上海',0,0,1742),(1744,'蒲县','puxian','P','district','山西',0,0,1743),(1745,'濮阳','puyang','P','city','河南',0,0,1744),(1746,'旗','qi','Q','district','内蒙古',0,0,1745),(1747,'迁安','qianan','Q','district','河北',0,0,1746),(1748,'乾安','qianan','Q','district','吉林',0,0,1747),(1749,'黔东南','qiandongnan','Q','city','贵州',0,0,1748),(1750,'前锋','qianfeng','Q','district','四川',0,0,1749),(1751,'前郭尔罗斯','qianguoerluosi','Q','district','吉林',0,0,1750),(1752,'潜江','qianjiang','Q','city','湖北',0,0,1751),(1753,'黔江','qianjiang','Q','district','重庆',0,0,1752),(1754,'前进','qianjin','Q','district','黑龙江',0,0,1753),(1755,'黔南','qiannan','Q','city','贵州',0,0,1754),(1756,'千山','qianshan','Q','district','辽宁',0,0,1755),(1757,'潜山','qianshan','Q','district','安徽',0,0,1756),(1758,'钱塘','qiantang','Q','district','浙江',0,0,1757),(1759,'犍为','qianwei','Q','district','四川',0,0,1758),(1760,'迁西','qianxi','Q','district','河北',0,0,1759),(1761,'黔西','qianxi','Q','district','贵州',0,0,1760),(1762,'乾县','qianxian','Q','district','陕西',0,0,1761),(1763,'黔西南','qianxinan','Q','city','贵州',0,0,1762),(1764,'千阳','qianyang','Q','district','陕西',0,0,1763),(1765,'谯城','qiaocheng','Q','district','安徽',0,0,1764),(1766,'桥东','qiaodong','Q','district','河北',0,0,1765),(1767,'巧家','qiaojia','Q','district','云南',0,0,1766),(1768,'硚口','qiaokou','Q','district','湖北',0,0,1767),(1769,'桥西','qiaoxi','Q','district','河北',0,0,1768),(1770,'淇滨','qibin','Q','district','河南',0,0,1769),(1771,'蕲春','qichun','Q','district','湖北',0,0,1770),(1772,'启东','qidong','Q','district','江苏',0,0,1771),(1773,'祁东','qidong','Q','district','湖南',0,0,1772),(1774,'且末','qiemo','Q','district','新疆',0,0,1773),(1775,'茄子河','qiezihe','Q','district','黑龙江',0,0,1774),(1776,'齐河','qihe','Q','district','山东',0,0,1775),(1777,'綦江','qijiang','Q','district','重庆',0,0,1776),(1778,'祁连','qilian','Q','district','青海',0,0,1777),(1779,'七里河','qilihe','Q','district','甘肃',0,0,1778),(1780,'麒麟','qilin','Q','district','云南',0,0,1779),(1781,'祁门','qimen','Q','district','安徽',0,0,1780),(1782,'秦安','qinan','Q','district','甘肃',0,0,1781),(1783,'钦北','qinbei','Q','district','广西',0,0,1782),(1784,'秦都','qindou','Q','district','陕西',0,0,1783),(1785,'庆安','qingan','Q','district','黑龙江',0,0,1784),(1786,'青白江','qingbaijiang','Q','district','四川',0,0,1785),(1787,'清城','qingcheng','Q','district','广东',0,0,1786),(1788,'庆城','qingcheng','Q','district','甘肃',0,0,1787),(1789,'青川','qingchuan','Q','district','四川',0,0,1788),(1790,'青岛','qingdao','Q','city','山东',1,0,1789),(1791,'清丰','qingfeng','Q','district','河南',0,0,1790),(1792,'青冈','qinggang','Q','district','黑龙江',0,0,1791),(1793,'清河','qinghe','Q','district','河北',0,0,1792),(1794,'青河','qinghe','Q','district','新疆',0,0,1793),(1795,'清河门','qinghemen','Q','district','辽宁',0,0,1794),(1796,'清涧','qingjian','Q','district','陕西',0,0,1795),(1797,'清江浦','qingjiangpu','Q','district','江苏',0,0,1796),(1798,'清流','qingliu','Q','district','福建',0,0,1797),(1799,'青龙','qinglong','Q','district','河北',0,0,1798),(1800,'晴隆','qinglong','Q','district','贵州',0,0,1799),(1801,'青浦','qingpu','Q','district','上海',0,0,1800),(1802,'青山','qingshan','Q','district','内蒙古',0,0,1801),(1803,'青山湖','qingshanhu','Q','district','江西',0,0,1802),(1804,'青神','qingshen','Q','district','四川',0,0,1803),(1805,'清水','qingshui','Q','district','甘肃',0,0,1804),(1806,'清水河','qingshuihe','Q','district','内蒙古',0,0,1805),(1807,'青田','qingtian','Q','district','浙江',0,0,1806),(1808,'青铜峡','qingtongxia','Q','district','宁夏',0,0,1807),(1809,'青县','qingxian','Q','district','河北',0,0,1808),(1810,'青秀','qingxiu','Q','district','广西',0,0,1809),(1811,'清徐','qingxu','Q','district','山西',0,0,1810),(1812,'青阳','qingyang','Q','district','安徽',0,0,1811),(1813,'青羊','qingyang','Q','district','四川',0,0,1812),(1814,'庆阳','qingyang','Q','city','甘肃',0,0,1813),(1815,'清苑','qingyuan','Q','district','河北',0,0,1814),(1816,'清原','qingyuan','Q','district','辽宁',0,0,1815),(1817,'庆元','qingyuan','Q','district','浙江',0,0,1816),(1818,'青原','qingyuan','Q','district','江西',0,0,1817),(1819,'清远','qingyuan','Q','city','广东',0,0,1818),(1820,'庆云','qingyun','Q','district','山东',0,0,1819),(1821,'青云谱','qingyunpu','Q','district','江西',0,0,1820),(1822,'清镇','qingzhen','Q','district','贵州',0,0,1821),(1823,'青州','qingzhou','Q','district','山东',0,0,1822),(1824,'秦淮','qinhuai','Q','district','江苏',0,0,1823),(1825,'秦皇岛','qinhuangdao','Q','city','河北',0,0,1824),(1826,'钦南','qinnan','Q','district','广西',0,0,1825),(1827,'沁水','qinshui','Q','district','山西',0,0,1826),(1828,'沁县','qinxian','Q','district','山西',0,0,1827),(1829,'沁阳','qinyang','Q','district','河南',0,0,1828),(1830,'沁源','qinyuan','Q','district','山西',0,0,1829),(1831,'钦州','qinzhou','Q','city','广西',0,0,1830),(1832,'秦州','qinzhou','Q','district','甘肃',0,0,1831),(1833,'琼海','qionghai','Q','city','海南',0,0,1832),(1834,'琼结','qiongjie','Q','district','西藏',0,0,1833),(1835,'邛崃','qionglai','Q','district','四川',0,0,1834),(1836,'琼山','qiongshan','Q','district','海南',0,0,1835),(1837,'琼中','qiongzhong','Q','city','海南',0,0,1836),(1838,'齐齐哈尔','qiqihaer','Q','city','黑龙江',0,0,1837),(1839,'岐山','qishan','Q','district','陕西',0,0,1838),(1840,'奇台','qitai','Q','district','新疆',0,0,1839),(1841,'七台河','qitaihe','Q','city','黑龙江',0,0,1840),(1842,'丘北','qiubei','Q','district','云南',0,0,1841),(1843,'邱县','qiuxian','Q','district','河北',0,0,1842),(1844,'栖霞','qixia','Q','district','江苏',0,0,1843),(1845,'祁县','qixian','Q','district','山西',0,0,1844),(1846,'杞县','qixian','Q','district','河南',0,0,1845),(1847,'淇县','qixian','Q','district','河南',0,0,1846),(1848,'七星','qixing','Q','district','广西',0,0,1847),(1849,'七星关','qixingguan','Q','district','贵州',0,0,1848),(1850,'祁阳','qiyang','Q','district','湖南',0,0,1849),(1851,'泉港','quangang','Q','district','福建',0,0,1850),(1852,'全椒','quanjiao','Q','district','安徽',0,0,1851),(1853,'全南','quannan','Q','district','江西',0,0,1852),(1854,'泉山','quanshan','Q','district','江苏',0,0,1853),(1855,'泉州','quanzhou','Q','city','福建',0,0,1854),(1856,'全州','quanzhou','Q','district','广西',0,0,1855),(1857,'确山','queshan','Q','district','河南',0,0,1856),(1858,'曲阜','qufu','Q','district','山东',0,0,1857),(1859,'衢江','qujiang','Q','district','浙江',0,0,1858),(1860,'曲江','qujiang','Q','district','广东',0,0,1859),(1861,'曲靖','qujing','Q','city','云南',0,0,1860),(1862,'曲麻莱','qumalai','Q','district','青海',0,0,1861),(1863,'曲水','qushui','Q','district','西藏',0,0,1862),(1864,'曲松','qusong','Q','district','西藏',0,0,1863),(1865,'曲沃','quwo','Q','district','山西',0,0,1864),(1866,'渠县','quxian','Q','district','四川',0,0,1865),(1867,'曲阳','quyang','Q','district','河北',0,0,1866),(1868,'曲周','quzhou','Q','district','河北',0,0,1867),(1869,'衢州','quzhou','Q','city','浙江',0,0,1868),(1870,'让胡路','ranghulu','R','district','黑龙江',0,0,1869),(1871,'壤塘','rangtang','R','district','四川',0,0,1870),(1872,'饶河','raohe','R','district','黑龙江',0,0,1871),(1873,'饶平','raoping','R','district','广东',0,0,1872),(1874,'饶阳','raoyang','R','district','河北',0,0,1873),(1875,'仁布','renbu','R','district','西藏',0,0,1874),(1876,'任城','rencheng','R','district','山东',0,0,1875),(1877,'仁和','renhe','R','district','四川',0,0,1876),(1878,'仁化','renhua','R','district','广东',0,0,1877),(1879,'仁怀','renhuai','R','district','贵州',0,0,1878),(1880,'任丘','renqiu','R','district','河北',0,0,1879),(1881,'仁寿','renshou','R','district','四川',0,0,1880),(1882,'任泽','renze','R','district','河北',0,0,1881),(1883,'日喀则','rikaze','R','city','西藏',0,0,1882),(1884,'日土','ritu','R','district','西藏',0,0,1883),(1885,'日照','rizhao','R','city','山东',0,0,1884),(1886,'融安','rongan','R','district','广西',0,0,1885),(1887,'荣昌','rongchang','R','district','重庆',0,0,1886),(1888,'容城','rongcheng','R','district','河北',0,0,1887),(1889,'荣成','rongcheng','R','district','山东',0,0,1888),(1890,'榕城','rongcheng','R','district','广东',0,0,1889),(1891,'榕江','rongjiang','R','district','贵州',0,0,1890),(1892,'融水','rongshui','R','district','广西',0,0,1891),(1893,'容县','rongxian','R','district','广西',0,0,1892),(1894,'荣县','rongxian','R','district','四川',0,0,1893),(1895,'汝城','rucheng','R','district','湖南',0,0,1894),(1896,'如东','rudong','R','district','江苏',0,0,1895),(1897,'如皋','rugao','R','district','江苏',0,0,1896),(1898,'瑞安','ruian','R','district','浙江',0,0,1897),(1899,'瑞昌','ruichang','R','district','江西',0,0,1898),(1900,'芮城','ruicheng','R','district','山西',0,0,1899),(1901,'瑞金','ruijin','R','district','江西',0,0,1900),(1902,'瑞丽','ruili','R','district','云南',0,0,1901),(1903,'汝南','runan','R','district','河南',0,0,1902),(1904,'润州','runzhou','R','district','江苏',0,0,1903),(1905,'若尔盖','ruoergai','R','district','四川',0,0,1904),(1906,'若羌','ruoqiang','R','district','新疆',0,0,1905),(1907,'乳山','rushan','R','district','山东',0,0,1906),(1908,'汝阳','ruyang','R','district','河南',0,0,1907),(1909,'乳源','ruyuan','R','district','广东',0,0,1908),(1910,'汝州','ruzhou','R','district','河南',0,0,1909),(1911,'萨尔图','saertu','S','district','黑龙江',0,0,1910),(1912,'萨嘎','saga','S','district','西藏',0,0,1911),(1913,'赛罕','saihan','S','district','内蒙古',0,0,1912),(1914,'萨迦','sajia','S','district','西藏',0,0,1913),(1915,'三都','sandou','S','district','贵州',0,0,1914),(1916,'桑日','sangri','S','district','西藏',0,0,1915),(1917,'桑植','sangzhi','S','district','湖南',0,0,1916),(1918,'桑珠孜','sangzhuzi','S','district','西藏',0,0,1917),(1919,'三河','sanhe','S','district','河北',0,0,1918),(1920,'三江','sanjiang','S','district','广西',0,0,1919),(1921,'三门','sanmen','S','district','浙江',0,0,1920),(1922,'三门峡','sanmenxia','S','city','河南',0,0,1921),(1923,'三明','sanming','S','city','福建',0,0,1922),(1924,'三沙','sansha','S','city','海南',0,0,1923),(1925,'三水','sanshui','S','district','广东',0,0,1924),(1926,'三穗','sansui','S','district','贵州',0,0,1925),(1927,'三台','santai','S','district','四川',0,0,1926),(1928,'三亚','sanya','S','city','海南',0,0,1927),(1929,'三元','sanyuan','S','district','福建',0,0,1928),(1930,'三原','sanyuan','S','district','陕西',0,0,1929),(1931,'色达','seda','S','district','四川',0,0,1930),(1932,'色尼','seni','S','district','西藏',0,0,1931),(1933,'莎车','shache','S','district','新疆',0,0,1932),(1934,'沙河','shahe','S','district','河北',0,0,1933),(1935,'沙河口','shahekou','S','district','辽宁',0,0,1934),(1936,'山城','shancheng','S','district','河南',0,0,1935),(1937,'山丹','shandan','S','district','甘肃',0,0,1936),(1938,'上蔡','shangcai','S','district','河南',0,0,1937),(1939,'上城','shangcheng','S','district','浙江',0,0,1938),(1940,'商城','shangcheng','S','district','河南',0,0,1939),(1941,'上党','shangdang','S','district','山西',0,0,1940),(1942,'商都','shangdou','S','district','内蒙古',0,0,1941),(1943,'上高','shanggao','S','district','江西',0,0,1942),(1944,'上海','shanghai','S','city','上海',1,0,1943),(1945,'上杭','shanghang','S','district','福建',0,0,1944),(1946,'商河','shanghe','S','district','山东',0,0,1945),(1947,'上街','shangjie','S','district','河南',0,0,1946),(1948,'上栗','shangli','S','district','江西',0,0,1947),(1949,'上林','shanglin','S','district','广西',0,0,1948),(1950,'商洛','shangluo','S','city','陕西',0,0,1949),(1951,'商南','shangnan','S','district','陕西',0,0,1950),(1952,'商丘','shangqiu','S','city','河南',0,0,1951),(1953,'上饶','shangrao','S','city','江西',0,0,1952),(1954,'商水','shangshui','S','district','河南',0,0,1953),(1955,'上思','shangsi','S','district','广西',0,0,1954),(1956,'尚义','shangyi','S','district','河北',0,0,1955),(1957,'上犹','shangyou','S','district','江西',0,0,1956),(1958,'上虞','shangyu','S','district','浙江',0,0,1957),(1959,'尚志','shangzhi','S','district','黑龙江',0,0,1958),(1960,'商州','shangzhou','S','district','陕西',0,0,1959),(1961,'山海关','shanhaiguan','S','district','河北',0,0,1960),(1962,'山南','shannan','S','city','西藏',0,0,1961),(1963,'鄯善','shanshan','S','district','新疆',0,0,1962),(1964,'山亭','shanting','S','district','山东',0,0,1963),(1965,'汕头','shantou','S','city','广东',0,0,1964),(1966,'汕尾','shanwei','S','city','广东',0,0,1965),(1967,'单县','shanxian','S','district','山东',0,0,1966),(1968,'山阳','shanyang','S','district','河南',0,0,1967),(1969,'山阴','shanyin','S','district','山西',0,0,1968),(1970,'陕州','shanzhou','S','district','河南',0,0,1969),(1971,'邵东','shaodong','S','district','湖南',0,0,1970),(1972,'韶关','shaoguan','S','city','广东',0,0,1971),(1973,'韶山','shaoshan','S','district','湖南',0,0,1972),(1974,'邵武','shaowu','S','district','福建',0,0,1973),(1975,'绍兴','shaoxing','S','city','浙江',0,0,1974),(1976,'邵阳','shaoyang','S','city','湖南',0,0,1975),(1977,'沙坪坝','shapingba','S','district','重庆',0,0,1976),(1978,'沙坡头','shapotou','S','district','宁夏',0,0,1977),(1979,'沙市','shashi','S','district','湖北',0,0,1978),(1980,'沙湾','shawan','S','district','四川',0,0,1979),(1981,'沙县','shaxian','S','district','福建',0,0,1980),(1982,'沙雅','shaya','S','district','新疆',0,0,1981),(1983,'沙洋','shayang','S','district','湖北',0,0,1982),(1984,'沙依巴克','shayibake','S','district','新疆',0,0,1983),(1985,'射洪','shehong','S','district','四川',0,0,1984),(1986,'神池','shenchi','S','district','山西',0,0,1985),(1987,'嵊泗','shengsi','S','district','浙江',0,0,1986),(1988,'嵊州','shengzhou','S','district','浙江',0,0,1987),(1989,'沈河','shenhe','S','district','辽宁',0,0,1988),(1990,'神木','shenmu','S','district','陕西',0,0,1989),(1991,'神农架','shennongjia','S','city','湖北',0,0,1990),(1992,'沈丘','shenqiu','S','district','河南',0,0,1991),(1993,'莘县','shenxian','S','district','山东',0,0,1992),(1994,'沈阳','shenyang','S','city','辽宁',1,0,1993),(1995,'深泽','shenze','S','district','河北',0,0,1994),(1996,'申扎','shenzha','S','district','西藏',0,0,1995),(1997,'深圳','shenzhen','S','city','广东',1,0,1996),(1998,'深州','shenzhou','S','district','河北',0,0,1997),(1999,'社旗','sheqi','S','district','河南',0,0,1998),(2000,'涉县','shexian','S','district','河北',0,0,1999),(2001,'歙县','shexian','S','district','安徽',0,0,2000),(2002,'射阳','sheyang','S','district','江苏',0,0,2001),(2003,'市北','shibei','S','district','山东',0,0,2002),(2004,'施秉','shibing','S','district','贵州',0,0,2003),(2005,'石城','shicheng','S','district','江西',0,0,2004),(2006,'施甸','shidian','S','district','云南',0,0,2005),(2007,'什邡','shifang','S','district','四川',0,0,2006),(2008,'石峰','shifeng','S','district','湖南',0,0,2007),(2009,'石鼓','shigu','S','district','湖南',0,0,2008),(2010,'石拐','shiguai','S','district','内蒙古',0,0,2009),(2011,'浉河','shihe','S','district','河南',0,0,2010),(2012,'石河子','shihezi','S','city','新疆',0,0,2011),(2013,'石家庄','shijiazhuang','S','city','河北',0,0,2012),(2014,'石景山','shijingshan','S','district','北京',0,0,2013),(2015,'石林','shilin','S','district','云南',0,0,2014),(2016,'石龙','shilong','S','district','河南',0,0,2015),(2017,'石楼','shilou','S','district','山西',0,0,2016),(2018,'石门','shimen','S','district','湖南',0,0,2017),(2019,'石棉','shimian','S','district','四川',0,0,2018),(2020,'市南','shinan','S','district','山东',0,0,2019),(2021,'石屏','shiping','S','district','云南',0,0,2020),(2022,'石阡','shiqian','S','district','贵州',0,0,2021),(2023,'石渠','shiqu','S','district','四川',0,0,2022),(2024,'石泉','shiquan','S','district','陕西',0,0,2023),(2025,'石狮','shishi','S','district','福建',0,0,2024),(2026,'石首','shishou','S','district','湖北',0,0,2025),(2027,'石台','shitai','S','district','安徽',0,0,2026),(2028,'始兴','shixing','S','district','广东',0,0,2027),(2029,'十堰','shiyan','S','city','湖北',0,0,2028),(2030,'市中','shizhong','S','district','山东',0,0,2029),(2031,'石柱','shizhu','S','district','重庆',0,0,2030),(2032,'师宗','shizong','S','district','云南',0,0,2031),(2033,'石嘴山','shizuishan','S','city','宁夏',0,0,2032),(2034,'寿光','shouguang','S','district','山东',0,0,2033),(2035,'寿宁','shouning','S','district','福建',0,0,2034),(2036,'寿县','shouxian','S','district','安徽',0,0,2035),(2037,'寿阳','shouyang','S','district','山西',0,0,2036),(2038,'双柏','shuangbai','S','district','云南',0,0,2037),(2039,'双城','shuangcheng','S','district','黑龙江',0,0,2038),(2040,'双峰','shuangfeng','S','district','湖南',0,0,2039),(2041,'双河','shuanghe','S','city','新疆',0,0,2040),(2042,'双湖','shuanghu','S','district','西藏',0,0,2041),(2043,'双江','shuangjiang','S','district','云南',0,0,2042),(2044,'双辽','shuangliao','S','district','吉林',0,0,2043),(2045,'双流','shuangliu','S','district','四川',0,0,2044),(2046,'双滦','shuangluan','S','district','河北',0,0,2045),(2047,'双牌','shuangpai','S','district','湖南',0,0,2046),(2048,'双桥','shuangqiao','S','district','河北',0,0,2047),(2049,'双清','shuangqing','S','district','湖南',0,0,2048),(2050,'双塔','shuangta','S','district','辽宁',0,0,2049),(2051,'双台子','shuangtaizi','S','district','辽宁',0,0,2050),(2052,'双阳','shuangyang','S','district','吉林',0,0,2051),(2053,'双鸭山','shuangyashan','S','city','黑龙江',0,0,2052),(2054,'舒城','shucheng','S','district','安徽',0,0,2053),(2055,'疏附','shufu','S','district','新疆',0,0,2054),(2056,'水城','shuicheng','S','district','贵州',0,0,2055),(2057,'水富','shuifu','S','district','云南',0,0,2056),(2058,'水磨沟','shuimogou','S','district','新疆',0,0,2057),(2059,'舒兰','shulan','S','district','吉林',0,0,2058),(2060,'疏勒','shule','S','district','新疆',0,0,2059),(2061,'顺昌','shunchang','S','district','福建',0,0,2060),(2062,'顺城','shuncheng','S','district','辽宁',0,0,2061),(2063,'顺德','shunde','S','district','广东',0,0,2062),(2064,'顺河','shunhe','S','district','河南',0,0,2063),(2065,'顺平','shunping','S','district','河北',0,0,2064),(2066,'顺庆','shunqing','S','district','四川',0,0,2065),(2067,'顺义','shunyi','S','district','北京',0,0,2066),(2068,'朔城','shuocheng','S','district','山西',0,0,2067),(2069,'朔州','shuozhou','S','city','山西',0,0,2068),(2070,'蜀山','shushan','S','district','安徽',0,0,2069),(2071,'沭阳','shuyang','S','district','江苏',0,0,2070),(2072,'四方台','sifangtai','S','district','黑龙江',0,0,2071),(2073,'泗洪','sihong','S','district','江苏',0,0,2072),(2074,'四会','sihui','S','district','广东',0,0,2073),(2075,'思茅','simao','S','district','云南',0,0,2074),(2076,'思明','siming','S','district','福建',0,0,2075),(2077,'思南','sinan','S','district','贵州',0,0,2076),(2078,'四平','siping','S','city','吉林',0,0,2077),(2079,'泗水','sishui','S','district','山东',0,0,2078),(2080,'泗县','sixian','S','district','安徽',0,0,2079),(2081,'泗阳','siyang','S','district','江苏',0,0,2080),(2082,'四子王旗','siziwangqi','S','district','内蒙古',0,0,2081),(2083,'松北','songbei','S','district','黑龙江',0,0,2082),(2084,'松江','songjiang','S','district','上海',0,0,2083),(2085,'松岭','songling','S','district','黑龙江',0,0,2084),(2086,'嵩明','songming','S','district','云南',0,0,2085),(2087,'松潘','songpan','S','district','四川',0,0,2086),(2088,'松山','songshan','S','district','内蒙古',0,0,2087),(2089,'松桃','songtao','S','district','贵州',0,0,2088),(2090,'松溪','songxi','S','district','福建',0,0,2089),(2091,'嵩县','songxian','S','district','河南',0,0,2090),(2092,'松阳','songyang','S','district','浙江',0,0,2091),(2093,'松原','songyuan','S','city','吉林',0,0,2092),(2094,'松滋','songzi','S','district','湖北',0,0,2093),(2095,'肃北','subei','S','district','甘肃',0,0,2094),(2096,'宿城','sucheng','S','district','江苏',0,0,2095),(2097,'绥滨','suibin','S','district','黑龙江',0,0,2096),(2098,'遂昌','suichang','S','district','浙江',0,0,2097),(2099,'遂川','suichuan','S','district','江西',0,0,2098),(2100,'绥德','suide','S','district','陕西',0,0,2099),(2101,'绥芬河','suifenhe','S','district','黑龙江',0,0,2100),(2102,'绥化','suihua','S','city','黑龙江',0,0,2101),(2103,'绥江','suijiang','S','district','云南',0,0,2102),(2104,'绥棱','suileng','S','district','黑龙江',0,0,2103),(2105,'睢宁','suining','S','district','江苏',0,0,2104),(2106,'绥宁','suining','S','district','湖南',0,0,2105),(2107,'遂宁','suining','S','city','四川',0,0,2106),(2108,'遂平','suiping','S','district','河南',0,0,2107),(2109,'濉溪','suixi','S','district','安徽',0,0,2108),(2110,'遂溪','suixi','S','district','广东',0,0,2109),(2111,'睢县','suixian','S','district','河南',0,0,2110),(2112,'随县','suixian','S','district','湖北',0,0,2111),(2113,'睢阳','suiyang','S','district','河南',0,0,2112),(2114,'绥阳','suiyang','S','district','贵州',0,0,2113),(2115,'绥中','suizhong','S','district','辽宁',0,0,2114),(2116,'随州','suizhou','S','city','湖北',0,0,2115),(2117,'苏家屯','sujiatun','S','district','辽宁',0,0,2116),(2118,'肃南','sunan','S','district','甘肃',0,0,2117),(2119,'肃宁','suning','S','district','河北',0,0,2118),(2120,'苏尼特右旗','suniteyouqi','S','district','内蒙古',0,0,2119),(2121,'苏尼特左旗','sunitezuoqi','S','district','内蒙古',0,0,2120),(2122,'孙吴','sunwu','S','district','黑龙江',0,0,2121),(2123,'索县','suoxian','S','district','西藏',0,0,2122),(2124,'宿迁','suqian','S','city','江苏',0,0,2123),(2125,'宿松','susong','S','district','安徽',0,0,2124),(2126,'苏仙','suxian','S','district','湖南',0,0,2125),(2127,'宿豫','suyu','S','district','江苏',0,0,2126),(2128,'苏州','suzhou','S','city','江苏',0,0,2127),(2129,'宿州','suzhou','S','city','安徽',0,0,2128),(2130,'肃州','suzhou','S','district','甘肃',0,0,2129),(2131,'塔城','tacheng','T','city','新疆',0,0,2130),(2132,'塔河','tahe','T','district','黑龙江',0,0,2131),(2133,'漯河','tahe','T','city','河南',0,0,2132),(2134,'台安','taian','T','district','辽宁',0,0,2133),(2135,'泰安','taian','T','city','山东',0,0,2134),(2136,'太白','taibai','T','district','陕西',0,0,2135),(2137,'台北','taibei','T','district','台湾省',0,0,2136),(2138,'太仓','taicang','T','district','江苏',0,0,2137),(2139,'台儿庄','taierzhuang','T','district','山东',0,0,2138),(2140,'太谷','taigu','T','district','山西',0,0,2139),(2141,'太和','taihe','T','district','辽宁',0,0,2140),(2142,'泰和','taihe','T','district','江西',0,0,2141),(2143,'太湖','taihu','T','district','安徽',0,0,2142),(2144,'台江','taijiang','T','district','福建',0,0,2143),(2145,'太康','taikang','T','district','河南',0,0,2144),(2146,'泰来','tailai','T','district','黑龙江',0,0,2145),(2147,'台南','tainan','T','district','台湾省',0,0,2146),(2148,'泰宁','taining','T','district','福建',0,0,2147),(2149,'太平','taiping','T','district','辽宁',0,0,2148),(2150,'太仆寺旗','taipusiqi','T','district','内蒙古',0,0,2149),(2151,'台前','taiqian','T','district','河南',0,0,2150),(2152,'泰山','taishan','T','district','山东',0,0,2151),(2153,'台山','taishan','T','district','广东',0,0,2152),(2154,'泰顺','taishun','T','district','浙江',0,0,2153),(2155,'台湾','taiwan','T','city','台湾省',0,0,2154),(2156,'泰兴','taixing','T','district','江苏',0,0,2155),(2157,'太原','taiyuan','T','city','山西',0,0,2156),(2158,'台中','taizhong','T','district','台湾省',0,0,2157),(2159,'泰州','taizhou','T','city','江苏',0,0,2158),(2160,'台州','taizhou','T','city','浙江',0,0,2159),(2161,'太子河','taizihe','T','district','辽宁',0,0,2160),(2162,'郯城','tancheng','T','district','山东',0,0,2161),(2163,'唐河','tanghe','T','district','河南',0,0,2162),(2164,'唐山','tangshan','T','city','河北',0,0,2163),(2165,'汤旺','tangwang','T','district','黑龙江',0,0,2164),(2166,'唐县','tangxian','T','district','河北',0,0,2165),(2167,'汤阴','tangyin','T','district','河南',0,0,2166),(2168,'汤原','tangyuan','T','district','黑龙江',0,0,2167),(2169,'覃塘','tantang','T','district','广西',0,0,2168),(2170,'洮北','taobei','T','district','吉林',0,0,2169),(2171,'桃城','taocheng','T','district','河北',0,0,2170),(2172,'桃江','taojiang','T','district','湖南',0,0,2171),(2173,'洮南','taonan','T','district','吉林',0,0,2172),(2174,'桃山','taoshan','T','district','黑龙江',0,0,2173),(2175,'桃源','taoyuan','T','district','湖南',0,0,2174),(2176,'桃园','taoyuan','T','district','台湾省',0,0,2175),(2177,'塔什库尔干','tashenkuergan','T','district','新疆',0,0,2176),(2178,'特克斯','tekesi','T','district','新疆',0,0,2177),(2179,'腾冲','tengchong','T','district','云南',0,0,2178),(2180,'藤县','tengxian','T','district','广西',0,0,2179),(2181,'滕州','tengzhou','T','district','山东',0,0,2180),(2182,'天等','tiandeng','T','district','广西',0,0,2181),(2183,'田东','tiandong','T','district','广西',0,0,2182),(2184,'天峨','tiane','T','district','广西',0,0,2183),(2185,'天河','tianhe','T','district','广东',0,0,2184),(2186,'田家庵','tianjiaan','T','district','安徽',0,0,2185),(2187,'天津','tianjin','T','city','天津',1,0,2186),(2188,'天峻','tianjun','T','district','青海',0,0,2187),(2189,'田林','tianlin','T','district','广西',0,0,2188),(2190,'天门','tianmen','T','city','湖北',0,0,2189),(2191,'天宁','tianning','T','district','江苏',0,0,2190),(2192,'天桥','tianqiao','T','district','山东',0,0,2191),(2193,'天全','tianquan','T','district','四川',0,0,2192),(2194,'天山','tianshan','T','district','新疆',0,0,2193),(2195,'天水','tianshui','T','city','甘肃',0,0,2194),(2196,'天台','tiantai','T','district','浙江',0,0,2195),(2197,'天心','tianxin','T','district','湖南',0,0,2196),(2198,'天涯','tianya','T','district','海南',0,0,2197),(2199,'田阳','tianyang','T','district','广西',0,0,2198),(2200,'天元','tianyuan','T','district','湖南',0,0,2199),(2201,'天长','tianzhang','T','district','安徽',0,0,2200),(2202,'天镇','tianzhen','T','district','山西',0,0,2201),(2203,'天柱','tianzhu','T','district','贵州',0,0,2202),(2204,'天祝','tianzhu','T','district','甘肃',0,0,2203),(2205,'铁东','tiedong','T','district','辽宁',0,0,2204),(2206,'铁锋','tiefeng','T','district','黑龙江',0,0,2205),(2207,'铁力','tieli','T','district','黑龙江',0,0,2206),(2208,'铁岭','tieling','T','city','辽宁',0,0,2207),(2209,'铁门关','tiemenguan','T','city','新疆',0,0,2208),(2210,'铁山','tieshan','T','district','湖北',0,0,2209),(2211,'铁山港','tieshangang','T','district','广西',0,0,2210),(2212,'铁西','tiexi','T','district','辽宁',0,0,2211),(2213,'亭湖','tinghu','T','district','江苏',0,0,2212),(2214,'同安','tongan','T','district','福建',0,0,2213),(2215,'桐柏','tongbai','T','district','河南',0,0,2214),(2216,'桐城','tongcheng','T','district','安徽',0,0,2215),(2217,'通城','tongcheng','T','district','湖北',0,0,2216),(2218,'通川','tongchuan','T','district','四川',0,0,2217),(2219,'铜川','tongchuan','T','city','陕西',0,0,2218),(2220,'通道','tongdao','T','district','湖南',0,0,2219),(2221,'同德','tongde','T','district','青海',0,0,2220),(2222,'铜鼓','tonggu','T','district','江西',0,0,2221),(2223,'铜官','tongguan','T','district','安徽',0,0,2222),(2224,'潼关','tongguan','T','district','陕西',0,0,2223),(2225,'通海','tonghai','T','district','云南',0,0,2224),(2226,'通河','tonghe','T','district','黑龙江',0,0,2225),(2227,'通化','tonghua','T','city','吉林',0,0,2226),(2228,'同江','tongjiang','T','district','黑龙江',0,0,2227),(2229,'通江','tongjiang','T','district','四川',0,0,2228),(2230,'铜梁','tongliang','T','district','重庆',0,0,2229),(2231,'通辽','tongliao','T','city','内蒙古',0,0,2230),(2232,'铜陵','tongling','T','city','安徽',0,0,2231),(2233,'桐庐','tonglu','T','district','浙江',0,0,2232),(2234,'潼南','tongnan','T','district','重庆',0,0,2233),(2235,'铜仁','tongren','T','city','贵州',0,0,2234),(2236,'同仁','tongren','T','district','青海',0,0,2235),(2237,'铜山','tongshan','T','district','江苏',0,0,2236),(2238,'通山','tongshan','T','district','湖北',0,0,2237),(2239,'通渭','tongwei','T','district','甘肃',0,0,2238),(2240,'桐乡','tongxiang','T','district','浙江',0,0,2239),(2241,'同心','tongxin','T','district','宁夏',0,0,2240),(2242,'通许','tongxu','T','district','河南',0,0,2241),(2243,'通榆','tongyu','T','district','吉林',0,0,2242),(2244,'通州','tongzhou','T','district','北京',0,0,2243),(2245,'桐梓','tongzi','T','district','贵州',0,0,2244),(2246,'头屯河','toutunhe','T','district','新疆',0,0,2245),(2247,'团风','tuanfeng','T','district','湖北',0,0,2246),(2248,'吐鲁番','tulufan','T','city','新疆',0,0,2247),(2249,'图们','tumen','T','district','吉林',0,0,2248),(2250,'土默特右旗','tumoteyouqi','T','district','内蒙古',0,0,2249),(2251,'土默特左旗','tumotezuoqi','T','district','内蒙古',0,0,2250),(2252,'图木舒克','tumushuke','T','city','新疆',0,0,2251),(2253,'屯昌','tunchang','T','city','海南',0,0,2252),(2254,'屯留','tunliu','T','district','山西',0,0,2253),(2255,'屯溪','tunxi','T','district','安徽',0,0,2254),(2256,'托克托','tuoketuo','T','district','内蒙古',0,0,2255),(2257,'托克逊','tuokexun','T','district','新疆',0,0,2256),(2258,'托里','tuoli','T','district','新疆',0,0,2257),(2259,'突泉','tuquan','T','district','内蒙古',0,0,2258),(2260,'瓦房店','wafangdian','W','district','辽宁',0,0,2259),(2261,'万安','wanan','W','district','江西',0,0,2260),(2262,'万柏','wanbai','W','district','山西',0,0,2261),(2263,'宛城','wancheng','W','district','河南',0,0,2262),(2264,'旺苍','wangcang','W','district','四川',0,0,2263),(2265,'望城','wangcheng','W','district','湖南',0,0,2264),(2266,'望都','wangdou','W','district','河北',0,0,2265),(2267,'望花','wanghua','W','district','辽宁',0,0,2266),(2268,'望江','wangjiang','W','district','安徽',0,0,2267),(2269,'望奎','wangkui','W','district','黑龙江',0,0,2268),(2270,'望谟','wangmo','W','district','贵州',0,0,2269),(2271,'汪清','wangqing','W','district','吉林',0,0,2270),(2272,'王益','wangyi','W','district','陕西',0,0,2271),(2273,'万年','wannian','W','district','江西',0,0,2272),(2274,'万宁','wanning','W','city','海南',0,0,2273),(2275,'万全','wanquan','W','district','河北',0,0,2274),(2276,'万荣','wanrong','W','district','山西',0,0,2275),(2277,'万山','wanshan','W','district','贵州',0,0,2276),(2278,'万秀','wanxiu','W','district','广西',0,0,2277),(2279,'万源','wanyuan','W','district','四川',0,0,2278),(2280,'万载','wanzai','W','district','江西',0,0,2279),(2281,'湾沚','wanzhi','W','district','安徽',0,0,2280),(2282,'万州','wanzhou','W','district','重庆',0,0,2281),(2283,'卫滨','weibin','W','district','河南',0,0,2282),(2284,'渭滨','weibin','W','district','陕西',0,0,2283),(2285,'围场','weichang','W','district','河北',0,0,2284),(2286,'潍城','weicheng','W','district','山东',0,0,2285),(2287,'渭城','weicheng','W','district','陕西',0,0,2286),(2288,'卫东','weidong','W','district','河南',0,0,2287),(2289,'魏都','weidou','W','district','河南',0,0,2288),(2290,'潍坊','weifang','W','city','山东',0,0,2289),(2291,'威海','weihai','W','city','山东',0,0,2290),(2292,'卫辉','weihui','W','district','河南',0,0,2291),(2293,'渭南','weinan','W','city','陕西',0,0,2292),(2294,'威宁','weining','W','district','贵州',0,0,2293),(2295,'微山','weishan','W','district','山东',0,0,2294),(2296,'巍山','weishan','W','district','云南',0,0,2295),(2297,'尉氏','weishi','W','district','河南',0,0,2296),(2298,'维西','weixi','W','district','云南',0,0,2297),(2299,'魏县','weixian','W','district','河北',0,0,2298),(2300,'威县','weixian','W','district','河北',0,0,2299),(2301,'威信','weixin','W','district','云南',0,0,2300),(2302,'未央','weiyang','W','district','陕西',0,0,2301),(2303,'威远','weiyuan','W','district','四川',0,0,2302),(2304,'渭源','weiyuan','W','district','甘肃',0,0,2303),(2305,'文安','wenan','W','district','河北',0,0,2304),(2306,'文昌','wenchang','W','city','海南',0,0,2305),(2307,'文成','wencheng','W','district','浙江',0,0,2306),(2308,'汶川','wenchuan','W','district','四川',0,0,2307),(2309,'文登','wendeng','W','district','山东',0,0,2308),(2310,'文峰','wenfeng','W','district','河南',0,0,2309),(2311,'瓮安','wengan','W','district','贵州',0,0,2310),(2312,'翁牛特旗','wengniuteqi','W','district','内蒙古',0,0,2311),(2313,'翁源','wengyuan','W','district','广东',0,0,2312),(2314,'温江','wenjiang','W','district','四川',0,0,2313),(2315,'温岭','wenling','W','district','浙江',0,0,2314),(2316,'温泉','wenquan','W','district','新疆',0,0,2315),(2317,'文山','wenshan','W','city','云南',0,0,2316),(2318,'汶上','wenshang','W','district','山东',0,0,2317),(2319,'文圣','wensheng','W','district','辽宁',0,0,2318),(2320,'文水','wenshui','W','district','山西',0,0,2319),(2321,'温宿','wensu','W','district','新疆',0,0,2320),(2322,'闻喜','wenxi','W','district','山西',0,0,2321),(2323,'温县','wenxian','W','district','河南',0,0,2322),(2324,'文县','wenxian','W','district','甘肃',0,0,2323),(2325,'温州','wenzhou','W','city','浙江',0,0,2324),(2326,'卧龙','wolong','W','district','河南',0,0,2325),(2327,'涡阳','woyang','W','district','安徽',0,0,2326),(2328,'武安','wuan','W','district','河北',0,0,2327),(2329,'吴堡','wubu','W','district','陕西',0,0,2328),(2330,'五常','wuchang','W','district','黑龙江',0,0,2329),(2331,'武昌','wuchang','W','district','湖北',0,0,2330),(2332,'婺城','wucheng','W','district','浙江',0,0,2331),(2333,'武城','wucheng','W','district','山东',0,0,2332),(2334,'武川','wuchuan','W','district','内蒙古',0,0,2333),(2335,'吴川','wuchuan','W','district','广东',0,0,2334),(2336,'务川','wuchuan','W','district','贵州',0,0,2335),(2337,'乌翠','wucui','W','district','黑龙江',0,0,2336),(2338,'乌达','wuda','W','district','内蒙古',0,0,2337),(2339,'五大连池','wudalianchi','W','district','黑龙江',0,0,2338),(2340,'乌当','wudang','W','district','贵州',0,0,2339),(2341,'无棣','wudi','W','district','山东',0,0,2340),(2342,'武定','wuding','W','district','云南',0,0,2341),(2343,'武都','wudou','W','district','甘肃',0,0,2342),(2344,'乌尔禾','wuerhe','W','district','新疆',0,0,2343),(2345,'五峰','wufeng','W','district','湖北',0,0,2344),(2346,'舞钢','wugang','W','district','河南',0,0,2345),(2347,'武冈','wugang','W','district','湖南',0,0,2346),(2348,'武功','wugong','W','district','陕西',0,0,2347),(2349,'乌海','wuhai','W','city','内蒙古',0,0,2348),(2350,'武汉','wuhan','W','city','湖北',1,0,2349),(2351,'五河','wuhe','W','district','安徽',0,0,2350),(2352,'武侯','wuhou','W','district','四川',0,0,2351),(2353,'芜湖','wuhu','W','city','安徽',0,0,2352),(2354,'五华','wuhua','W','district','广东',0,0,2353),(2355,'无极','wuji','W','district','河北',0,0,2354),(2356,'伍家岗','wujiagang','W','district','湖北',0,0,2355),(2357,'吴江','wujiang','W','district','江苏',0,0,2356),(2358,'武江','wujiang','W','district','广东',0,0,2357),(2359,'五家渠','wujiaqu','W','city','新疆',0,0,2358),(2360,'武进','wujin','W','district','江苏',0,0,2359),(2361,'乌兰','wulan','W','district','青海',0,0,2360),(2362,'乌兰察布','wulanchabu','W','city','内蒙古',0,0,2361),(2363,'乌兰浩特','wulanhaote','W','district','内蒙古',0,0,2362),(2364,'乌拉特后旗','wulatehouqi','W','district','内蒙古',0,0,2363),(2365,'乌拉特前旗','wulateqianqi','W','district','内蒙古',0,0,2364),(2366,'乌拉特中旗','wulatezhongqi','W','district','内蒙古',0,0,2365),(2367,'五莲','wulian','W','district','山东',0,0,2366),(2368,'武陵','wuling','W','district','湖南',0,0,2367),(2369,'武陵源','wulingyuan','W','district','湖南',0,0,2368),(2370,'武隆','wulong','W','district','重庆',0,0,2369),(2371,'乌鲁木齐','wulumuqi','W','city','新疆',0,0,2370),(2372,'武鸣','wuming','W','district','广西',0,0,2371),(2373,'武宁','wuning','W','district','江西',0,0,2372),(2374,'武平','wuping','W','district','福建',0,0,2373),(2375,'吴起','wuqi','W','district','陕西',0,0,2374),(2376,'乌恰','wuqia','W','district','新疆',0,0,2375),(2377,'武强','wuqiang','W','district','河北',0,0,2376),(2378,'吴桥','wuqiao','W','district','河北',0,0,2377),(2379,'武清','wuqing','W','district','天津',0,0,2378),(2380,'巫山','wushan','W','district','重庆',0,0,2379),(2381,'武山','wushan','W','district','甘肃',0,0,2380),(2382,'乌什','wushen','W','district','新疆',0,0,2381),(2383,'武胜','wusheng','W','district','四川',0,0,2382),(2384,'乌审旗','wushenqi','W','district','内蒙古',0,0,2383),(2385,'乌苏','wusu','W','district','新疆',0,0,2384),(2386,'五台','wutai','W','district','山西',0,0,2385),(2387,'五通桥','wutongqiao','W','district','四川',0,0,2386),(2388,'无为','wuwei','W','district','安徽',0,0,2387),(2389,'武威','wuwei','W','city','甘肃',0,0,2388),(2390,'无锡','wuxi','W','city','江苏',0,0,2389),(2391,'巫溪','wuxi','W','district','重庆',0,0,2390),(2392,'武乡','wuxiang','W','district','山西',0,0,2391),(2393,'吴兴','wuxing','W','district','浙江',0,0,2392),(2394,'武宣','wuxuan','W','district','广西',0,0,2393),(2395,'武穴','wuxue','W','district','湖北',0,0,2394),(2396,'舞阳','wuyang','W','district','河南',0,0,2395),(2397,'武邑','wuyi','W','district','河北',0,0,2396),(2398,'武义','wuyi','W','district','浙江',0,0,2397),(2399,'武夷山','wuyishan','W','district','福建',0,0,2398),(2400,'五原','wuyuan','W','district','内蒙古',0,0,2399),(2401,'婺源','wuyuan','W','district','江西',0,0,2400),(2402,'五寨','wuzhai','W','district','山西',0,0,2401),(2403,'武陟','wuzhi','W','district','河南',0,0,2402),(2404,'五指山','wuzhishan','W','city','海南',0,0,2403),(2405,'吴中','wuzhong','W','district','江苏',0,0,2404),(2406,'吴忠','wuzhong','W','city','宁夏',0,0,2405),(2407,'梧州','wuzhou','W','city','广西',0,0,2406),(2408,'夏河','xiahe','X','district','甘肃',0,0,2407),(2409,'峡江','xiajiang','X','district','江西',0,0,2408),(2410,'夏津','xiajin','X','district','山东',0,0,2409),(2411,'下陆','xialu','X','district','湖北',0,0,2410),(2412,'厦门','xiamen','X','city','福建',1,0,2411),(2413,'西安','xian','X','district','吉林',1,0,2412),(2414,'县','xian','X','district','甘肃',0,0,2413),(2415,'咸安','xianan','X','district','湖北',0,0,2414),(2416,'咸丰','xianfeng','X','district','湖北',0,0,2415),(2417,'翔安','xiangan','X','district','福建',0,0,2416),(2418,'相城','xiangcheng','X','district','江苏',0,0,2417),(2419,'芗城','xiangcheng','X','district','福建',0,0,2418),(2420,'襄城','xiangcheng','X','district','河南',0,0,2419),(2421,'项城','xiangcheng','X','district','河南',0,0,2420),(2422,'乡城','xiangcheng','X','district','四川',0,0,2421),(2423,'湘东','xiangdong','X','district','江西',0,0,2422),(2424,'襄都','xiangdou','X','district','河北',0,0,2423),(2425,'香坊','xiangfang','X','district','黑龙江',0,0,2424),(2426,'襄汾','xiangfen','X','district','山西',0,0,2425),(2427,'祥符','xiangfu','X','district','河南',0,0,2426),(2428,'香港','xianggang','X','city','香港特别行政区',0,0,2427),(2429,'香格里拉','xianggelila','X','district','云南',0,0,2428),(2430,'香河','xianghe','X','district','河北',0,0,2429),(2431,'镶黄旗','xianghuangqi','X','district','内蒙古',0,0,2430),(2432,'乡宁','xiangning','X','district','山西',0,0,2431),(2433,'湘桥','xiangqiao','X','district','广东',0,0,2432),(2434,'象山','xiangshan','X','district','浙江',0,0,2433),(2435,'相山','xiangshan','X','district','安徽',0,0,2434),(2436,'响水','xiangshui','X','district','江苏',0,0,2435),(2437,'湘潭','xiangtan','X','city','湖南',0,0,2436),(2438,'湘西','xiangxi','X','city','湖南',0,0,2437),(2439,'湘乡','xiangxiang','X','district','湖南',0,0,2438),(2440,'向阳','xiangyang','X','district','黑龙江',0,0,2439),(2441,'襄阳','xiangyang','X','city','湖北',0,0,2440),(2442,'湘阴','xiangyin','X','district','湖南',0,0,2441),(2443,'襄垣','xiangyuan','X','district','山西',0,0,2442),(2444,'祥云','xiangyun','X','district','云南',0,0,2443),(2445,'襄州','xiangzhou','X','district','湖北',0,0,2444),(2446,'香洲','xiangzhou','X','district','广东',0,0,2445),(2447,'象州','xiangzhou','X','district','广西',0,0,2446),(2448,'仙居','xianju','X','district','浙江',0,0,2447),(2449,'咸宁','xianning','X','city','湖北',0,0,2448),(2450,'仙桃','xiantao','X','city','湖北',0,0,2449),(2451,'献县','xianxian','X','district','河北',0,0,2450),(2452,'咸阳','xianyang','X','city','陕西',0,0,2451),(2453,'仙游','xianyou','X','district','福建',0,0,2452),(2454,'孝昌','xiaochang','X','district','湖北',0,0,2453),(2455,'小店','xiaodian','X','district','山西',0,0,2454),(2456,'孝感','xiaogan','X','city','湖北',0,0,2455),(2457,'小金','xiaojin','X','district','四川',0,0,2456),(2458,'孝南','xiaonan','X','district','湖北',0,0,2457),(2459,'萧山','xiaoshan','X','district','浙江',0,0,2458),(2460,'猇亭','xiaoting','X','district','湖北',0,0,2459),(2461,'萧县','xiaoxian','X','district','安徽',0,0,2460),(2462,'孝义','xiaoyi','X','district','山西',0,0,2461),(2463,'霞浦','xiapu','X','district','福建',0,0,2462),(2464,'霞山','xiashan','X','district','广东',0,0,2463),(2465,'夏县','xiaxian','X','district','山西',0,0,2464),(2466,'夏邑','xiayi','X','district','河南',0,0,2465),(2467,'西昌','xichang','X','district','四川',0,0,2466),(2468,'西城','xicheng','X','district','北京',0,0,2467),(2469,'西充','xichong','X','district','四川',0,0,2468),(2470,'西畴','xichou','X','district','云南',0,0,2469),(2471,'淅川','xichuan','X','district','河南',0,0,2470),(2472,'喜德','xide','X','district','四川',0,0,2471),(2473,'谢家集','xiejiaji','X','district','安徽',0,0,2472),(2474,'谢通门','xietongmen','X','district','西藏',0,0,2473),(2475,'西丰','xifeng','X','district','辽宁',0,0,2474),(2476,'息烽','xifeng','X','district','贵州',0,0,2475),(2477,'西峰','xifeng','X','district','甘肃',0,0,2476),(2478,'西岗','xigang','X','district','辽宁',0,0,2477),(2479,'西工','xigong','X','district','河南',0,0,2478),(2480,'西固','xigu','X','district','甘肃',0,0,2479),(2481,'细河','xihe','X','district','辽宁',0,0,2480),(2482,'西和','xihe','X','district','甘肃',0,0,2481),(2483,'溪湖','xihu','X','district','辽宁',0,0,2482),(2484,'西湖','xihu','X','district','浙江',0,0,2483),(2485,'西华','xihua','X','district','河南',0,0,2484),(2486,'西吉','xiji','X','district','宁夏',0,0,2485),(2487,'西林','xilin','X','district','广西',0,0,2486),(2488,'西陵','xiling','X','district','湖北',0,0,2487),(2489,'锡林郭勒盟','xilinguoleimeng','X','city','内蒙古',0,0,2488),(2490,'锡林浩特','xilinhaote','X','district','内蒙古',0,0,2489),(2491,'西盟','ximeng','X','district','云南',0,0,2490),(2492,'新安','xinan','X','district','河南',0,0,2491),(2493,'新巴尔虎右旗','xinbaerhuyouqi','X','district','内蒙古',0,0,2492),(2494,'新巴尔虎左旗','xinbaerhuzuoqi','X','district','内蒙古',0,0,2493),(2495,'新北','xinbei','X','district','江苏',0,0,2494),(2496,'新宾','xinbin','X','district','辽宁',0,0,2495),(2497,'新蔡','xincai','X','district','河南',0,0,2496),(2498,'新昌','xinchang','X','district','浙江',0,0,2497),(2499,'新城','xincheng','X','district','内蒙古',0,0,2498),(2500,'忻城','xincheng','X','district','广西',0,0,2499),(2501,'信都','xindou','X','district','河北',0,0,2500),(2502,'新都','xindou','X','district','四川',0,0,2501),(2503,'信丰','xinfeng','X','district','江西',0,0,2502),(2504,'新丰','xinfeng','X','district','广东',0,0,2503),(2505,'忻府','xinfu','X','district','山西',0,0,2504),(2506,'新抚','xinfu','X','district','辽宁',0,0,2505),(2507,'兴安','xingan','X','district','黑龙江',0,0,2506),(2508,'新干','xingan','X','district','江西',0,0,2507),(2509,'兴安盟','xinganmeng','X','city','内蒙古',0,0,2508),(2510,'兴宾','xingbin','X','district','广西',0,0,2509),(2511,'兴城','xingcheng','X','district','辽宁',0,0,2510),(2512,'兴国','xingguo','X','district','江西',0,0,2511),(2513,'兴海','xinghai','X','district','青海',0,0,2512),(2514,'兴和','xinghe','X','district','内蒙古',0,0,2513),(2515,'兴化','xinghua','X','district','江苏',0,0,2514),(2516,'杏花岭','xinghualing','X','district','山西',0,0,2515),(2517,'荥经','xingjing','X','district','四川',0,0,2516),(2518,'兴隆','xinglong','X','district','河北',0,0,2517),(2519,'兴隆台','xinglongtai','X','district','辽宁',0,0,2518),(2520,'兴宁','xingning','X','district','广东',0,0,2519),(2521,'兴平','xingping','X','district','陕西',0,0,2520),(2522,'兴庆','xingqing','X','district','宁夏',0,0,2521),(2523,'兴仁','xingren','X','district','贵州',0,0,2522),(2524,'兴山','xingshan','X','district','黑龙江',0,0,2523),(2525,'邢台','xingtai','X','city','河北',0,0,2524),(2526,'行唐','xingtang','X','district','河北',0,0,2525),(2527,'兴文','xingwen','X','district','四川',0,0,2526),(2528,'兴县','xingxian','X','district','山西',0,0,2527),(2529,'荥阳','xingyang','X','district','河南',0,0,2528),(2530,'兴业','xingye','X','district','广西',0,0,2529),(2531,'兴义','xingyi','X','district','贵州',0,0,2530),(2532,'新河','xinhe','X','district','河北',0,0,2531),(2533,'新和','xinhe','X','district','新疆',0,0,2532),(2534,'新华','xinhua','X','district','河北',0,0,2533),(2535,'新化','xinhua','X','district','湖南',0,0,2534),(2536,'新晃','xinhuang','X','district','湖南',0,0,2535),(2537,'新会','xinhui','X','district','广东',0,0,2536),(2538,'西宁','xining','X','city','青海',0,0,2537),(2539,'辛集','xinji','X','district','河北',0,0,2538),(2540,'新建','xinjian','X','district','江西',0,0,2539),(2541,'新绛','xinjiang','X','district','山西',0,0,2540),(2542,'新津','xinjin','X','district','四川',0,0,2541),(2543,'新乐','xinle','X','district','河北',0,0,2542),(2544,'新林','xinlin','X','district','黑龙江',0,0,2543),(2545,'新龙','xinlong','X','district','四川',0,0,2544),(2546,'新罗','xinluo','X','district','福建',0,0,2545),(2547,'新密','xinmi','X','district','河南',0,0,2546),(2548,'新民','xinmin','X','district','辽宁',0,0,2547),(2549,'新宁','xinning','X','district','湖南',0,0,2548),(2550,'新平','xinping','X','district','云南',0,0,2549),(2551,'新邱','xinqiu','X','district','辽宁',0,0,2550),(2552,'新荣','xinrong','X','district','山西',0,0,2551),(2553,'新邵','xinshao','X','district','湖南',0,0,2552),(2554,'新市','xinshi','X','district','新疆',0,0,2553),(2555,'新泰','xintai','X','district','山东',0,0,2554),(2556,'新田','xintian','X','district','湖南',0,0,2555),(2557,'新吴','xinwu','X','district','江苏',0,0,2556),(2558,'新县','xinxian','X','district','河南',0,0,2557),(2559,'新乡','xinxiang','X','city','河南',0,0,2558),(2560,'新兴','xinxing','X','district','黑龙江',0,0,2559),(2561,'新星','xinxing','X','city','新疆',0,0,2560),(2562,'信阳','xinyang','X','city','河南',0,0,2561),(2563,'新野','xinye','X','district','河南',0,0,2562),(2564,'新沂','xinyi','X','district','江苏',0,0,2563),(2565,'信宜','xinyi','X','district','广东',0,0,2564),(2566,'新余','xinyu','X','city','江西',0,0,2565),(2567,'新源','xinyuan','X','district','新疆',0,0,2566),(2568,'新郑','xinzheng','X','district','河南',0,0,2567),(2569,'忻州','xinzhou','X','city','山西',0,0,2568),(2570,'信州','xinzhou','X','district','江西',0,0,2569),(2571,'新洲','xinzhou','X','district','湖北',0,0,2570),(2572,'新竹','xinzhu','X','district','台湾省',0,0,2571),(2573,'雄县','xiongxian','X','district','河北',0,0,2572),(2574,'西平','xiping','X','district','河南',0,0,2573),(2575,'西青','xiqing','X','district','天津',0,0,2574),(2576,'西区','xiqu','X','district','四川',0,0,2575),(2577,'西塞山','xisaishan','X','district','湖北',0,0,2576),(2578,'锡山','xishan','X','district','江苏',0,0,2577),(2579,'西山','xishan','X','district','云南',0,0,2578),(2580,'西沙群岛','xishaqundao','X','district','海南',0,0,2579),(2581,'西市','xishi','X','district','辽宁',0,0,2580),(2582,'西双版纳','xishuangbanna','X','city','云南',0,0,2581),(2583,'浠水','xishui','X','district','湖北',0,0,2582),(2584,'习水','xishui','X','district','贵州',0,0,2583),(2585,'秀峰','xiufeng','X','district','广西',0,0,2584),(2586,'休宁','xiuning','X','district','安徽',0,0,2585),(2587,'秀山','xiushan','X','district','重庆',0,0,2586),(2588,'修水','xiushui','X','district','江西',0,0,2587),(2589,'修文','xiuwen','X','district','贵州',0,0,2588),(2590,'修武','xiuwu','X','district','河南',0,0,2589),(2591,'岫岩','xiuyan','X','district','辽宁',0,0,2590),(2592,'秀英','xiuying','X','district','海南',0,0,2591),(2593,'秀屿','xiuyu','X','district','福建',0,0,2592),(2594,'秀洲','xiuzhou','X','district','浙江',0,0,2593),(2595,'西乌珠穆沁旗','xiwuzhumuqinqi','X','district','内蒙古',0,0,2594),(2596,'西峡','xixia','X','district','河南',0,0,2595),(2597,'西夏','xixia','X','district','宁夏',0,0,2596),(2598,'隰县','xixian','X','district','山西',0,0,2597),(2599,'息县','xixian','X','district','河南',0,0,2598),(2600,'西乡','xixiang','X','district','陕西',0,0,2599),(2601,'西乡塘','xixiangtang','X','district','广西',0,0,2600),(2602,'西秀','xixiu','X','district','贵州',0,0,2601),(2603,'昔阳','xiyang','X','district','山西',0,0,2602),(2604,'宣城','xuancheng','X','city','安徽',0,0,2603),(2605,'宣恩','xuanen','X','district','湖北',0,0,2604),(2606,'宣汉','xuanhan','X','district','四川',0,0,2605),(2607,'宣化','xuanhua','X','district','河北',0,0,2606),(2608,'宣威','xuanwei','X','district','云南',0,0,2607),(2609,'玄武','xuanwu','X','district','江苏',0,0,2608),(2610,'宣州','xuanzhou','X','district','安徽',0,0,2609),(2611,'许昌','xuchang','X','city','河南',0,0,2610),(2612,'薛城','xuecheng','X','district','山东',0,0,2611),(2613,'徐汇','xuhui','X','district','上海',0,0,2612),(2614,'寻甸','xundian','X','district','云南',0,0,2613),(2615,'循化','xunhua','X','district','青海',0,0,2614),(2616,'逊克','xunke','X','district','黑龙江',0,0,2615),(2617,'寻乌','xunwu','X','district','江西',0,0,2616),(2618,'浚县','xunxian','X','district','河南',0,0,2617),(2619,'浔阳','xunyang','X','district','江西',0,0,2618),(2620,'旬阳','xunyang','X','district','陕西',0,0,2619),(2621,'旬邑','xunyi','X','district','陕西',0,0,2620),(2622,'溆浦','xupu','X','district','湖南',0,0,2621),(2623,'徐水','xushui','X','district','河北',0,0,2622),(2624,'徐闻','xuwen','X','district','广东',0,0,2623),(2625,'盱眙','xuyi','X','district','江苏',0,0,2624),(2626,'叙永','xuyong','X','district','四川',0,0,2625),(2627,'徐州','xuzhou','X','city','江苏',0,0,2626),(2628,'叙州','xuzhou','X','district','四川',0,0,2627),(2629,'雅安','yaan','Y','city','四川',0,0,2628),(2630,'亚东','yadong','Y','district','西藏',0,0,2629),(2631,'雅江','yajiang','Y','district','四川',0,0,2630),(2632,'牙克石','yakeshi','Y','district','内蒙古',0,0,2631),(2633,'延安','yanan','Y','city','陕西',0,0,2632),(2634,'延边','yanbian','Y','city','吉林',0,0,2633),(2635,'盐边','yanbian','Y','district','四川',0,0,2634),(2636,'延长','yanchang','Y','district','陕西',0,0,2635),(2637,'盐城','yancheng','Y','city','江苏',0,0,2636),(2638,'郾城','yancheng','Y','district','河南',0,0,2637),(2639,'盐池','yanchi','Y','district','宁夏',0,0,2638),(2640,'延川','yanchuan','Y','district','陕西',0,0,2639),(2641,'盐都','yandou','Y','district','江苏',0,0,2640),(2642,'雁峰','yanfeng','Y','district','湖南',0,0,2641),(2643,'漾濞','yangbi','Y','district','云南',0,0,2642),(2644,'阳城','yangcheng','Y','district','山西',0,0,2643),(2645,'阳春','yangchun','Y','district','广东',0,0,2644),(2646,'阳东','yangdong','Y','district','广东',0,0,2645),(2647,'阳高','yanggao','Y','district','山西',0,0,2646),(2648,'阳谷','yanggu','Y','district','山东',0,0,2647),(2649,'阳江','yangjiang','Y','city','广东',0,0,2648),(2650,'杨陵','yangling','Y','district','陕西',0,0,2649),(2651,'阳明','yangming','Y','district','黑龙江',0,0,2650),(2652,'杨浦','yangpu','Y','district','上海',0,0,2651),(2653,'阳曲','yangqu','Y','district','山西',0,0,2652),(2654,'阳泉','yangquan','Y','city','山西',0,0,2653),(2655,'阳山','yangshan','Y','district','广东',0,0,2654),(2656,'阳朔','yangshuo','Y','district','广西',0,0,2655),(2657,'阳西','yangxi','Y','district','广东',0,0,2656),(2658,'洋县','yangxian','Y','district','陕西',0,0,2657),(2659,'阳信','yangxin','Y','district','山东',0,0,2658),(2660,'阳新','yangxin','Y','district','湖北',0,0,2659),(2661,'阳原','yangyuan','Y','district','河北',0,0,2660),(2662,'扬中','yangzhong','Y','district','江苏',0,0,2661),(2663,'扬州','yangzhou','Y','city','江苏',0,0,2662),(2664,'沿河','yanhe','Y','district','贵州',0,0,2663),(2665,'盐湖','yanhu','Y','district','山西',0,0,2664),(2666,'延吉','yanji','Y','district','吉林',0,0,2665),(2667,'雁江','yanjiang','Y','district','四川',0,0,2666),(2668,'延津','yanjin','Y','district','河南',0,0,2667),(2669,'盐津','yanjin','Y','district','云南',0,0,2668),(2670,'阎良','yanliang','Y','district','陕西',0,0,2669),(2671,'鄢陵','yanling','Y','district','河南',0,0,2670),(2672,'炎陵','yanling','Y','district','湖南',0,0,2671),(2673,'延平','yanping','Y','district','福建',0,0,2672),(2674,'焉耆','yanqi','Y','district','新疆',0,0,2673),(2675,'延庆','yanqing','Y','district','北京',0,0,2674),(2676,'盐山','yanshan','Y','district','河北',0,0,2675),(2677,'铅山','yanshan','Y','district','江西',0,0,2676),(2678,'雁山','yanshan','Y','district','广西',0,0,2677),(2679,'砚山','yanshan','Y','district','云南',0,0,2678),(2680,'偃师','yanshi','Y','district','河南',0,0,2679),(2681,'延寿','yanshou','Y','district','黑龙江',0,0,2680),(2682,'雁塔','yanta','Y','district','陕西',0,0,2681),(2683,'烟台','yantai','Y','city','山东',0,0,2682),(2684,'沿滩','yantan','Y','district','四川',0,0,2683),(2685,'盐田','yantian','Y','district','广东',0,0,2684),(2686,'盐亭','yanting','Y','district','四川',0,0,2685),(2687,'盐源','yanyuan','Y','district','四川',0,0,2686),(2688,'兖州','yanzhou','Y','district','山东',0,0,2687),(2689,'姚安','yaoan','Y','district','云南',0,0,2688),(2690,'尧都','yaodou','Y','district','山西',0,0,2689),(2691,'瑶海','yaohai','Y','district','安徽',0,0,2690),(2692,'耀州','yaozhou','Y','district','陕西',0,0,2691),(2693,'崖州','yazhou','Y','district','海南',0,0,2692),(2694,'叶城','yecheng','Y','district','新疆',0,0,2693),(2695,'叶集','yeji','Y','district','安徽',0,0,2694),(2696,'叶县','yexian','Y','district','河南',0,0,2695),(2697,'依安','yian','Y','district','黑龙江',0,0,2696),(2698,'义安','yian','Y','district','安徽',0,0,2697),(2699,'宜宾','yibin','Y','city','四川',0,0,2698),(2700,'宜昌','yichang','Y','city','湖北',0,0,2699),(2701,'翼城','yicheng','Y','district','山西',0,0,2700),(2702,'峄城','yicheng','Y','district','山东',0,0,2701),(2703,'驿城','yicheng','Y','district','河南',0,0,2702),(2704,'宜城','yicheng','Y','district','湖北',0,0,2703),(2705,'伊川','yichuan','Y','district','河南',0,0,2704),(2706,'宜川','yichuan','Y','district','陕西',0,0,2705),(2707,'伊春','yichun','Y','city','黑龙江',0,0,2706),(2708,'宜春','yichun','Y','city','江西',0,0,2707),(2709,'宜都','yidou','Y','district','湖北',0,0,2708),(2710,'宜丰','yifeng','Y','district','江西',0,0,2709),(2711,'宜黄','yihuang','Y','district','江西',0,0,2710),(2712,'弋江','yijiang','Y','district','安徽',0,0,2711),(2713,'伊金霍洛旗','yijinhuoluoqi','Y','district','内蒙古',0,0,2712),(2714,'宜君','yijun','Y','district','陕西',0,0,2713),(2715,'依兰','yilan','Y','district','黑龙江',0,0,2714),(2716,'伊犁','yili','Y','city','新疆',0,0,2715),(2717,'宜良','yiliang','Y','district','云南',0,0,2716),(2718,'彝良','yiliang','Y','district','云南',0,0,2717),(2719,'夷陵','yiling','Y','district','湖北',0,0,2718),(2720,'仪陇','yilong','Y','district','四川',0,0,2719),(2721,'义马','yima','Y','district','河南',0,0,2720),(2722,'伊美','yimei','Y','district','黑龙江',0,0,2721),(2723,'易门','yimen','Y','district','云南',0,0,2722),(2724,'沂南','yinan','Y','district','山东',0,0,2723),(2725,'银川','yinchuan','Y','city','宁夏',0,0,2724),(2726,'殷都','yindou','Y','district','河南',0,0,2725),(2727,'应城','yingcheng','Y','district','湖北',0,0,2726),(2728,'英德','yingde','Y','district','广东',0,0,2727),(2729,'颍东','yingdong','Y','district','安徽',0,0,2728),(2730,'迎江','yingjiang','Y','district','安徽',0,0,2729),(2731,'盈江','yingjiang','Y','district','云南',0,0,2730),(2732,'英吉沙','yingjisha','Y','district','新疆',0,0,2731),(2733,'营口','yingkou','Y','city','辽宁',0,0,2732),(2734,'颍泉','yingquan','Y','district','安徽',0,0,2733),(2735,'英山','yingshan','Y','district','湖北',0,0,2734),(2736,'营山','yingshan','Y','district','四川',0,0,2735),(2737,'颍上','yingshang','Y','district','安徽',0,0,2736),(2738,'鹰潭','yingtan','Y','city','江西',0,0,2737),(2739,'应县','yingxian','Y','district','山西',0,0,2738),(2740,'迎泽','yingze','Y','district','山西',0,0,2739),(2741,'颍州','yingzhou','Y','district','安徽',0,0,2740),(2742,'银海','yinhai','Y','district','广西',0,0,2741),(2743,'伊宁','yining','Y','district','新疆',0,0,2742),(2744,'印江','yinjiang','Y','district','贵州',0,0,2743),(2745,'印台','yintai','Y','district','陕西',0,0,2744),(2746,'银州','yinzhou','Y','district','辽宁',0,0,2745),(2747,'鄞州','yinzhou','Y','district','浙江',0,0,2746),(2748,'沂水','yishui','Y','district','山东',0,0,2747),(2749,'伊通','yitong','Y','district','吉林',0,0,2748),(2750,'义乌','yiwu','Y','district','浙江',0,0,2749),(2751,'伊吾','yiwu','Y','district','新疆',0,0,2750),(2752,'易县','yixian','Y','district','河北',0,0,2751),(2753,'义县','yixian','Y','district','辽宁',0,0,2752),(2754,'黟县','yixian','Y','district','安徽',0,0,2753),(2755,'宜兴','yixing','Y','district','江苏',0,0,2754),(2756,'宜秀','yixiu','Y','district','安徽',0,0,2755),(2757,'弋阳','yiyang','Y','district','江西',0,0,2756),(2758,'宜阳','yiyang','Y','district','河南',0,0,2757),(2759,'益阳','yiyang','Y','city','湖南',0,0,2758),(2760,'沂源','yiyuan','Y','district','山东',0,0,2759),(2761,'宜章','yizhang','Y','district','湖南',0,0,2760),(2762,'仪征','yizheng','Y','district','江苏',0,0,2761),(2763,'宜州','yizhou','Y','district','广西',0,0,2762),(2764,'伊州','yizhou','Y','district','新疆',0,0,2763),(2765,'永安','yongan','Y','district','福建',0,0,2764),(2766,'永昌','yongchang','Y','district','甘肃',0,0,2765),(2767,'永城','yongcheng','Y','district','河南',0,0,2766),(2768,'永川','yongchuan','Y','district','重庆',0,0,2767),(2769,'永春','yongchun','Y','district','福建',0,0,2768),(2770,'永德','yongde','Y','district','云南',0,0,2769),(2771,'永登','yongdeng','Y','district','甘肃',0,0,2770),(2772,'永定','yongding','Y','district','福建',0,0,2771),(2773,'永丰','yongfeng','Y','district','江西',0,0,2772),(2774,'永福','yongfu','Y','district','广西',0,0,2773),(2775,'永和','yonghe','Y','district','山西',0,0,2774),(2776,'永济','yongji','Y','district','山西',0,0,2775),(2777,'永吉','yongji','Y','district','吉林',0,0,2776),(2778,'永嘉','yongjia','Y','district','浙江',0,0,2777),(2779,'永靖','yongjing','Y','district','甘肃',0,0,2778),(2780,'永康','yongkang','Y','district','浙江',0,0,2779),(2781,'永年','yongnian','Y','district','河北',0,0,2780),(2782,'邕宁','yongning','Y','district','广西',0,0,2781),(2783,'永宁','yongning','Y','district','宁夏',0,0,2782),(2784,'永平','yongping','Y','district','云南',0,0,2783),(2785,'埇桥','yongqiao','Y','district','安徽',0,0,2784),(2786,'永清','yongqing','Y','district','河北',0,0,2785),(2787,'永仁','yongren','Y','district','云南',0,0,2786),(2788,'永善','yongshan','Y','district','云南',0,0,2787),(2789,'永胜','yongsheng','Y','district','云南',0,0,2788),(2790,'永寿','yongshou','Y','district','陕西',0,0,2789),(2791,'永顺','yongshun','Y','district','湖南',0,0,2790),(2792,'永泰','yongtai','Y','district','福建',0,0,2791),(2793,'永新','yongxin','Y','district','江西',0,0,2792),(2794,'永兴','yongxing','Y','district','湖南',0,0,2793),(2795,'永修','yongxiu','Y','district','江西',0,0,2794),(2796,'永州','yongzhou','Y','city','湖南',0,0,2795),(2797,'友好','youhao','Y','district','黑龙江',0,0,2796),(2798,'右江','youjiang','Y','district','广西',0,0,2797),(2799,'尤溪','youxi','Y','district','福建',0,0,2798),(2800,'攸县','youxian','Y','district','湖南',0,0,2799),(2801,'游仙','youxian','Y','district','四川',0,0,2800),(2802,'酉阳','youyang','Y','district','重庆',0,0,2801),(2803,'友谊','youyi','Y','district','黑龙江',0,0,2802),(2804,'右玉','youyu','Y','district','山西',0,0,2803),(2805,'裕安','yuan','Y','district','安徽',0,0,2804),(2806,'远安','yuanan','Y','district','湖北',0,0,2805),(2807,'元宝','yuanbao','Y','district','辽宁',0,0,2806),(2808,'元宝山','yuanbaoshan','Y','district','内蒙古',0,0,2807),(2809,'源城','yuancheng','Y','district','广东',0,0,2808),(2810,'源汇','yuanhui','Y','district','河南',0,0,2809),(2811,'沅江','yuanjiang','Y','district','湖南',0,0,2810),(2812,'元江','yuanjiang','Y','district','云南',0,0,2811),(2813,'沅陵','yuanling','Y','district','湖南',0,0,2812),(2814,'元谋','yuanmou','Y','district','云南',0,0,2813),(2815,'原平','yuanping','Y','district','山西',0,0,2814),(2816,'垣曲','yuanqu','Y','district','山西',0,0,2815),(2817,'元氏','yuanshi','Y','district','河北',0,0,2816),(2818,'原阳','yuanyang','Y','district','河南',0,0,2817),(2819,'元阳','yuanyang','Y','district','云南',0,0,2818),(2820,'袁州','yuanzhou','Y','district','江西',0,0,2819),(2821,'原州','yuanzhou','Y','district','宁夏',0,0,2820),(2822,'渝北','yubei','Y','district','重庆',0,0,2821),(2823,'禹城','yucheng','Y','district','山东',0,0,2822),(2824,'虞城','yucheng','Y','district','河南',0,0,2823),(2825,'雨城','yucheng','Y','district','四川',0,0,2824),(2826,'榆次','yuci','Y','district','山西',0,0,2825),(2827,'于都','yudou','Y','district','江西',0,0,2826),(2828,'越城','yuecheng','Y','district','浙江',0,0,2827),(2829,'岳池','yuechi','Y','district','四川',0,0,2828),(2830,'月湖','yuehu','Y','district','江西',0,0,2829),(2831,'岳麓','yuelu','Y','district','湖南',0,0,2830),(2832,'岳普湖','yuepuhu','Y','district','新疆',0,0,2831),(2833,'乐清','yueqing','Y','district','浙江',0,0,2832),(2834,'岳塘','yuetang','Y','district','湖南',0,0,2833),(2835,'岳西','yuexi','Y','district','安徽',0,0,2834),(2836,'越西','yuexi','Y','district','四川',0,0,2835),(2837,'越秀','yuexiu','Y','district','广东',0,0,2836),(2838,'岳阳','yueyang','Y','city','湖南',0,0,2837),(2839,'岳阳楼','yueyanglou','Y','district','湖南',0,0,2838),(2840,'鱼峰','yufeng','Y','district','广西',0,0,2839),(2841,'余干','yugan','Y','district','江西',0,0,2840),(2842,'余杭','yuhang','Y','district','浙江',0,0,2841),(2843,'于洪','yuhong','Y','district','辽宁',0,0,2842),(2844,'雨湖','yuhu','Y','district','湖南',0,0,2843),(2845,'裕华','yuhua','Y','district','河北',0,0,2844),(2846,'雨花','yuhua','Y','district','湖南',0,0,2845),(2847,'玉环','yuhuan','Y','district','浙江',0,0,2846),(2848,'雨花台','yuhuatai','Y','district','江苏',0,0,2847),(2849,'禹会','yuhui','Y','district','安徽',0,0,2848),(2850,'余江','yujiang','Y','district','江西',0,0,2849),(2851,'尉犁','yuli','Y','district','新疆',0,0,2850),(2852,'玉林','yulin','Y','city','广西',0,0,2851),(2853,'榆林','yulin','Y','city','陕西',0,0,2852),(2854,'玉龙','yulong','Y','district','云南',0,0,2853),(2855,'玉门','yumen','Y','district','甘肃',0,0,2854),(2856,'裕民','yumin','Y','district','新疆',0,0,2855),(2857,'云安','yunan','Y','district','广东',0,0,2856),(2858,'郁南','yunan','Y','district','广东',0,0,2857),(2859,'运城','yuncheng','Y','city','山西',0,0,2858),(2860,'郓城','yuncheng','Y','district','山东',0,0,2859),(2861,'云城','yuncheng','Y','district','广东',0,0,2860),(2862,'云浮','yunfu','Y','city','广东',0,0,2861),(2863,'云冈','yungang','Y','district','山西',0,0,2862),(2864,'运河','yunhe','Y','district','河北',0,0,2863),(2865,'云和','yunhe','Y','district','浙江',0,0,2864),(2866,'云龙','yunlong','Y','district','江苏',0,0,2865),(2867,'云梦','yunmeng','Y','district','湖北',0,0,2866),(2868,'郧西','yunxi','Y','district','湖北',0,0,2867),(2869,'云溪','yunxi','Y','district','湖南',0,0,2868),(2870,'云县','yunxian','Y','district','云南',0,0,2869),(2871,'云霄','yunxiao','Y','district','福建',0,0,2870),(2872,'云岩','yunyan','Y','district','贵州',0,0,2871),(2873,'郧阳','yunyang','Y','district','湖北',0,0,2872),(2874,'云阳','yunyang','Y','district','重庆',0,0,2873),(2875,'云州','yunzhou','Y','district','山西',0,0,2874),(2876,'玉屏','yuping','Y','district','贵州',0,0,2875),(2877,'余庆','yuqing','Y','district','贵州',0,0,2876),(2878,'玉泉','yuquan','Y','district','内蒙古',0,0,2877),(2879,'雨山','yushan','Y','district','安徽',0,0,2878),(2880,'玉山','yushan','Y','district','江西',0,0,2879),(2881,'榆社','yushe','Y','district','山西',0,0,2880),(2882,'榆树','yushu','Y','district','吉林',0,0,2881),(2883,'玉树','yushu','Y','city','青海',0,0,2882),(2884,'渝水','yushui','Y','district','江西',0,0,2883),(2885,'鱼台','yutai','Y','district','山东',0,0,2884),(2886,'玉田','yutian','Y','district','河北',0,0,2885),(2887,'于田','yutian','Y','district','新疆',0,0,2886),(2888,'禹王台','yuwangtai','Y','district','河南',0,0,2887),(2889,'玉溪','yuxi','Y','city','云南',0,0,2888),(2890,'蔚县','yuxian','Y','district','河北',0,0,2889),(2891,'盂县','yuxian','Y','district','山西',0,0,2890),(2892,'榆阳','yuyang','Y','district','陕西',0,0,2891),(2893,'余姚','yuyao','Y','district','浙江',0,0,2892),(2894,'渝中','yuzhong','Y','district','重庆',0,0,2893),(2895,'榆中','yuzhong','Y','district','甘肃',0,0,2894),(2896,'禹州','yuzhou','Y','district','河南',0,0,2895),(2897,'玉州','yuzhou','Y','district','广西',0,0,2896),(2898,'杂多','zaduo','Z','district','青海',0,0,2897),(2899,'赞皇','zanhuang','Z','district','河北',0,0,2898),(2900,'枣强','zaoqiang','Z','district','河北',0,0,2899),(2901,'枣阳','zaoyang','Z','district','湖北',0,0,2900),(2902,'枣庄','zaozhuang','Z','city','山东',0,0,2901),(2903,'泽库','zeku','Z','district','青海',0,0,2902),(2904,'增城','zengcheng','Z','district','广东',0,0,2903),(2905,'泽普','zepu','Z','district','新疆',0,0,2904),(2906,'泽州','zezhou','Z','district','山西',0,0,2905),(2907,'札达','zhada','Z','district','西藏',0,0,2906),(2908,'扎赉诺尔','zhalainuoer','Z','district','内蒙古',0,0,2907),(2909,'扎赉特旗','zhalaiteqi','Z','district','内蒙古',0,0,2908),(2910,'扎兰屯','zhalantun','Z','district','内蒙古',0,0,2909),(2911,'扎鲁特旗','zhaluteqi','Z','district','内蒙古',0,0,2910),(2912,'扎囊','zhanang','Z','district','西藏',0,0,2911),(2913,'长白','zhangbai','Z','district','吉林',0,0,2912),(2914,'张北','zhangbei','Z','district','河北',0,0,2913),(2915,'张店','zhangdian','Z','district','山东',0,0,2914),(2916,'长丰','zhangfeng','Z','district','安徽',0,0,2915),(2917,'长葛','zhangge','Z','district','河南',0,0,2916),(2918,'章贡','zhanggong','Z','district','江西',0,0,2917),(2919,'张家川','zhangjiachuan','Z','district','甘肃',0,0,2918),(2920,'张家港','zhangjiagang','Z','district','江苏',0,0,2919),(2921,'张家界','zhangjiajie','Z','city','湖南',0,0,2920),(2922,'张家口','zhangjiakou','Z','city','河北',0,0,2921),(2923,'长岭','zhangling','Z','district','吉林',0,0,2922),(2924,'长宁','zhangning','Z','district','上海',0,0,2923),(2925,'漳平','zhangping','Z','district','福建',0,0,2924),(2926,'漳浦','zhangpu','Z','district','福建',0,0,2925),(2927,'长清','zhangqing','Z','district','山东',0,0,2926),(2928,'章丘','zhangqiu','Z','district','山东',0,0,2927),(2929,'樟树','zhangshu','Z','district','江西',0,0,2928),(2930,'长顺','zhangshun','Z','district','贵州',0,0,2929),(2931,'长泰','zhangtai','Z','district','福建',0,0,2930),(2932,'张湾','zhangwan','Z','district','湖北',0,0,2931),(2933,'彰武','zhangwu','Z','district','辽宁',0,0,2932),(2934,'长武','zhangwu','Z','district','陕西',0,0,2933),(2935,'漳县','zhangxian','Z','district','甘肃',0,0,2934),(2936,'长阳','zhangyang','Z','district','湖北',0,0,2935),(2937,'张掖','zhangye','Z','city','甘肃',0,0,2936),(2938,'长垣','zhangyuan','Z','district','河南',0,0,2937),(2939,'漳州','zhangzhou','Z','city','福建',0,0,2938),(2940,'长洲','zhangzhou','Z','district','广西',0,0,2939),(2941,'长子','zhangzi','Z','district','山西',0,0,2940),(2942,'湛河','zhanhe','Z','district','河南',0,0,2941),(2943,'沾化','zhanhua','Z','district','山东',0,0,2942),(2944,'湛江','zhanjiang','Z','city','广东',0,0,2943),(2945,'站前','zhanqian','Z','district','辽宁',0,0,2944),(2946,'沾益','zhanyi','Z','district','云南',0,0,2945),(2947,'诏安','zhaoan','Z','district','福建',0,0,2946),(2948,'肇东','zhaodong','Z','district','黑龙江',0,0,2947),(2949,'昭化','zhaohua','Z','district','四川',0,0,2948),(2950,'昭觉','zhaojue','Z','district','四川',0,0,2949),(2951,'召陵','zhaoling','Z','district','河南',0,0,2950),(2952,'昭平','zhaoping','Z','district','广西',0,0,2951),(2953,'肇庆','zhaoqing','Z','city','广东',0,0,2952),(2954,'昭苏','zhaosu','Z','district','新疆',0,0,2953),(2955,'昭通','zhaotong','Z','city','云南',0,0,2954),(2956,'赵县','zhaoxian','Z','district','河北',0,0,2955),(2957,'朝阳','zhaoyang','Z','district','北京',0,0,2956),(2958,'昭阳','zhaoyang','Z','district','云南',0,0,2957),(2959,'肇源','zhaoyuan','Z','district','黑龙江',0,0,2958),(2960,'招远','zhaoyuan','Z','district','山东',0,0,2959),(2961,'肇州','zhaozhou','Z','district','黑龙江',0,0,2960),(2962,'柞水','zhashui','Z','district','陕西',0,0,2961),(2963,'柘城','zhecheng','Z','district','河南',0,0,2962),(2964,'振安','zhenan','Z','district','辽宁',0,0,2963),(2965,'镇安','zhenan','Z','district','陕西',0,0,2964),(2966,'镇巴','zhenba','Z','district','陕西',0,0,2965),(2967,'贞丰','zhenfeng','Z','district','贵州',0,0,2966),(2968,'正安','zhengan','Z','district','贵州',0,0,2967),(2969,'正定','zhengding','Z','district','河北',0,0,2968),(2970,'政和','zhenghe','Z','district','福建',0,0,2969),(2971,'正蓝旗','zhenglanqi','Z','district','内蒙古',0,0,2970),(2972,'正宁','zhengning','Z','district','甘肃',0,0,2971),(2973,'蒸湘','zhengxiang','Z','district','湖南',0,0,2972),(2974,'正镶白旗','zhengxiangbaiqi','Z','district','内蒙古',0,0,2973),(2975,'正阳','zhengyang','Z','district','河南',0,0,2974),(2976,'郑州','zhengzhou','Z','city','河南',1,0,2975),(2977,'镇海','zhenhai','Z','district','浙江',0,0,2976),(2978,'镇江','zhenjiang','Z','city','江苏',0,0,2977),(2979,'浈江','zhenjiang','Z','district','广东',0,0,2978),(2980,'镇康','zhenkang','Z','district','云南',0,0,2979),(2981,'镇赉','zhenlai','Z','district','吉林',0,0,2980),(2982,'镇宁','zhenning','Z','district','贵州',0,0,2981),(2983,'镇平','zhenping','Z','district','河南',0,0,2982),(2984,'镇坪','zhenping','Z','district','陕西',0,0,2983),(2985,'振兴','zhenxing','Z','district','辽宁',0,0,2984),(2986,'镇雄','zhenxiong','Z','district','云南',0,0,2985),(2987,'镇远','zhenyuan','Z','district','贵州',0,0,2986),(2988,'镇沅','zhenyuan','Z','district','云南',0,0,2987),(2989,'镇原','zhenyuan','Z','district','甘肃',0,0,2988),(2990,'柘荣','zherong','Z','district','福建',0,0,2989),(2991,'志丹','zhidan','Z','district','陕西',0,0,2990),(2992,'治多','zhiduo','Z','district','青海',0,0,2991),(2993,'芝罘','zhifu','Z','district','山东',0,0,2992),(2994,'枝江','zhijiang','Z','district','湖北',0,0,2993),(2995,'芷江','zhijiang','Z','district','湖南',0,0,2994),(2996,'织金','zhijin','Z','district','贵州',0,0,2995),(2997,'仲巴','zhongba','Z','district','西藏',0,0,2996),(2998,'中方','zhongfang','Z','district','湖南',0,0,2997),(2999,'中江','zhongjiang','Z','district','四川',0,0,2998),(3000,'钟楼','zhonglou','Z','district','江苏',0,0,2999),(3001,'中牟','zhongmu','Z','district','河南',0,0,3000),(3002,'中宁','zhongning','Z','district','宁夏',0,0,3001),(3003,'中山','zhongshan','Z','district','辽宁',0,0,3002),(3004,'钟山','zhongshan','Z','district','广西',0,0,3003),(3005,'中卫','zhongwei','Z','city','宁夏',0,0,3004),(3006,'忠县','zhongxian','Z','district','重庆',0,0,3005),(3007,'钟祥','zhongxiang','Z','district','湖北',0,0,3006),(3008,'中阳','zhongyang','Z','district','山西',0,0,3007),(3009,'中原','zhongyuan','Z','district','河南',0,0,3008),(3010,'中站','zhongzhan','Z','district','河南',0,0,3009),(3011,'周村','zhoucun','Z','district','山东',0,0,3010),(3012,'周口','zhoukou','Z','city','河南',0,0,3011),(3013,'周宁','zhouning','Z','district','福建',0,0,3012),(3014,'舟曲','zhouqu','Z','district','甘肃',0,0,3013),(3015,'舟山','zhoushan','Z','city','浙江',0,0,3014),(3016,'周至','zhouzhi','Z','district','陕西',0,0,3015),(3017,'庄河','zhuanghe','Z','district','辽宁',0,0,3016),(3018,'庄浪','zhuanglang','Z','district','甘肃',0,0,3017),(3019,'诸城','zhucheng','Z','district','山东',0,0,3018),(3020,'珠海','zhuhai','Z','city','广东',0,0,3019),(3021,'珠晖','zhuhui','Z','district','湖南',0,0,3020),(3022,'诸暨','zhuji','Z','district','浙江',0,0,3021),(3023,'驻马店','zhumadian','Z','city','河南',0,0,3022),(3024,'准格尔旗','zhungeerqi','Z','district','内蒙古',0,0,3023),(3025,'涿鹿','zhuolu','Z','district','河北',0,0,3024),(3026,'卓尼','zhuoni','Z','district','甘肃',0,0,3025),(3027,'涿州','zhuozhou','Z','district','河北',0,0,3026),(3028,'卓资','zhuozi','Z','district','内蒙古',0,0,3027),(3029,'珠山','zhushan','Z','district','江西',0,0,3028),(3030,'竹山','zhushan','Z','district','湖北',0,0,3029),(3031,'竹溪','zhuxi','Z','district','湖北',0,0,3030),(3032,'株洲','zhuzhou','Z','city','湖南',0,0,3031),(3033,'淄博','zibo','Z','city','山东',0,0,3032),(3034,'淄川','zichuan','Z','district','山东',0,0,3033),(3035,'自贡','zigong','Z','city','四川',0,0,3034),(3036,'秭归','zigui','Z','district','湖北',0,0,3035),(3037,'紫金','zijin','Z','district','广东',0,0,3036),(3038,'自流井','ziliujing','Z','district','四川',0,0,3037),(3039,'梓潼','zitong','Z','district','四川',0,0,3038),(3040,'资溪','zixi','Z','district','江西',0,0,3039),(3041,'资兴','zixing','Z','district','湖南',0,0,3040),(3042,'资阳','ziyang','Z','district','湖南',0,0,3041),(3043,'紫阳','ziyang','Z','district','陕西',0,0,3042),(3044,'资源','ziyuan','Z','district','广西',0,0,3043),(3045,'紫云','ziyun','Z','district','贵州',0,0,3044),(3046,'子长','zizhang','Z','district','陕西',0,0,3045),(3047,'资中','zizhong','Z','district','四川',0,0,3046),(3048,'子洲','zizhou','Z','district','陕西',0,0,3047),(3049,'枞阳','zongyang','Z','district','安徽',0,0,3048),(3050,'邹城','zoucheng','Z','district','山东',0,0,3049),(3051,'邹平','zouping','Z','district','山东',0,0,3050),(3052,'遵化','zunhua','Z','district','河北',0,0,3051),(3053,'遵义','zunyi','Z','city','贵州',0,0,3052),(3054,'左贡','zuogong','Z','district','西藏',0,0,3053),(3055,'左权','zuoquan','Z','district','山西',0,0,3054),(3056,'左云','zuoyun','Z','district','山西',0,0,3055);
/*!40000 ALTER TABLE `sjs_cities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_home_book`
--

DROP TABLE IF EXISTS `sjs_home_book`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_home_book` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(32) NOT NULL,
  `head` varchar(64) NOT NULL,
  `description` varchar(128) NOT NULL,
  `action_text` varchar(16) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='预约购票专区';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_home_book`
--

LOCK TABLES `sjs_home_book` WRITE;
/*!40000 ALTER TABLE `sjs_home_book` DISABLE KEYS */;
INSERT INTO `sjs_home_book` VALUES (1,'预约购票试点专区','提前预约，出行无忧','京沪高铁、京沪铁路沿线19个城市间始发终到的旅客列车','预约');
/*!40000 ALTER TABLE `sjs_home_book` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_home_query`
--

DROP TABLE IF EXISTS `sjs_home_query`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_home_query` (
  `id` int NOT NULL AUTO_INCREMENT,
  `default_from` varchar(32) NOT NULL,
  `default_to` varchar(32) NOT NULL,
  `default_date` date NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页默认查询条件';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_home_query`
--

LOCK TABLES `sjs_home_query` WRITE;
/*!40000 ALTER TABLE `sjs_home_query` DISABLE KEYS */;
INSERT INTO `sjs_home_query` VALUES (1,'郑州东','上海','2026-10-12');
/*!40000 ALTER TABLE `sjs_home_query` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_home_services`
--

DROP TABLE IF EXISTS `sjs_home_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_home_services` (
  `id` varchar(32) NOT NULL COMMENT '业务标识',
  `name` varchar(32) NOT NULL COMMENT '名称',
  `icon` varchar(32) NOT NULL COMMENT '图标名',
  `tag` varchar(16) DEFAULT NULL COMMENT '角标，如 优惠/直降',
  `link` varchar(64) DEFAULT NULL COMMENT '点击跳转地址，为空表示演示占位',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页功能宫格';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_home_services`
--

LOCK TABLES `sjs_home_services` WRITE;
/*!40000 ALTER TABLE `sjs_home_services` DISABLE KEYS */;
INSERT INTO `sjs_home_services` VALUES ('assistant','AI 行程助手','chat','AI','./assistant.html',15),('busboat','汽车·船票','busboat',NULL,'./flight.html',11),('dining','餐饮·特产','dining',NULL,'./service.html',10),('ecard','铁路e卡通','ecard',NULL,'./mine.html',2),('elder','敬老版','heart',NULL,'./service.html',6),('hotel','酒店住宿','hotel','直降','./service.html',7),('insurance','出行保险','insurance',NULL,'./service.html',14),('invoice','电子发票','invoice','上新','./orders.html',13),('periodic','计次·定期票','periodic',NULL,'./tickets.html',1),('rentcar','租车','car','优惠','./service.html',5),('shop','铁路商城','shop',NULL,'./service.html',12),('station','车站大屏','station',NULL,'./tickets.html',0),('taxi','约车','taxi',NULL,'./service.html',8),('timetable','时刻表','timetable',NULL,'./tickets.html',3),('travel','铁路旅游','travel','专列','./service.html',9),('warm','温馨服务','warm',NULL,'./service.html',4);
/*!40000 ALTER TABLE `sjs_home_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_member_activity`
--

DROP TABLE IF EXISTS `sjs_member_activity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_member_activity` (
  `id` int NOT NULL AUTO_INCREMENT,
  `section_title` varchar(32) NOT NULL,
  `title` varchar(64) NOT NULL,
  `description` varchar(128) NOT NULL,
  `dots` int NOT NULL DEFAULT '1' COMMENT '轮播指示点数量',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='精彩会员活动';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_member_activity`
--

LOCK TABLES `sjs_member_activity` WRITE;
/*!40000 ALTER TABLE `sjs_member_activity` DISABLE KEYS */;
INSERT INTO `sjs_member_activity` VALUES (1,'精彩会员活动','平安银行积分 兑换 12306订餐积分','订餐积分可用于铁路餐饮支付',2);
/*!40000 ALTER TABLE `sjs_member_activity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_member_points`
--

DROP TABLE IF EXISTS `sjs_member_points`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_member_points` (
  `id` varchar(16) NOT NULL,
  `value` varchar(16) NOT NULL,
  `label` varchar(16) NOT NULL,
  `action_text` varchar(16) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员积分';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_member_points`
--

LOCK TABLES `sjs_member_points` WRITE;
/*!40000 ALTER TABLE `sjs_member_points` DISABLE KEYS */;
INSERT INTO `sjs_member_points` VALUES ('meal','0','订餐积分','兑换餐饮',1),('ride','14421','乘车积分','',0);
/*!40000 ALTER TABLE `sjs_member_points` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_member_profile`
--

DROP TABLE IF EXISTS `sjs_member_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_member_profile` (
  `id` int NOT NULL AUTO_INCREMENT,
  `level_name` varchar(32) NOT NULL,
  `assignee_text` varchar(32) NOT NULL,
  `expire_text` varchar(64) NOT NULL,
  `progress` decimal(5,4) NOT NULL COMMENT '成长进度 0~1',
  `upgrade_text` varchar(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员资料';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_member_profile`
--

LOCK TABLES `sjs_member_profile` WRITE;
/*!40000 ALTER TABLE `sjs_member_profile` DISABLE KEYS */;
INSERT INTO `sjs_member_profile` VALUES (1,'二星会员','受让人','480乘车积分将于2027年1月10日到期',0.1600,'升级三星会员还需35579乘车积分');
/*!40000 ALTER TABLE `sjs_member_profile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_member_rights`
--

DROP TABLE IF EXISTS `sjs_member_rights`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_member_rights` (
  `id` varchar(16) NOT NULL,
  `title` varchar(32) NOT NULL,
  `description` varchar(64) NOT NULL,
  `action_text` varchar(16) NOT NULL,
  `theme` varchar(16) NOT NULL COMMENT 'blue/amber/coral',
  `tag` varchar(16) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会员权益';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_member_rights`
--

LOCK TABLES `sjs_member_rights` WRITE;
/*!40000 ALTER TABLE `sjs_member_rights` DISABLE KEYS */;
INSERT INTO `sjs_member_rights` VALUES ('r1','积分权益','购票畅享积分','去查看','blue',NULL,0),('r2','兑换车票','畅行积分兑换车票','去查看','amber',NULL,1),('r3','无票候补','候补车票免核验','去查看','coral',NULL,2),('r4','会员活动','不定期会员活动','去查看','blue','积分兑换',3);
/*!40000 ALTER TABLE `sjs_member_rights` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_news`
--

DROP TABLE IF EXISTS `sjs_news`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_news` (
  `id` varchar(16) NOT NULL,
  `title` varchar(128) NOT NULL,
  `summary` varchar(255) NOT NULL,
  `publish_date` date NOT NULL,
  `source` varchar(32) NOT NULL,
  `cover` varchar(128) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='资讯';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_news`
--

LOCK TABLES `sjs_news` WRITE;
/*!40000 ALTER TABLE `sjs_news` DISABLE KEYS */;
INSERT INTO `sjs_news` VALUES ('n1','铁路部门增开多趟旅客列车 保障出行需求','为满足旅客出行需求，铁路部门在客流高峰时段增开多趟列车。','2026-10-12','中国铁路','./images/news/news-01.svg',0),('n2','电子临时乘车身份证明办理指南','未携带身份证的旅客可在 App 内快速申请电子临时乘车身份证明。','2026-10-10','铁路12306','./images/news/news-02.svg',1),('n3','关于学生优惠资质在线核验的公告','学生旅客可通过 App 在线完成优惠资质核验，无需到车站窗口办理。','2026-10-08','铁路12306','./images/news/news-03.svg',2),('n4','高铁座位指示灯含义说明','红、黄、绿三色指示灯分别代表座位已售、预售、未售。','2026-10-05','中国铁路','./images/news/news-04.svg',3);
/*!40000 ALTER TABLE `sjs_news` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_news_paragraphs`
--

DROP TABLE IF EXISTS `sjs_news_paragraphs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_news_paragraphs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `news_id` varchar(16) NOT NULL,
  `para_no` int NOT NULL,
  `content` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_para_news` (`news_id`),
  CONSTRAINT `fk_para_news` FOREIGN KEY (`news_id`) REFERENCES `sjs_news` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='资讯正文段落';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_news_paragraphs`
--

LOCK TABLES `sjs_news_paragraphs` WRITE;
/*!40000 ALTER TABLE `sjs_news_paragraphs` DISABLE KEYS */;
INSERT INTO `sjs_news_paragraphs` VALUES (1,'n1',1,'为更好满足广大旅客出行需求，铁路部门根据客流变化情况，在客流高峰时段增开多趟旅客列车，进一步提升运输能力。'),(2,'n1',2,'旅客可通过铁路12306官方网站、手机客户端等渠道查询列车开行信息并购票。铁路部门提示，增开列车的车票预售期与既有列车保持一致。'),(3,'n1',3,'同时，铁路部门将持续优化车站服务，加强客流组织，为旅客营造安全、便捷、舒适的出行环境。'),(4,'n2',1,'旅客在乘车前发现未携带有效身份证件时，可通过铁路12306手机客户端申请电子临时乘车身份证明。'),(5,'n2',2,'申请成功后，旅客可在车站人工检票口通过扫码方式完成实名核验，无需再到车站公安制证窗口办理纸质证明。'),(6,'n2',3,'电子临时乘车身份证明有效期为 24 小时，一个月内每位旅客最多可申请 6 次。'),(7,'n3',1,'为进一步方便学生旅客购票出行，铁路部门已在铁路12306手机客户端开通学生优惠资质在线核验功能。'),(8,'n3',2,'学生旅客完成核验后，即可在每学年内享受家庭所在地至院校所在地之间四次单程学生优惠票。'),(9,'n3',3,'请学生旅客如实填写院校、学号等信息，核验结果以铁路部门审核为准。'),(10,'n4',1,'部分动车组列车在行李架下方设有座位指示灯，用于提示该座位当前的售票状态。'),(11,'n4',2,'红灯表示该座位已售出；黄灯表示该座位当前站无人，但下一站会有旅客上车；绿灯表示该座位当前站和下一站均未售出。'),(12,'n4',3,'旅客可根据指示灯颜色判断座位是否可以临时使用，到站前请及时让出座位。');
/*!40000 ALTER TABLE `sjs_news_paragraphs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_notices`
--

DROP TABLE IF EXISTS `sjs_notices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_notices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `prefix_text` varchar(64) NOT NULL COMMENT '高亮前的文字',
  `highlight` varchar(32) NOT NULL COMMENT '高亮文字',
  `suffix_text` varchar(128) NOT NULL COMMENT '高亮后的文字',
  `tag` varchar(16) NOT NULL COMMENT '右侧标签',
  `sub_text` varchar(255) NOT NULL COMMENT '副提示文案',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='首页公告';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_notices`
--

LOCK TABLES `sjs_notices` WRITE;
/*!40000 ALTER TABLE `sjs_notices` DISABLE KEYS */;
INSERT INTO `sjs_notices` VALUES (1,'请及时确认','12306','注册用户及乘车人手机号','铁路通知','预留真实有效联系方式，接收停运、席位调整等重要通知');
/*!40000 ALTER TABLE `sjs_notices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_order_businesses`
--

DROP TABLE IF EXISTS `sjs_order_businesses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_order_businesses` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `color` varchar(16) NOT NULL COMMENT '图标底色',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='业务订单入口';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_order_businesses`
--

LOCK TABLES `sjs_order_businesses` WRITE;
/*!40000 ALTER TABLE `sjs_order_businesses` DISABLE KEYS */;
INSERT INTO `sjs_order_businesses` VALUES ('airtrain','空铁联运订单','airtrain','#7db8f0',4),('busboat','汽车·船票订单','busboat','#5aa9f0',6),('catering','餐饮·特产订单','catering','#6dc97a',1),('custom','定制化需求订单','custom','#f7c948',0),('hotel','酒店订单','hotel','#a3d977',3),('insurance','保险订单','insurance','#f2765a',2),('period','计次·定期票订单','periodorder','#5aa9f0',5),('pickup','接送站订单','taxi','#7db8f0',7),('tour','旅游专列订单','travel','#a3d977',8);
/*!40000 ALTER TABLE `sjs_order_businesses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_order_passengers`
--

DROP TABLE IF EXISTS `sjs_order_passengers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_order_passengers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `id_type` varchar(32) NOT NULL COMMENT '证件类型',
  `id_no` varchar(32) NOT NULL COMMENT '脱敏证件号',
  `ticket_type` varchar(16) NOT NULL COMMENT '成人票/学生票',
  `seat_name` varchar(16) NOT NULL,
  `seat_no` varchar(16) NOT NULL,
  `price` decimal(8,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_passenger_order` (`order_id`),
  CONSTRAINT `fk_passenger_order` FOREIGN KEY (`order_id`) REFERENCES `sjs_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单乘客';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_order_passengers`
--

LOCK TABLES `sjs_order_passengers` WRITE;
/*!40000 ALTER TABLE `sjs_order_passengers` DISABLE KEYS */;
INSERT INTO `sjs_order_passengers` VALUES (1,'E20261008002','申家硕','中国居民身份证','2102**********0037','成人票','一等座','03车05A',705.50);
/*!40000 ALTER TABLE `sjs_order_passengers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_orders`
--

DROP TABLE IF EXISTS `sjs_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_orders` (
  `id` varchar(32) NOT NULL COMMENT '订单号',
  `status` varchar(16) NOT NULL COMMENT 'unpaid/paid/waitlist/booking/mine',
  `status_text` varchar(16) NOT NULL,
  `train_no` varchar(16) NOT NULL,
  `train_type` varchar(16) NOT NULL,
  `travel_date` date NOT NULL,
  `weekday` varchar(8) NOT NULL,
  `from_station` varchar(32) NOT NULL,
  `to_station` varchar(32) NOT NULL,
  `depart_time` time NOT NULL,
  `arrive_time` time NOT NULL,
  `duration` varchar(32) NOT NULL,
  `passenger` varchar(32) NOT NULL COMMENT '主乘客（列表展示用）',
  `seat_name` varchar(16) NOT NULL,
  `seat_no` varchar(16) NOT NULL,
  `amount` decimal(8,2) NOT NULL,
  `status_tip` varchar(255) DEFAULT NULL COMMENT '状态说明文案',
  `created_at` datetime NOT NULL,
  `pay_method` varchar(32) DEFAULT NULL,
  `pay_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_orders`
--

LOCK TABLES `sjs_orders` WRITE;
/*!40000 ALTER TABLE `sjs_orders` DISABLE KEYS */;
INSERT INTO `sjs_orders` VALUES ('E20260915004','mine','已出行','K55','普速','2026-09-15','周二','大连','北京','17:12:00','05:36:00','','申家硕','硬卧','07车下铺',236.50,NULL,'2026-10-08 14:22:31','微信支付','2026-10-08 14:23:02'),('E20260926003','mine','已出行','D7721','动车','2026-09-26','周六','大连','沈阳北','10:42:00','13:08:00','','申家硕','二等座','11车02C',152.50,NULL,'2026-10-08 14:22:31','微信支付','2026-10-08 14:23:02'),('E20261008001','paid','已支付','G701','高铁','2026-10-13','周二','大连北','北京朝阳','07:20:00','11:38:00','','申家硕','二等座','08车12F',428.50,NULL,'2026-10-08 14:22:31','微信支付','2026-10-08 14:23:02'),('E20261008002','paid','已支付','G705','高铁','2026-10-13','周二','大连北','北京朝阳','09:05:00','13:26:00','4小时21分','申家硕','一等座','03车05A',705.50,'请在开车前 30 分钟到达车站，凭身份证件检票乘车','2026-10-08 14:22:31','微信支付','2026-10-08 14:23:02');
/*!40000 ALTER TABLE `sjs_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_page_tabs`
--

DROP TABLE IF EXISTS `sjs_page_tabs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_page_tabs` (
  `id` varchar(32) NOT NULL,
  `scene` varchar(16) NOT NULL COMMENT 'home=首页查询卡，order=订单状态',
  `name` varchar(16) NOT NULL,
  `icon` varchar(32) DEFAULT NULL COMMENT '订单状态卡使用的线性图标',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_tab_scene` (`scene`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='页面选项卡';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_page_tabs`
--

LOCK TABLES `sjs_page_tabs` WRITE;
/*!40000 ALTER TABLE `sjs_page_tabs` DISABLE KEYS */;
INSERT INTO `sjs_page_tabs` VALUES ('booking','order','预约订单','t_booking',3),('home_0','home','火车票',NULL,0),('home_1','home','飞机票',NULL,1),('home_2','home','汽车票',NULL,2),('mine','order','本人车票','t_myticket',4),('paid','order','已支付','t_paid',1),('unpaid','order','待支付','t_pending',0),('waitlist','order','候补订单','t_waitlist',2);
/*!40000 ALTER TABLE `sjs_page_tabs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_query_history`
--

DROP TABLE IF EXISTS `sjs_query_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_query_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `route` varchar(64) NOT NULL COMMENT '线路，形如 普兰店--大连',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='查询历史';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_query_history`
--

LOCK TABLES `sjs_query_history` WRITE;
/*!40000 ALTER TABLE `sjs_query_history` DISABLE KEYS */;
INSERT INTO `sjs_query_history` VALUES (1,'普兰店--大连',0),(2,'大石桥--大连',1),(3,'盘锦--大连',2);
/*!40000 ALTER TABLE `sjs_query_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_service_entries`
--

DROP TABLE IF EXISTS `sjs_service_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_service_entries` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `tag` varchar(16) DEFAULT NULL,
  `link` varchar(64) NOT NULL DEFAULT '#',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行服务入口';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_service_entries`
--

LOCK TABLES `sjs_service_entries` WRITE;
/*!40000 ALTER TABLE `sjs_service_entries` DISABLE KEYS */;
INSERT INTO `sjs_service_entries` VALUES ('hotel','酒店住宿','hotelstay',NULL,'#',1),('mall','铁路商城','mall',NULL,'#',2),('rentcar','租车·约车','rentcar','限时优惠','#',0);
/*!40000 ALTER TABLE `sjs_service_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_service_featured`
--

DROP TABLE IF EXISTS `sjs_service_featured`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_service_featured` (
  `id` int NOT NULL AUTO_INCREMENT,
  `section_title` varchar(32) NOT NULL COMMENT '区块标题',
  `title` varchar(32) NOT NULL COMMENT '主推位标题',
  `tag` varchar(16) NOT NULL,
  `description` varchar(64) NOT NULL,
  `cover` varchar(128) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='精彩旅程主推位';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_service_featured`
--

LOCK TABLES `sjs_service_featured` WRITE;
/*!40000 ALTER TABLE `sjs_service_featured` DISABLE KEYS */;
INSERT INTO `sjs_service_featured` VALUES (1,'精彩旅程 尽在12306','旅游专列','旅游专列','跟随列车去看山河','./images/goods/travel.svg');
/*!40000 ALTER TABLE `sjs_service_featured` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_service_goods`
--

DROP TABLE IF EXISTS `sjs_service_goods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_service_goods` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `cover` varchar(128) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行服务商品';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_service_goods`
--

LOCK TABLES `sjs_service_goods` WRITE;
/*!40000 ALTER TABLE `sjs_service_goods` DISABLE KEYS */;
INSERT INTO `sjs_service_goods` VALUES ('p1','中秋专场','./images/goods/moon.svg',0),('p2','铁路文创专场','./images/goods/wenchuang.svg',1),('p3','砀山酥梨','./images/goods/pear.svg',2),('p4','蜜桔','./images/goods/orange.svg',3);
/*!40000 ALTER TABLE `sjs_service_goods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_service_trip`
--

DROP TABLE IF EXISTS `sjs_service_trip`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_service_trip` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(64) NOT NULL,
  `description` varchar(128) NOT NULL,
  `action_text` varchar(16) NOT NULL,
  `action_link` varchar(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行服务行程卡';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_service_trip`
--

LOCK TABLES `sjs_service_trip` WRITE;
/*!40000 ALTER TABLE `sjs_service_trip` DISABLE KEYS */;
INSERT INTO `sjs_service_trip` VALUES (1,'您还没有行程哦 ~','购票后将显示待出行的行程信息','去购票','./tickets.html');
/*!40000 ALTER TABLE `sjs_service_trip` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_tokens`
--

DROP TABLE IF EXISTS `sjs_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_tokens` (
  `token` varchar(128) NOT NULL COMMENT '登录令牌，token_hex(48) 长 96 字符',
  `account_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `expires_at` datetime NOT NULL,
  PRIMARY KEY (`token`),
  KEY `fk_token_account` (`account_id`),
  CONSTRAINT `fk_token_account` FOREIGN KEY (`account_id`) REFERENCES `sjs_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录令牌';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_tokens`
--

LOCK TABLES `sjs_tokens` WRITE;
/*!40000 ALTER TABLE `sjs_tokens` DISABLE KEYS */;
INSERT INTO `sjs_tokens` VALUES ('05d9e1e2b01591941e258554e14fe7198902b60e516043c023e4057ffd98c8ad1d9fd8108504a4f8c9286a36a2e080b5',1,'2026-12-03 19:39:37','2026-12-10 19:39:37'),('2298e09d17e3924a71b83a8a3778d25f1c32a2a82b9842f6b1ff450ce98ae765add5af9effb6c2e69e1018eabfa99369',1,'2026-12-03 19:40:22','2026-12-10 19:40:22'),('4407252168230ca7caf662a13e5b2cb05e79d1070db78be32cc9e909437c06fc57ce8ae674d4757493f8b80581898a23',1,'2026-12-07 13:52:28','2026-12-14 13:52:28'),('be5ca8e3e49772acdc17cff3087b7f0a74c1db4730175ebe847536b9862e2d56a705d5b255fe56211fec59155a10effe',1,'2026-12-03 19:39:13','2026-12-10 19:39:13');
/*!40000 ALTER TABLE `sjs_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_train_seats`
--

DROP TABLE IF EXISTS `sjs_train_seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_train_seats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `train_no` varchar(16) NOT NULL,
  `seat_code` varchar(16) NOT NULL COMMENT 'business/first/second/none',
  `seat_name` varchar(16) NOT NULL,
  `price` decimal(8,2) NOT NULL,
  `remain` int NOT NULL DEFAULT '0' COMMENT '余票数，0 表示无票',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_train_seat` (`train_no`,`seat_code`),
  CONSTRAINT `fk_seat_train` FOREIGN KEY (`train_no`) REFERENCES `sjs_trains` (`no`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='车次席别余票';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_train_seats`
--

LOCK TABLES `sjs_train_seats` WRITE;
/*!40000 ALTER TABLE `sjs_train_seats` DISABLE KEYS */;
INSERT INTO `sjs_train_seats` VALUES (1,'K558','hard','硬座',128.50,0,0),(2,'K558','hard_sleeper','硬卧',236.50,0,1),(3,'K558','soft_sleeper','软卧',368.50,0,2),(4,'K558','no_seat','无座',128.50,26,3),(5,'D128','second','二等',288.50,0,0),(6,'D128','second_sleeper','二等卧',428.50,0,1),(7,'D128','first_sleeper','一等卧',566.50,0,2),(8,'D128','no_seat','无座',288.50,0,3),(9,'Z378','hard','硬座',128.50,0,0),(10,'Z378','hard_sleeper','硬卧',236.50,0,1),(11,'Z378','soft_sleeper','软卧',368.50,0,2),(12,'Z378','no_seat','无座',128.50,12,3),(13,'Z166','hard','硬座',128.50,0,0),(14,'Z166','hard_sleeper','硬卧',236.50,0,1),(15,'Z166','soft_sleeper','软卧',368.50,0,2),(16,'Z166','no_seat','无座',128.50,8,3),(17,'K1102','hard','硬座',127.50,86,0),(18,'K1102','hard_sleeper','硬卧',234.50,14,1),(19,'K1102','soft_sleeper','软卧',365.50,3,2),(20,'K1102','no_seat','无座',127.50,120,3),(21,'G1972','second','二等座',447.50,32,0),(22,'G1972','first','一等座',736.50,9,1),(23,'G1972','business','商务座',1390.50,0,2),(24,'G1804','second','二等座',447.50,5,0),(25,'G1804','first','一等座',736.50,0,1),(26,'G1804','business','商务座',1390.50,0,2),(27,'D292','second','二等座',288.50,168,0),(28,'D292','first','一等座',462.50,24,1),(29,'D292','no_seat','无座',288.50,60,2);
/*!40000 ALTER TABLE `sjs_train_seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_train_stops`
--

DROP TABLE IF EXISTS `sjs_train_stops`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_train_stops` (
  `id` int NOT NULL AUTO_INCREMENT,
  `train_no` varchar(16) NOT NULL,
  `stop_order` int NOT NULL COMMENT '第几站',
  `station` varchar(32) NOT NULL,
  `arrive_text` varchar(16) NOT NULL COMMENT '到达时间或「始发」',
  `depart_text` varchar(16) NOT NULL COMMENT '发车时间或「终到」',
  `stay` varchar(16) NOT NULL COMMENT '停留时长',
  PRIMARY KEY (`id`),
  KEY `fk_stop_train` (`train_no`),
  CONSTRAINT `fk_stop_train` FOREIGN KEY (`train_no`) REFERENCES `sjs_trains` (`no`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='经停站';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_train_stops`
--

LOCK TABLES `sjs_train_stops` WRITE;
/*!40000 ALTER TABLE `sjs_train_stops` DISABLE KEYS */;
INSERT INTO `sjs_train_stops` VALUES (1,'K558',1,'郑州','—','00:18','始发'),(2,'K558',2,'商丘','02:30','02:40','10分'),(3,'K558',3,'徐州','04:30','04:40','10分'),(4,'K558',4,'蚌埠','06:40','06:50','10分'),(5,'K558',5,'南京','09:20','09:32','12分'),(6,'K558',6,'常州','11:20','11:26','6分'),(7,'K558',7,'无锡','11:56','12:02','6分'),(8,'K558',8,'苏州','12:36','12:42','6分'),(9,'K558',9,'上海','14:12','—','终到');
/*!40000 ALTER TABLE `sjs_train_stops` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_trains`
--

DROP TABLE IF EXISTS `sjs_trains`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_trains` (
  `no` varchar(16) NOT NULL COMMENT '车次号',
  `type` varchar(16) NOT NULL COMMENT '高铁/动车/普速',
  `from_station` varchar(32) NOT NULL,
  `to_station` varchar(32) NOT NULL,
  `depart_time` time NOT NULL,
  `arrive_time` time NOT NULL,
  `duration` varchar(32) NOT NULL COMMENT '历时文案',
  `duration_min` int NOT NULL DEFAULT '0' COMMENT '历时分钟数，便于排序与推荐计算',
  `mileage` int NOT NULL DEFAULT '0' COMMENT '全程公里数',
  `travel_date` date NOT NULL COMMENT '演示用的开行日期',
  `badge` varchar(16) DEFAULT NULL COMMENT '车次标签，如「复兴号」',
  `from_tag` varchar(8) DEFAULT NULL COMMENT '出发站标记：始/过',
  `to_tag` varchar(8) DEFAULT NULL COMMENT '到达站标记：终/过',
  PRIMARY KEY (`no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='车次';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_trains`
--

LOCK TABLES `sjs_trains` WRITE;
/*!40000 ALTER TABLE `sjs_trains` DISABLE KEYS */;
INSERT INTO `sjs_trains` VALUES ('D128','动车','郑州','上海松江','01:29:00','10:22:00','8小时53分',533,0,'2026-10-13','复兴号','过','终'),('D292','动车','郑州东','上海虹桥','08:20:00','16:30:00','8小时10分',490,0,'2026-10-13',NULL,'过','终'),('G1804','高铁','郑州东','上海虹桥','07:05:00','11:42:00','4小时37分',277,0,'2026-10-13','复兴号','始','终'),('G1972','高铁','郑州东','上海虹桥','06:12:00','10:38:00','4小时26分',266,0,'2026-10-13','复兴号','始','终'),('K1102','普速','郑州','上海','03:40:00','19:52:00','16小时12分',972,0,'2026-10-13',NULL,'始','过'),('K558','普速','郑州','上海','00:18:00','14:12:00','13小时54分',834,998,'2026-10-13',NULL,'始','终'),('Z166','普速','郑州','上海','02:58:00','12:03:00','9小时5分',545,0,'2026-10-13',NULL,'过','终'),('Z378','普速','郑州','上海','02:52:00','13:29:00','10小时37分',637,0,'2026-10-13',NULL,'始','终');
/*!40000 ALTER TABLE `sjs_trains` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_user_badges`
--

DROP TABLE IF EXISTS `sjs_user_badges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_user_badges` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `text` varchar(32) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_badge_user` (`user_id`),
  CONSTRAINT `fk_badge_user` FOREIGN KEY (`user_id`) REFERENCES `sjs_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户核验徽章';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_user_badges`
--

LOCK TABLES `sjs_user_badges` WRITE;
/*!40000 ALTER TABLE `sjs_user_badges` DISABLE KEYS */;
INSERT INTO `sjs_user_badges` VALUES (1,1,'手机核验成功',0),(2,1,'已实名认证',1);
/*!40000 ALTER TABLE `sjs_user_badges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_user_banner`
--

DROP TABLE IF EXISTS `sjs_user_banner`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_user_banner` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(32) NOT NULL,
  `description` varchar(64) NOT NULL,
  `link` varchar(64) NOT NULL DEFAULT '#',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='我的页活动横幅';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_user_banner`
--

LOCK TABLES `sjs_user_banner` WRITE;
/*!40000 ALTER TABLE `sjs_user_banner` DISABLE KEYS */;
INSERT INTO `sjs_user_banner` VALUES (1,'学生预约购票服务','助力莘莘学子逐梦前行','#');
/*!40000 ALTER TABLE `sjs_user_banner` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_user_shortcuts`
--

DROP TABLE IF EXISTS `sjs_user_shortcuts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_user_shortcuts` (
  `id` varchar(32) NOT NULL,
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `link` varchar(64) NOT NULL DEFAULT '#',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='我的页快捷入口';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_user_shortcuts`
--

LOCK TABLES `sjs_user_shortcuts` WRITE;
/*!40000 ALTER TABLE `sjs_user_shortcuts` DISABLE KEYS */;
INSERT INTO `sjs_user_shortcuts` VALUES ('coupon','优惠券','coupon','#',2),('orders','我的订单','myorder','./orders.html',1),('passengers','乘车人','passengers','#',0);
/*!40000 ALTER TABLE `sjs_user_shortcuts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_user_tools`
--

DROP TABLE IF EXISTS `sjs_user_tools`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_user_tools` (
  `id` varchar(32) NOT NULL,
  `category` varchar(16) NOT NULL COMMENT 'guide=出行向导，function=常用功能',
  `name` varchar(32) NOT NULL,
  `icon` varchar(32) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_tool_category` (`category`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='出行向导与常用功能';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_user_tools`
--

LOCK TABLES `sjs_user_tools` WRITE;
/*!40000 ALTER TABLE `sjs_user_tools` DISABLE KEYS */;
INSERT INTO `sjs_user_tools` VALUES ('f1','function','人证核验','f_idcard',0),('f2','function','指纹登录','f_fingerprint',1),('f3','function','修改密码','f_lock',2),('f4','function','修改手机号','f_phone',3),('f5','function','通知设置','f_bell',4),('f6','function','敬老版','f_heartline',5),('f7','function','快捷退票','f_refund',6),('f8','function','学生资质核验','f_student',7),('g1','guide','车站大屏','g_station',0),('g2','guide','时刻表','g_timetable',1),('g3','guide','起售时间','g_presale',2),('g4','guide','正晚点查询','g_punctual',3),('g5','guide','票价查询','g_price',4),('g6','guide','换乘时间','g_transfer',5),('g7','guide','代售点查询','g_agent',6),('g8','guide','更多','g_more',7);
/*!40000 ALTER TABLE `sjs_user_tools` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sjs_users`
--

DROP TABLE IF EXISTS `sjs_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sjs_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nickname` varchar(32) NOT NULL,
  `avatar` varchar(128) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sjs_users`
--

LOCK TABLES `sjs_users` WRITE;
/*!40000 ALTER TABLE `sjs_users` DISABLE KEYS */;
INSERT INTO `sjs_users` VALUES (1,'申家硕','./images/icons/avatar.svg');
/*!40000 ALTER TABLE `sjs_users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 13:58:45
