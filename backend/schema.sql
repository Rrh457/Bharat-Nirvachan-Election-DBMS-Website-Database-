-- SQLite Compatible Schema
PRAGMA foreign_keys = ON;

CREATE TABLE CONSTITUENCY(
    constituency_id INTEGER PRIMARY KEY AUTOINCREMENT,
    constituency_name TEXT NOT NULL,
    state_name TEXT NOT NULL,
    constituency_type TEXT NOT NULL,
    UNIQUE(constituency_name, state_name)
);

CREATE TABLE VOTER(
    voter_id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_name TEXT NOT NULL,
    dob DATE NOT NULL,
    gender TEXT NOT NULL,
    address TEXT NOT NULL,
    constituency_id INTEGER NOT NULL,
    auth_pin TEXT NOT NULL DEFAULT '123456',
    FOREIGN KEY(constituency_id) REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE
);

CREATE TABLE VOTER_PHONE(
    voter_id INTEGER REFERENCES VOTER(voter_id) ON DELETE CASCADE,
    phone_no TEXT,
    PRIMARY KEY(voter_id, phone_no)
);

CREATE TABLE ELECTION(
    election_id INTEGER PRIMARY KEY AUTOINCREMENT,
    election_name TEXT NOT NULL,
    election_type TEXT NOT NULL,
    election_date DATE NOT NULL
);

CREATE TABLE PARTY(
    party_id INTEGER PRIMARY KEY AUTOINCREMENT,
    party_name TEXT NOT NULL UNIQUE,
    party_symbol TEXT NOT NULL
);

CREATE TABLE CANDIDATE(
    candidate_id INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_name TEXT NOT NULL,
    party_id INTEGER REFERENCES PARTY(party_id) ON DELETE CASCADE,
    constituency_id INTEGER REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE,
    election_id INTEGER REFERENCES ELECTION(election_id) ON DELETE CASCADE
);

CREATE TABLE VOTING_BOOTH(
    booth_id INTEGER PRIMARY KEY AUTOINCREMENT,
    constituency_id INTEGER REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE,
    venue TEXT NOT NULL
);

CREATE TABLE VOTE(
    vote_id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_id INTEGER NOT NULL,
    candidate_id INTEGER REFERENCES CANDIDATE(candidate_id) ON DELETE CASCADE,
    election_id INTEGER REFERENCES ELECTION(election_id) ON DELETE CASCADE,
    vote_time DATETIME NOT NULL,
    UNIQUE (voter_id, election_id),
    FOREIGN KEY(voter_id) REFERENCES VOTER(voter_id) ON DELETE CASCADE
);

CREATE TABLE VERIFICATION(
    verification_id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_id INTEGER NOT NULL UNIQUE,
    verification_status TEXT NOT NULL,
    verification_time DATETIME NOT NULL,
    FOREIGN KEY(voter_id) REFERENCES VOTER(voter_id) ON DELETE CASCADE
);

CREATE TABLE RESULTS (
    result_id INTEGER PRIMARY KEY AUTOINCREMENT,
    election_id INTEGER REFERENCES ELECTION(election_id) ON DELETE CASCADE,
    constituency_id INTEGER REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE,
    total_votes INTEGER NOT NULL DEFAULT 0,
    UNIQUE (election_id, constituency_id)
);

CREATE TABLE CAMPAIGN_EVENT(
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_id INTEGER REFERENCES CANDIDATE(candidate_id) ON DELETE CASCADE,
    party_id INTEGER REFERENCES PARTY(party_id) ON DELETE CASCADE,
    description TEXT NOT NULL
);

CREATE TABLE EVENT_FUND(
    fund_id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER REFERENCES CAMPAIGN_EVENT(event_id) ON DELETE CASCADE,
    candidate_id INTEGER REFERENCES CANDIDATE(candidate_id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    fund_date DATE NOT NULL
);

CREATE TABLE CONTESTS_IN(
    nomination_date DATE NOT NULL,
    candidate_id INTEGER REFERENCES CANDIDATE(candidate_id) ON DELETE CASCADE,
    constituency_id INTEGER REFERENCES CONSTITUENCY(constituency_id) ON DELETE CASCADE,
    PRIMARY KEY(candidate_id, constituency_id)
);

CREATE TABLE PARTICIPATES(
    candidate_id INTEGER REFERENCES CANDIDATE(candidate_id) ON DELETE CASCADE,
    election_id INTEGER REFERENCES ELECTION(election_id) ON DELETE CASCADE,
    PRIMARY KEY(candidate_id, election_id)
);

CREATE TABLE EVENT_DATE(
    event_id INTEGER REFERENCES CAMPAIGN_EVENT(event_id) ON DELETE CASCADE,
    event_date DATE NOT NULL,
    PRIMARY KEY(event_id, event_date)
);

CREATE TABLE EVENT_LOCATION (
    event_id INTEGER REFERENCES CAMPAIGN_EVENT(event_id) ON DELETE CASCADE,
    event_location TEXT,
    PRIMARY KEY (event_id, event_location)
);

CREATE TABLE ADMIN_USER(
    username TEXT PRIMARY KEY,
    password_hash TEXT NOT NULL
);

-- MOCK DATA INSERTS
INSERT INTO ADMIN_USER (username, password_hash) VALUES ('admin', 'admin123');

INSERT INTO ELECTION (election_id, election_name, election_type, election_date)
VALUES (1, 'General Election 2025', 'Lok Sabha', '2025-04-15');

INSERT INTO PARTY(party_id, party_name, party_symbol) VALUES
(1, 'Bharatiya Janata Party','Lotus'),
(2, 'Indian National Congress','Hand'),
(3, 'Aam Aadmi Party','Broom'),
(4, 'Bahujan Samaj Party','Elephant'),
(5, 'Communist Party of India (Marxist)','Hammer and Sickle'),
(6, 'Shiv Sena','Bow and Arrow'),
(7, 'Nationalist Congress Party','Clock'),
(8, 'Shiromani Akali Dal','Scales'),
(9, 'All India Trinamool Congress','Flowers and Grass'),
(10,'Dravida Munnetra Kazhagam','Rising Sun'),
(11,'All India Anna Dravida Munnetra Kazhagam','Two Leaves'),
(12,'Bharat Rashtra Samithi','Car'),
(13,'Telugu Desam Party','Bicycle'),
(14,'YSR Congress Party','Ceiling Fan'),
(15,'Samajwadi Party','Bicycle'),
(16,'Janata Dal (United)','Arrow');

INSERT INTO CONSTITUENCY(constituency_id, constituency_name, state_name, constituency_type) VALUES
(1,'Mumbai South','Maharashtra','Lok Sabha'),(2,'Mumbai North','Maharashtra','Lok Sabha'),
(3,'Pune','Maharashtra','Lok Sabha'),(4,'Nagpur','Maharashtra','Lok Sabha'),
(5,'Thane','Maharashtra','Lok Sabha'),(6,'Chandni Chowk','Delhi','Lok Sabha'),
(7,'North East Delhi','Delhi','Lok Sabha'),(8,'New Delhi','Delhi','Lok Sabha'),
(9,'South Delhi','Delhi','Lok Sabha'),(10,'Amritsar','Punjab','Lok Sabha'),
(11,'Ludhiana','Punjab','Lok Sabha'),(12,'Jalandhar','Punjab','Lok Sabha'),
(13,'Patiala','Punjab','Lok Sabha'),(14,'Varanasi','Uttar Pradesh','Lok Sabha'),
(15,'Lucknow','Uttar Pradesh','Lok Sabha'),(16,'Kanpur','Uttar Pradesh','Lok Sabha'),
(17,'Prayagraj','Uttar Pradesh','Lok Sabha'),(18,'Gorakhpur','Uttar Pradesh','Lok Sabha'),
(19,'Gandhinagar','Gujarat','Lok Sabha'),(20,'Ahmedabad East','Gujarat','Lok Sabha'),
(21,'Surat','Gujarat','Lok Sabha'),(22,'Vadodara','Gujarat','Lok Sabha'),
(23,'Jaipur','Rajasthan','Lok Sabha'),(24,'Jodhpur','Rajasthan','Lok Sabha'),
(25,'Udaipur','Rajasthan','Lok Sabha'),(26,'Bhopal','Madhya Pradesh','Lok Sabha'),
(27,'Indore','Madhya Pradesh','Lok Sabha'),(28,'Gwalior','Madhya Pradesh','Lok Sabha'),
(29,'Patna Sahib','Bihar','Lok Sabha'),(30,'Gaya','Bihar','Lok Sabha'),
(31,'Muzaffarpur','Bihar','Lok Sabha'),(32,'Kolkata North','West Bengal','Lok Sabha'),
(33,'Kolkata South','West Bengal','Lok Sabha'),(34,'Asansol','West Bengal','Lok Sabha'),
(35,'Bengaluru South','Karnataka','Lok Sabha'),(36,'Bengaluru North','Karnataka','Lok Sabha'),
(37,'Mysuru','Karnataka','Lok Sabha'),(38,'Chennai Central','Tamil Nadu','Lok Sabha'),
(39,'Chennai South','Tamil Nadu','Lok Sabha'),(40,'Coimbatore','Tamil Nadu','Lok Sabha'),
(41,'Thiruvananthapuram','Kerala','Lok Sabha'),(42,'Kochi','Kerala','Lok Sabha'),
(43,'Kozhikode','Kerala','Lok Sabha'),(44,'Guwahati','Assam','Lok Sabha'),
(45,'Dibrugarh','Assam','Lok Sabha'),(46,'Silchar','Assam','Lok Sabha'),
(47,'Gurgaon','Haryana','Lok Sabha'),(48,'Faridabad','Haryana','Lok Sabha'),
(49,'Bhubaneswar','Odisha','Lok Sabha'),(50,'Cuttack','Odisha','Lok Sabha');

INSERT INTO CANDIDATE(candidate_id, candidate_name, party_id, constituency_id, election_id) VALUES
(1,'Arun Mehta',1,1,1),(2,'Priya Khanna',2,1,1),(3,'Sanjay Patil',6,1,1),
(4,'Rajesh Verma',1,2,1),(5,'Neha Sharma',2,2,1),(6,'Vikram Desai',7,2,1),
(7,'Amit Gupta',1,6,1),(8,'Farah Ali',2,6,1),(9,'Rohit Jain',3,6,1),
(10,'Harpreet Singh',1,10,1),(11,'Gurleen Kaur',2,10,1),(12,'Manpreet Gill',8,10,1),
(13,'Deepak Tiwari',1,14,1),(14,'Anjali Mishra',2,14,1),(15,'Rakesh Yadav',15,14,1),
(16,'Mahesh Patel',1,19,1),(17,'Ketan Shah',2,19,1),(18,'Rohini Trivedi',13,19,1),
(19,'Vivek Singh',1,23,1),(20,'Alka Rathore',2,23,1),(21,'Suresh Choudhary',4,23,1),
(22,'Kamal Soni',1,26,1),(23,'Rekha Joshi',2,26,1),(24,'Imran Qureshi',5,26,1),
(25,'Anand Kumar',1,29,1),(26,'Ritu Sinha',2,29,1),(27,' शिवम राज',13,29,1),
(28,'Subhash Banerjee',1,32,1),(29,'Madhumita Roy',9,32,1),(30,'Anirban Sen',2,32,1),
(31,'Raghav Rao',1,35,1),(32,'Meera Nair',2,35,1),(33,'Prakash Gowda',15,35,1),
(34,'Karthik Raman',10,38,1),(35,'S. Pradeep',1,38,1),(36,'Lakshmi Iyer',2,38,1),
(37,'Arvind Menon',2,41,1),(38,'Suresh Pillai',1,41,1),(39,'Thomas Varghese',5,41,1),
(40,'Naba Das',1,44,1),(41,'Rituparna Bora',2,44,1),(42,'Hiren Kalita',14,44,1);

INSERT INTO PARTICIPATES(candidate_id,election_id)
SELECT candidate_id,1 FROM CANDIDATE where election_id=1;

INSERT INTO CONTESTS_IN(nomination_date, candidate_id, constituency_id) VALUES
('2025-03-20',1,1),('2025-03-20',2,1),('2025-03-20',3,1),('2025-03-21',4,2),
('2025-03-21',5,2),('2025-03-21',6,2),('2025-03-22',7,6),('2025-03-22',8,6),
('2025-03-22',9,6),('2025-03-23',10,10),('2025-03-23',11,10),('2025-03-23',12,10),
('2025-03-24',13,14),('2025-03-24',14,14),('2025-03-24',15,14),('2025-03-25',16,19),
('2025-03-25',17,19),('2025-03-25',18,19),('2025-03-26',19,23),('2025-03-26',20,23),
('2025-03-26',21,23),('2025-03-27',22,26),('2025-03-27',23,26),('2025-03-27',24,26),
('2025-03-28',25,29),('2025-03-28',26,29),('2025-03-28',27,29),('2025-03-29',28,32),
('2025-03-29',29,32),('2025-03-29',30,32),('2025-03-30',31,35),('2025-03-30',32,35),
('2025-03-30',33,35),('2025-03-31',34,38),('2025-03-31',35,38),('2025-03-31',36,38),
('2025-04-01',37,41),('2025-04-01',38,41),('2025-04-01',39,41),('2025-04-02',40,44),
('2025-04-02',41,44),('2025-04-02',42,44);

INSERT INTO CAMPAIGN_EVENT(event_id, candidate_id, party_id, description) VALUES
(1,1,1,'North Delhi campaign rally'),(2,2,2,'North Delhi public interaction'),
(3,3,3,'North Delhi youth meeting'),(4,4,2,'North West Delhi campaign rally'),
(5,5,3,'North West Delhi public outreach'),(6,6,4,'North West Delhi workers meet'),
(7,7,2,'Amritsar central rally'),(8,8,3,'Amritsar business meet'),
(9,9,4,'Amritsar roadshow'),(10,10,1,'Ludhiana city rally'),
(11,11,2,'Ludhiana industrial meet'),(12,12,3,'Ludhiana voter connect'),
(13,13,1,'Jalandhar rally'),(14,14,2,'Jalandhar youth conference'),
(15,15,3,'Jalandhar public meeting'),(16,16,1,'Patiala development rally'),
(17,17,2,'Patiala farmers meet'),(18,18,3,'Patiala roadshow'),
(19,19,1,'Chandigarh central rally'),(20,20,2,'Chandigarh public meet'),
(21,21,3,'Chandigarh press meet'),(22,22,1,'Jaipur grand rally'),
(23,23,2,'Jaipur townhall'),(24,24,3,'Jaipur roadshow'),
(25,25,1,'Uदापुर campaign rally'),(26,26,2,'Udaipur youth meet'),
(27,27,3,'Udaipur public interaction'),(28,28,1,'Lucknow mega rally'),
(29,29,2,'Lucknow traders meet'),(30,30,3,'Lucknow roadshow'),
(31,31,1,'Kanpur business rally'),(32,32,2,'Kanpur public meet'),
(33,33,3,'Kanpur youth connect'),(34,34,1,'Varanasi rally'),
(35,35,2,'Varanasi spiritual meet'),(36,36,3,'Varanasi roadshow'),
(37,37,1,'Mumbai suburban rally'),(38,38,2,'Mumbai press meet'),
(39,39,3,'Mumbai youth rally'),(40,40,1,'Pune development rally'),
(41,41,2,'Pune industrial meet'),(42,42,3,'Pune public outreach'),
(43,34,10,'BHU Ground Varanasi campaign'),
(44,35,1,'Dashashwamedh Road Varanasi campaign'),
(45,36,2,'Lanka Area Varanasi campaign'),
(46,37,1,'Shivaji Park Mumbai campaign'),
(47,38,2,'Andheri Sports Complex Mumbai campaign'),
(48,39,3,'Bandra Reclamation Mumbai campaign'),
(49,40,1,'SP College Ground Pune campaign');

INSERT INTO EVENT_DATE(event_id,event_date)VALUES
(10,'2025-04-05'), (11,'2025-04-05'),(12,'2025-04-06'), (13,'2025-04-06'),
(14,'2025-04-07'),(15,'2025-04-07'),(16,'2025-04-08'),(17,'2025-04-08'),
(18,'2025-04-09'),(19,'2025-04-09'),(20,'2025-04-10'),(21,'2025-04-10'),
(22,'2025-04-11'),(23,'2025-04-11'),(24,'2025-04-12'),(25,'2025-04-12'),
(26,'2025-04-13'),(27,'2025-04-13'),(28,'2025-04-14'),(29,'2025-04-14'),
(30,'2025-04-15'),(31,'2025-04-15'),(32,'2025-04-16'),(33,'2025-04-16'),
(34,'2025-04-17'),(35,'2025-04-17'),(36,'2025-04-18'),(37,'2025-04-18'),
(38,'2025-04-19'),(39,'2025-04-19'),(40,'2025-04-20'),(41,'2025-04-20'),
(42,'2025-04-21'),(43,'2025-04-21'),(44,'2025-04-22'),(45,'2025-04-22'),
(46,'2025-04-23'),(47,'2025-04-23'),(48,'2025-04-24'),(49,'2025-04-24');

INSERT INTO EVENT_LOCATION(event_id,event_location)VALUES
(10,'Ramlila Maidan Delhi'),(11,'Civil Lines Delhi'),(12,'Shalimar Bagh Delhi'),
(13,'Bawana Ground Delhi'),(14,'Rohini Sector 10 Delhi'),(15,'Narela Stadium Delhi'),
(16,'Company Bagh Amritsar'),(17,'Hall Gate Amritsar'),(18,'Amritsar Bus Stand Road'),
(19,'Guru Nanak Stadium Ludhiana'),(20,'Ferozepur Road Ludhiana'),(21,'Model Town Ludhiana'),
(22,'DAV Ground Jalandhar'),(23,'Nakodar Chowk Jalandhar'),(24,'Urban Estate Jalandhar'),
(25,'YPS Ground Patiala'),(26,'Rajpura Road Patiala'),(27,'Patiala Bus Stand Area'),
(28,'Sector 17 Plaza Chandigarh'),(29,'Manimajra Ground Chandigarh'),(30,'PGI Area Chandigarh'),
(31,'SMS Stadium Jaipur'),(32,'Vaishali Nagar Jaipur'),(33,'MI Road Jaipur'),
(34,'Town Hall Udaipur'),(35,'Fateh Sagar Road Udaipur'),(36,'Hiran Magri Udaipur'),
(37,'Ambedkar Park Lucknow'),(38,'Hazratganj Lucknow'),(39,'Gomti Nagar Lucknow'),
(40,'Green Park Stadium Kanpur'),(41,'Mall Road Kanpur'),(42,'Kidwai Nagar Kanpur'),
(43,'BHU Ground Varanasi'),(44,'Dashashwamedh Road Varanasi'),(45,'Lanka Area Varanasi'),
(46,'Shivaji Park Mumbai'),(47,'Andheri Sports Complex Mumbai'),(48,'Bandra Reclamation Mumbai'),
(49,'SP College Ground Pune');

INSERT INTO EVENT_FUND(event_id,candidate_id,amount,fund_date)VALUES
(10,1,4500000,'2025-04-04'),(13,4,3800000,'2025-04-05'),(16,7,3200000,'2025-04-06'),
(19,10,4000000,'2025-04-08'),(22,13,3000000,'2025-04-10'),(25,16,2800000,'2025-04-11'),
(28,19,3500000,'2025-04-13'),(31,22,4200000,'2025-04-14'),(34,25,2600000,'2025-04-16'),
(37,28,5000000,'2025-04-17'),(40,31,31000,'2025-04-19'),(43,34,3900000,'2025-04-20'),
(46,37,6000000,'2025-04-22'),(49,40,4500000,'2025-04-23');

INSERT INTO VOTER(voter_id, voter_name, dob, gender, address, constituency_id, auth_pin) VALUES
(1,'Amit Sharma','1995-03-12','Male','Flat 12, Laxmi Nagar, Delhi, 1192',1, '123456'),
(2,'Priya Verma','1998-07-21','Female','Street 5, Karol Bagh, Delhi, 1105',1, '123456'),
(3,'Rahul Mehta','1992-11-10','Male','Flat 22, Andheri East, Mumbai, 400069',2, '123456'),
(4,'Sneha Patil','1996-02-14','Female','Plot 8, Dadar West, Mumbai, 400028',2, '123456'),
(5,'Arjun Singh','1994-08-19','Male','House 17, Sector 22, Chandigarh, 160022',3, '123456'),
(6,'Neha Kapoor','1997-05-09','Female','Flat 9, Model Town, Ludhiana, 1412',3, '123456'),
(7,'Rohan Desai','1993-12-01','Male','Flat 31, Navrangpura, Ahmedabad, 380009',4, '123456'),
(8,'Kavya Nair','1999-06-18','Female','House 44, Vastrapur, Ahmedabad, 380015',4, '123456'),
(9,'Siddharth Rao','1991-09-23','Male','Flat 10, Indiranagar, Bengaluru, 560038',5, '123456'),
(10,'Ananya Iyer','1998-04-17','Female','House 6, Whitefield, Bengaluru, 560066',5, '123456'),
(11,'Manish Gupta','1990-01-11','Male','Street 12, Hazratganj, Lucknow, 226001',6, '123456'),
(12,'Pooja Yadav','1997-03-25','Female','Flat 5, Gomti Nagar, Lucknow, 226010',6, '123456'),
(13,'Aditya Kulkarni','1994-07-29','Male','Flat 19, Shivaji Nagar, Pune, 4115',7, '123456'),
(14,'Ritika Joshi','1999-10-13','Female','House 21, Kothrud, Pune, 4148',7, '123456'),
(15,'Vikram Malhotra','1992-02-08','Male','Flat 16, Rajinder Nagar, Delhi, 1160',1, '123456'),
(16,'Simran Kaur','1996-12-30','Female','House 3, Jalandhar Cantt, Jalandhar, 144005',3, '123456'),
(17,'Harsh Vardhan','1993-04-26','Male','Flat 7, Borivali West, Mumbai, 400092',2, '123456'),
(18,'Tanvi Shah','1998-09-15','Female','Street 4, Satellite, Ahmedabad, 380015',4, '123456'),
(19,'Nikhil Bansal','1995-06-05','Male','House 28, Rohini Sector 7, Delhi, 1185',1, '123456'),
(20,'Megha Reddy','1997-01-20','Female','Flat 11, Jubilee Hills, Hyderabad, 500033',8, '123456'),
(21,'Yash Thakur','1991-08-14','Male','Street 9, Alambagh, Lucknow, 226005',6, '123456'),
(22,'Ishita Chawla','1998-11-02','Female','Flat 2, Pitampura, Delhi, 1134',1, '123456'),
(23,'Karan Oberoi','1994-05-22','Male','House 13, Sector 15, Chandigarh, 160015',3, '123456'),
(24,'Ayesha Khan','1999-03-08','Female','Flat 6, Bandra West, Mumbai, 400050',2, '123456'),
(25,'Devansh Jain','1992-07-17','Male','Flat 20, FC Road, Pune, 4115',7, '123456'),
(26,'Manya Arora','1998-02-28','Female','Street 18, Janakpuri, Delhi, 1158',1, '123456'),
(27,'Ritesh Mishra','1993-09-09','Male','House 12, Civil Lines, Kanpur, 208001',6, '123456'),
(28,'Shreya Pillai','1997-06-11','Female','Flat 8, Koramangala, Bengaluru, 560095',5, '123456'),
(29,'Varun Shetty','1994-10-03','Male','Flat 14, Powai, Mumbai, 400076',2, '123456'),
(30,'Diya Menon','1999-04-19','Female','House 9, Panampilly Nagar, Kochi, 682036',8, '123456'),
(31,'Aman Khanna','1992-12-07','Male','Street 2, Patel Nagar, Delhi, 1108',1, '123456'),
(32,'Sana Sheikh','1998-01-16','Female','Flat 3, Mira Road, Mumbai, 401107',2, '123456'),
(33,'Tushar Roy','1995-05-30','Male','Flat 18, Salt Lake, Kolkata, 700091',9, '123456'),
(34,'Radhika Bose','1999-08-12','Female','House 6, Behala, Kolkata, 700034',9, '123456'),
(35,'Gaurav Pandey','1993-11-27','Male','Flat 27, Banjara Hills, Hyderabad, 500034',8, '123456'),
(36,'Shruti Sinha','1997-07-03','Female','House 22, Kankarbagh, Patna, 800020',10, '123456'),
(37,'Naveen Choudhary','1994-06-14','Male','Flat 4, Mansarovar, Jaipur, 302020',11, '123456'),
(38,'Payal Agarwal','1998-10-25','Female','Street 15, Malviya Nagar, Jaipur, 302017',11, '123456'),
(39,'Abhishek तिवारी','1991-03-05','Male','House 10, Ashok Nagar, Ranchi, 834002',12, '123456'),
(40,'Komal Das','1999-02-09','Female','Flat 5, Dispur, Guwahati, 7816',13, '123456'),
(41,'Pranav Iyer','1994-07-12','Male','Flat 21, T Nagar, Chennai, 600017',14, '123456'),
(42,'Nikita Nanda','1998-09-20','Female','House 7, Anna Nagar, Chennai, 600040',14, '123456'),
(43,'Deepak Rawat','1992-01-29','Male','Street 6, Rajpur Road, Dehradun, 248001',15, '123456'),
(44,'Saloni Arora','1997-04-18','Female','Flat 12, Alkapuri, Vadodara, 390007',4, '123456'),
(45,'Arnav Sethi','1995-08-06','Male','House 3, Dwarka Sector 12, Delhi, 1175',1, '123456'),
(46,'Bhavya Rao','1999-12-14','Female','Flat 8, Gachibowli, Hyderabad, 500032',8, '123456'),
(47,'Lakshya Jain','1993-06-22','Male','Flat 15, MP Nagar, Bhopal, 462011',16, '123456'),
(48,'Ira Kulshreshtha','1998-03-10','Female','House 19, Vaishali Nagar, Jaipur, 302021',11, '123456'),
(49,'Samar Kapoor','1994-10-28','Male','Street 9, Sector 34, Noida, 201301',17, '123456'),
(50,'Anjali Tyagi','1999-05-17','Female','Flat 2, Indirapuram, Ghaziabad, 2024',17, '123456'),
(51,'Omkar Patwardhan','1992-09-04','Male','Flat 25, Wakad, Pune, 411057',7, '123456'),
(52,'Rhea Dsouza','1997-02-13','Female','House 11, Panaji Market, Goa, 403001',18, '123456');

INSERT INTO VOTER_PHONE(voter_id,phone_no) VALUES
(1,'9876543210'),(2,'9876543211'),(3,'9876543212'),(4,'9876543213'),
(5,'9876543214'),(6,'9876543215'),(7,'9876543216'),(8,'9876543217'),
(9,'9876543218'),(10,'9876543219'),(11,'9876543220'),(12,'9876543221'),
(13,'9876543222'),(14,'9876543223'),(15,'9876543224'),(16,'9876543225'),
(17,'9876543226'),(18,'9876543227'),(19,'9876543228'),(20,'9876543229'),
(21,'9876543230'),(22,'9876543231'),(23,'9876543232'),(24,'9876543233'),
(25,'9876543234'),(26,'9876543235'),(27,'9876543236'),(28,'9876543237'),
(29,'9876543238'),(30,'9876543239'),(31,'9876543240'),(32,'9876543241'),
(33,'9876543242'),(34,'9876543243'),(35,'9876543244'),(36,'9876543245'),
(37,'9876543246'),(38,'9876543247'),(39,'9876543248'),(40,'9876543249'),
(41,'9876543250'),(42,'9876543251'),(43,'9876543252'),(44,'9876543253'),
(45,'9876543254'),(46,'9876543255'),(47,'9876543256'),(48,'9876543257'),
(49,'9876543258'),(50,'9876543259'),(51,'9876543260'),(52,'9876543261');

INSERT INTO VERIFICATION(voter_id,verification_status,verification_time) VALUES
(1,'Verified','2024-04-01 08:00:00'),(2,'Verified','2024-04-01 08:05:00'),
(3,'Verified','2024-04-01 08:10:00'),(4,'Verified','2024-04-01 08:12:00'),
(5,'Verified','2024-04-01 08:15:00'),(6,'Verified','2024-04-01 08:18:00'),
(7,'Verified','2024-04-01 08:22:00'),(8,'Verified','2024-04-01 08:25:00'),
(9,'Verified','2024-04-01 08:28:00'),(10,'Verified','2024-04-01 08:32:00'),
(11,'Verified','2024-04-01 08:35:00'),(12,'Verified','2024-04-01 08:40:00'),
(13,'Verified','2024-04-01 08:44:00'),(14,'Verified','2024-04-01 08:48:00'),
(15,'Verified','2024-04-01 08:50:00'),(16,'Verified','2024-04-01 08:55:00'),
(17,'Verified','2024-04-01 09:00:00'),(18,'Verified','2024-04-01 09:05:00'),
(19,'Verified','2024-04-01 09:08:00'),(20,'Verified','2024-04-01 09:10:00'),
(21,'Verified','2024-04-01 09:15:00'),(22,'Verified','2024-04-01 09:18:00'),
(23,'Verified','2024-04-01 09:20:00'),(24,'Verified','2024-04-01 09:25:00'),
(25,'Verified','2024-04-01 09:28:00'),(26,'Verified','2024-04-01 09:30:00'),
(27,'Verified','2024-04-01 09:35:00'),(28,'Verified','2024-04-01 09:40:00'),
(29,'Verified','2024-04-01 09:42:00'),(30,'Verified','2024-04-01 09:45:00'),
(31,'Verified','2024-04-01 09:48:00'),(32,'Verified','2024-04-01 09:52:00'),
(33,'Verified','2024-04-01 09:55:00'),(34,'Verified','2024-04-01 10:00:00'),
(35,'Verified','2024-04-01 10:05:00'),(36,'Verified','2024-04-01 10:10:00'),
(37,'Verified','2024-04-01 10:12:00'),(38,'Verified','2024-04-01 10:15:00'),
(39,'Verified','2024-04-01 10:18:00'),(40,'Verified','2024-04-01 10:20:00'),
(41,'Verified','2024-04-01 10:25:00'),(42,'Verified','2024-04-01 10:30:00'),
(43,'Verified','2024-04-01 10:35:00'),(44,'Verified','2024-04-01 10:40:00'),
(45,'Verified','2024-04-01 10:45:00'),(46,'Verified','2024-04-01 10:50:00'),
(47,'Verified','2024-04-01 10:55:00'),(48,'Verified','2024-04-01 11:00:00'),
(49,'Verified','2024-04-01 11:05:00'),(50,'Verified','2024-04-01 11:10:00'),
(51,'Verified','2024-04-01 11:15:00'),(52,'Verified','2024-04-01 11:20:00');

INSERT INTO VOTING_BOOTH(booth_id,constituency_id,venue) VALUES
(1,1,'Govt Boys Sr Sec School, Laxmi Nagar, Delhi'),
(2,2,'Municipal School, Andheri East, Mumbai'),
(3,3,'Govt College Hall, Sector 22, Chandigarh'),
(4,4,'Navrang High School, Ahmedabad'),
(5,5,'Community Center, Indiranagar, Bengaluru'),
(6,6,'City Montessori School, Lucknow'),
(7,7,'Modern High School, Shivaji Nagar, Pune'),
(8,8,'Public School, Jubilee Hills, Hyderabad'),
(9,9,'Salt Lake Primary School, Kolkata'),
(10,10,'Patna Central School, Patna');

INSERT INTO VOTE(voter_id,candidate_id,election_id,vote_time) VALUES
(1,1,1,'2024-04-01 08:05:00'),(2,2,1,'2024-04-01 08:07:00'),
(3,3,1,'2024-04-01 08:12:00'),(4,4,1,'2024-04-01 08:15:00'),
(5,5,1,'2024-04-01 08:18:00'),(6,6,1,'2024-04-01 08:22:00'),
(7,7,1,'2024-04-01 08:26:00'),(8,8,1,'2024-04-01 08:30:00'),
(9,9,1,'2024-04-01 08:35:00'),(10,10,1,'2024-04-01 08:40:00'),
(11,1,1,'2024-04-01 08:45:00'),(12,2,1,'2024-04-01 08:50:00'),
(13,3,1,'2024-04-01 08:55:00'),(14,4,1,'2024-04-01 09:00:00'),
(15,5,1,'2024-04-01 09:05:00'),(16,6,1,'2024-04-01 09:10:00'),
(17,7,1,'2024-04-01 09:15:00'),(18,8,1,'2024-04-01 09:20:00'),
(19,9,1,'2024-04-01 09:25:00'),(20,10,1,'2024-04-01 09:30:00'),
(21,1,1,'2024-04-01 09:35:00'),(22,2,1,'2024-04-01 09:40:00'),
(23,3,1,'2024-04-01 09:45:00'),(24,4,1,'2024-04-01 09:50:00'),
(25,5,1,'2024-04-01 09:55:00'),(26,6,1,'2024-04-01 10:00:00'),
(27,7,1,'2024-04-01 10:05:00'),(28,8,1,'2024-04-01 10:10:00'),
(29,9,1,'2024-04-01 10:15:00'),(30,10,1,'2024-04-01 10:20:00'),
(31,1,1,'2024-04-01 10:25:00'),(32,2,1,'2024-04-01 10:30:00'),
(33,3,1,'2024-04-01 10:35:00'),(34,4,1,'2024-04-01 10:40:00'),
(35,5,1,'2024-04-01 10:45:00'),(36,6,1,'2024-04-01 10:50:00'),
(37,7,1,'2024-04-01 10:55:00'),(38,8,1,'2024-04-01 11:00:00'),
(39,9,1,'2024-04-01 11:05:00'),(40,10,1,'2024-04-01 11:10:00'),
(41,1,1,'2024-04-01 11:15:00'),(42,2,1,'2024-04-01 11:20:00'),
(43,3,1,'2024-04-01 11:25:00'),(44,4,1,'2024-04-01 11:30:00'),
(45,5,1,'2024-04-01 11:35:00'),(46,6,1,'2024-04-01 11:40:00'),
(47,7,1,'2024-04-01 11:45:00'),(48,8,1,'2024-04-01 11:50:00'),
(49,9,1,'2024-04-01 11:55:00'),(50,10,1,'2024-04-01 12:00:00'),
(51,1,1,'2024-04-01 12:05:00'),(52,2,1,'2024-04-01 12:10:00');

INSERT INTO RESULTS(election_id,constituency_id,total_votes)
SELECT v.election_id,c.constituency_id,COUNT(*)
FROM VOTE v JOIN CANDIDATE c ON v.candidate_id=c.candidate_id
GROUP BY v.election_id,c.constituency_id;
