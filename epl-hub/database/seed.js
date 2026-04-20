const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'epl.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = OFF');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS nations (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    continent TEXT NOT NULL,
    fifa_ranking INTEGER,
    flag_emoji TEXT
  );

  CREATE TABLE IF NOT EXISTS clubs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    short_name TEXT,
    city TEXT,
    stadium TEXT,
    founded INTEGER,
    color TEXT
  );

  CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    nationality_code TEXT NOT NULL,
    club_id INTEGER,
    position TEXT NOT NULL,
    age INTEGER,
    goals INTEGER DEFAULT 0,
    assists INTEGER DEFAULT 0,
    clean_sheets INTEGER DEFAULT 0,
    matches INTEGER DEFAULT 0,
    minutes INTEGER DEFAULT 0,
    rating REAL DEFAULT 0,
    season TEXT DEFAULT '2024-25',
    shooting INTEGER DEFAULT 70,
    passing INTEGER DEFAULT 70,
    dribbling INTEGER DEFAULT 70,
    defending INTEGER DEFAULT 70,
    physical INTEGER DEFAULT 70,
    is_legend INTEGER DEFAULT 0,
    legend_era TEXT,
    image_placeholder TEXT,
    FOREIGN KEY (nationality_code) REFERENCES nations(code),
    FOREIGN KEY (club_id) REFERENCES clubs(id)
  );
`);

// Wrap seeding in a transaction
const seed = db.transaction(() => {
  // Clear existing data
  db.exec('DELETE FROM players; DELETE FROM clubs; DELETE FROM nations;');
  db.exec("DELETE FROM sqlite_sequence WHERE name IN ('players', 'clubs', 'nations');");

  // Insert nations
  const insertNation = db.prepare(`
    INSERT INTO nations (code, name, continent, fifa_ranking, flag_emoji)
    VALUES (?, ?, ?, ?, ?)
  `);

  const nations = [
    ['ENG', 'England', 'Europe', 5, '🏴󠁧󠁢󠁥󠁮󠁧󠁿'],
    ['FRA', 'France', 'Europe', 2, '🇫🇷'],
    ['BRA', 'Brazil', 'South America', 5, '🇧🇷'],
    ['ARG', 'Argentina', 'South America', 1, '🇦🇷'],
    ['ESP', 'Spain', 'Europe', 8, '🇪🇸'],
    ['GER', 'Germany', 'Europe', 16, '🇩🇪'],
    ['POR', 'Portugal', 'Europe', 6, '🇵🇹'],
    ['NED', 'Netherlands', 'Europe', 7, '🇳🇱'],
    ['BEL', 'Belgium', 'Europe', 3, '🇧🇪'],
    ['NOR', 'Norway', 'Europe', 25, '🇳🇴'],
    ['SEN', 'Senegal', 'Africa', 20, '🇸🇳'],
    ['GHA', 'Ghana', 'Africa', 60, '🇬🇭'],
    ['NGA', 'Nigeria', 'Africa', 35, '🇳🇬'],
    ['KOR', 'South Korea', 'Asia', 22, '🇰🇷'],
    ['JPN', 'Japan', 'Asia', 18, '🇯🇵'],
    ['DEN', 'Denmark', 'Europe', 23, '🇩🇰'],
    ['SCO', 'Scotland', 'Europe', 33, '🏴󠁧󠁢󠁳󠁣󠁴󠁿'],
    ['WAL', 'Wales', 'Europe', 28, '🏴󠁧󠁢󠁷󠁬󠁳󠁿'],
    ['CRO', 'Croatia', 'Europe', 10, '🇭🇷'],
    ['URU', 'Uruguay', 'South America', 14, '🇺🇾'],
    ['COL', 'Colombia', 'South America', 24, '🇨🇴'],
    ['IVO', 'Ivory Coast', 'Africa', 55, '🇨🇮'],
    ['ALG', 'Algeria', 'Africa', 52, '🇩🇿'],
    ['MAR', 'Morocco', 'Africa', 14, '🇲🇦'],
    ['SUI', 'Switzerland', 'Europe', 21, '🇨🇭'],
    ['ITA', 'Italy', 'Europe', 9, '🇮🇹'],
    ['IRL', 'Ireland', 'Europe', 65, '🇮🇪'],
    ['SWE', 'Sweden', 'Europe', 30, '🇸🇪'],
  ];
  for (const n of nations) insertNation.run(...n);

  // Insert clubs
  const insertClub = db.prepare(`
    INSERT INTO clubs (name, short_name, city, stadium, founded, color)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const clubs = [
    ['Manchester City', 'MCI', 'Manchester', 'Etihad Stadium', 1880, '#6CABDD'],
    ['Arsenal', 'ARS', 'London', 'Emirates Stadium', 1886, '#EF0107'],
    ['Liverpool', 'LIV', 'Liverpool', 'Anfield', 1892, '#C8102E'],
    ['Chelsea', 'CHE', 'London', 'Stamford Bridge', 1905, '#034694'],
    ['Manchester United', 'MUN', 'Manchester', 'Old Trafford', 1878, '#DA020E'],
    ['Tottenham Hotspur', 'TOT', 'London', 'Tottenham Hotspur Stadium', 1882, '#132257'],
    ['Newcastle United', 'NEW', 'Newcastle', "St. James' Park", 1892, '#241F20'],
    ['Aston Villa', 'AVL', 'Birmingham', 'Villa Park', 1874, '#670E36'],
    ['Brighton', 'BHA', 'Brighton', 'Amex Stadium', 1901, '#0057B8'],
    ['West Ham United', 'WHU', 'London', 'London Stadium', 1895, '#7A263A'],
    ['Wolverhampton', 'WOL', 'Wolverhampton', 'Molineux', 1877, '#FDB913'],
    ['Everton', 'EVE', 'Liverpool', 'Goodison Park', 1878, '#003399'],
    ['Brentford', 'BRE', 'London', 'Brentford Community Stadium', 1889, '#E30613'],
    ['Fulham', 'FUL', 'London', 'Craven Cottage', 1879, '#FFFFFF'],
    ['Crystal Palace', 'CRY', 'London', 'Selhurst Park', 1905, '#1B458F'],
    ['Nottingham Forest', 'NFO', 'Nottingham', "City Ground", 1865, '#DD0000'],
    ['Bournemouth', 'BOU', 'Bournemouth', 'Vitality Stadium', 1899, '#DA291C'],
    ['Burnley', 'BUR', 'Burnley', 'Turf Moor', 1882, '#6C1D45'],
    ['Luton Town', 'LUT', 'Luton', 'Kenilworth Road', 1885, '#F78F1E'],
    ['Sheffield United', 'SHU', 'Sheffield', 'Bramall Lane', 1889, '#EE2737'],
  ];
  for (const c of clubs) insertClub.run(...c);

  // Insert players
  const insertPlayer = db.prepare(`
    INSERT INTO players (name, nationality_code, club_id, position, age, goals, assists, clean_sheets, matches, minutes, rating, shooting, passing, dribbling, defending, physical)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const players = [
    ['Bukayo Saka', 'ENG', 2, 'Forward', 23, 17, 14, 0, 34, 2890, 8.1, 83, 85, 88, 68, 72],
    ['Phil Foden', 'ENG', 1, 'Midfielder', 24, 19, 8, 0, 35, 2950, 8.3, 84, 87, 89, 65, 70],
    ['Jude Bellingham', 'ENG', 6, 'Midfielder', 21, 12, 6, 0, 30, 2600, 8.0, 79, 83, 82, 77, 83],
    ['Marcus Rashford', 'ENG', 5, 'Forward', 27, 7, 5, 0, 28, 2100, 6.8, 80, 72, 84, 55, 78],
    ['Jordan Pickford', 'ENG', 12, 'Goalkeeper', 30, 0, 0, 10, 36, 3240, 7.2, 10, 55, 15, 78, 72],
    ['Trent Alexander-Arnold', 'ENG', 3, 'Defender', 26, 5, 12, 0, 33, 2870, 7.8, 65, 88, 72, 75, 70],
    ['John Stones', 'ENG', 1, 'Defender', 30, 2, 3, 15, 25, 2050, 7.3, 45, 78, 55, 85, 80],
    ['Declan Rice', 'ENG', 2, 'Midfielder', 25, 8, 7, 0, 35, 3100, 7.9, 72, 82, 75, 88, 85],
    ['Kyle Walker', 'ENG', 1, 'Defender', 34, 1, 2, 14, 28, 2460, 7.0, 50, 70, 68, 80, 88],
    ['Raheem Sterling', 'ENG', 4, 'Forward', 29, 4, 3, 0, 22, 1580, 6.5, 78, 73, 85, 52, 72],
    ['Erling Haaland', 'NOR', 1, 'Forward', 24, 27, 5, 0, 31, 2620, 8.9, 97, 72, 78, 38, 92],
    ['Bruno Fernandes', 'POR', 5, 'Midfielder', 30, 15, 10, 0, 36, 3180, 8.2, 82, 88, 81, 66, 75],
    ['Ruben Dias', 'POR', 1, 'Defender', 27, 2, 1, 17, 32, 2870, 7.8, 40, 72, 50, 90, 88],
    ['Bernardo Silva', 'POR', 1, 'Midfielder', 30, 9, 11, 0, 34, 2900, 8.0, 78, 90, 85, 68, 72],
    ['Diogo Jota', 'POR', 3, 'Forward', 27, 11, 4, 0, 28, 2100, 7.6, 82, 72, 80, 55, 76],
    ['Mathys Tel', 'FRA', 1, 'Forward', 19, 8, 4, 0, 28, 1900, 7.4, 80, 70, 82, 50, 74],
    ['William Saliba', 'FRA', 2, 'Defender', 23, 3, 2, 18, 37, 3330, 8.0, 42, 76, 58, 90, 85],
    ['Benjamin White', 'ENG', 2, 'Defender', 27, 2, 5, 14, 30, 2600, 7.5, 48, 75, 65, 83, 78],
    ['Rayan Ait-Nouri', 'ALG', 11, 'Defender', 23, 4, 7, 0, 34, 2850, 7.4, 60, 72, 75, 75, 80],
    ['Alisson Becker', 'BRA', 3, 'Goalkeeper', 32, 0, 0, 18, 35, 3150, 7.9, 10, 62, 18, 82, 75],
    ['Gabriel Martinelli', 'BRA', 2, 'Forward', 23, 13, 7, 0, 35, 2800, 7.7, 81, 73, 82, 55, 78],
    ['Fabinho', 'BRA', 3, 'Midfielder', 30, 2, 3, 0, 28, 2100, 6.9, 58, 76, 65, 85, 82],
    ['Lucas Paqueta', 'BRA', 10, 'Midfielder', 27, 6, 8, 0, 30, 2450, 7.3, 72, 82, 85, 65, 73],
    ['Alejandro Garnacho', 'ARG', 5, 'Forward', 20, 9, 5, 0, 32, 2200, 7.5, 79, 70, 86, 48, 70],
    ['Emiliano Martinez', 'ARG', 8, 'Goalkeeper', 32, 0, 0, 16, 36, 3240, 7.8, 10, 58, 15, 80, 77],
    ['Lisandro Martinez', 'ARG', 5, 'Defender', 26, 1, 2, 10, 20, 1680, 7.7, 42, 70, 55, 88, 85],
    ['Son Heung-min', 'KOR', 6, 'Forward', 32, 14, 10, 0, 35, 2980, 8.0, 85, 80, 83, 58, 75],
    ['Wataru Endo', 'JPN', 3, 'Midfielder', 31, 2, 4, 0, 30, 2300, 7.2, 55, 75, 65, 85, 82],
    ['Takehiro Tomiyasu', 'JPN', 2, 'Defender', 26, 1, 2, 8, 22, 1780, 7.1, 45, 68, 58, 80, 78],
    ['Rodri', 'ESP', 1, 'Midfielder', 28, 8, 9, 0, 35, 3050, 8.5, 72, 93, 80, 90, 83],
    ['David Raya', 'ESP', 2, 'Goalkeeper', 29, 0, 0, 20, 37, 3330, 8.1, 10, 72, 20, 84, 75],
    ['Pedro Porro', 'ESP', 6, 'Defender', 25, 4, 8, 0, 33, 2880, 7.4, 65, 76, 72, 72, 80],
    ['Kevin De Bruyne', 'BEL', 1, 'Midfielder', 33, 6, 14, 0, 24, 1980, 8.4, 78, 96, 82, 68, 76],
    ['Leandro Trossard', 'BEL', 2, 'Forward', 29, 10, 8, 0, 33, 2400, 7.5, 80, 78, 80, 60, 70],
    ['Jeremy Doku', 'BEL', 1, 'Forward', 22, 5, 9, 0, 30, 1900, 7.6, 77, 73, 90, 45, 68],
    ['Virgil van Dijk', 'NED', 3, 'Defender', 33, 3, 2, 17, 34, 3060, 7.9, 48, 74, 55, 92, 90],
    ['Cody Gakpo', 'NED', 3, 'Forward', 25, 10, 7, 0, 32, 2450, 7.5, 80, 73, 80, 52, 76],
    ['Christian Eriksen', 'DEN', 5, 'Midfielder', 32, 3, 7, 0, 26, 1800, 7.0, 72, 88, 78, 60, 68],
    ['Pierre-Emile Hojbjerg', 'DEN', 6, 'Midfielder', 28, 4, 5, 0, 30, 2500, 7.1, 65, 78, 68, 82, 80],
    ['Sadio Mane', 'SEN', 3, 'Forward', 32, 8, 5, 0, 28, 2000, 7.2, 82, 73, 87, 55, 80],
    ['Edouard Mendy', 'SEN', 4, 'Goalkeeper', 32, 0, 0, 12, 28, 2520, 7.0, 10, 55, 15, 79, 74],
    ['Hakim Ziyech', 'MAR', 4, 'Forward', 31, 6, 7, 0, 24, 1600, 7.0, 78, 80, 83, 48, 65],
    ['Romain Saiss', 'MAR', 11, 'Defender', 34, 2, 1, 12, 28, 2300, 6.9, 42, 65, 50, 83, 82],
    ['Nicolas Pepe', 'IVO', 2, 'Forward', 29, 4, 6, 0, 22, 1400, 6.7, 75, 70, 82, 45, 70],
    ['Eric Bailly', 'IVO', 5, 'Defender', 30, 0, 1, 8, 18, 1440, 6.5, 40, 58, 45, 80, 85],
    ['Mateo Kovacic', 'CRO', 1, 'Midfielder', 30, 5, 8, 0, 31, 2600, 7.5, 68, 85, 82, 72, 72],
    ['Ivan Perisic', 'CRO', 6, 'Midfielder', 35, 3, 5, 0, 22, 1650, 6.8, 68, 75, 72, 65, 78],
    ['Luis Diaz', 'COL', 3, 'Forward', 27, 13, 6, 0, 33, 2700, 7.9, 82, 72, 88, 52, 76],
    ['Jhon Duran', 'COL', 8, 'Forward', 21, 8, 3, 0, 26, 1400, 7.4, 85, 62, 72, 45, 88],
    ['Mohammed Salisu', 'GHA', 7, 'Defender', 25, 2, 1, 10, 28, 2350, 7.0, 40, 62, 50, 82, 85],
    ['Jordan Ayew', 'GHA', 15, 'Forward', 32, 4, 3, 0, 25, 1600, 6.7, 70, 65, 72, 48, 70],
    ['Alexander Isak', 'SWE', 7, 'Forward', 25, 21, 5, 0, 33, 2750, 8.4, 88, 75, 80, 42, 82],
    ['Taiwo Awoniyi', 'NGA', 16, 'Forward', 27, 7, 3, 0, 25, 1800, 7.0, 78, 65, 72, 40, 82],
    ['Darwin Nunez', 'URU', 3, 'Forward', 25, 11, 4, 0, 30, 2100, 7.3, 83, 65, 76, 45, 88],
    ['Federico Valverde', 'URU', 6, 'Midfielder', 25, 7, 8, 0, 32, 2800, 7.8, 75, 82, 78, 78, 85],
    ['Kai Havertz', 'GER', 2, 'Forward', 25, 13, 7, 0, 35, 2900, 7.6, 80, 78, 77, 65, 80],
    ['Marc Roca', 'ESP', 18, 'Midfielder', 27, 2, 4, 0, 28, 2100, 6.9, 55, 78, 65, 78, 75],
    ['Andrew Robertson', 'SCO', 3, 'Defender', 30, 2, 9, 0, 30, 2600, 7.6, 55, 78, 72, 78, 80],
    ['Scott McTominay', 'SCO', 5, 'Midfielder', 27, 7, 5, 0, 29, 2380, 7.3, 68, 75, 68, 80, 85],
    ['Granit Xhaka', 'SUI', 16, 'Midfielder', 31, 4, 6, 0, 28, 2300, 7.2, 65, 82, 72, 80, 78],
    ['Manuel Akanji', 'SUI', 1, 'Defender', 29, 2, 3, 15, 31, 2730, 7.5, 42, 72, 58, 87, 83],
  ];
  for (const p of players) insertPlayer.run(...p);

  // Insert legends
  const insertLegend = db.prepare(`
    INSERT INTO players (name, nationality_code, club_id, position, age, goals, assists, clean_sheets, matches, minutes, rating, season, is_legend, legend_era, shooting, passing, dribbling, defending, physical)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
  `);

  const legends = [
    ['Cristiano Ronaldo', 'POR', 5, 'Forward', 39, 118, 64, 0, 346, 28920, 9.5, 'Career', '2003-2009, 2021-2022', 96, 82, 90, 55, 92],
    ['Thierry Henry', 'FRA', 2, 'Forward', 47, 226, 108, 0, 369, 32100, 9.4, 'Career', '1999-2007, 2012-2012', 95, 80, 93, 52, 85],
    ['Wayne Rooney', 'ENG', 5, 'Forward', 38, 253, 145, 0, 559, 46200, 9.2, 'Career', '2002-2018', 88, 83, 85, 65, 85],
    ['Steven Gerrard', 'ENG', 3, 'Midfielder', 43, 186, 154, 0, 710, 58900, 9.3, 'Career', '1998-2015', 82, 90, 80, 82, 85],
    ['Frank Lampard', 'ENG', 4, 'Midfielder', 45, 211, 177, 0, 648, 53200, 9.2, 'Career', '2001-2014', 85, 88, 78, 72, 80],
    ['Ryan Giggs', 'WAL', 5, 'Midfielder', 50, 168, 259, 0, 672, 55800, 9.3, 'Career', '1990-2014', 78, 88, 92, 68, 78],
    ['Patrick Vieira', 'FRA', 2, 'Midfielder', 47, 33, 57, 0, 402, 32800, 9.0, 'Career', '1996-2005', 68, 82, 75, 90, 88],
    ['Didier Drogba', 'IVO', 4, 'Forward', 46, 164, 84, 0, 381, 29800, 9.0, 'Career', '2004-2012, 2014-2015', 90, 70, 78, 45, 92],
    ['Dennis Bergkamp', 'NED', 2, 'Forward', 55, 120, 140, 0, 423, 32700, 9.2, 'Career', '1995-2006', 85, 90, 88, 52, 72],
    ['Eric Cantona', 'FRA', 5, 'Forward', 58, 82, 58, 0, 185, 14200, 9.0, 'Career', '1992-1997', 88, 80, 85, 55, 85],
    ['Peter Schmeichel', 'DEN', 5, 'Goalkeeper', 60, 0, 0, 180, 398, 35700, 9.3, 'Career', '1991-1999', 10, 65, 18, 88, 85],
    ['Paul Scholes', 'ENG', 5, 'Midfielder', 49, 107, 85, 0, 676, 54200, 9.2, 'Career', '1993-2013', 82, 90, 80, 75, 72],
    ['Alan Shearer', 'ENG', 7, 'Forward', 54, 260, 91, 0, 559, 45200, 9.4, 'Career', '1992-2006', 93, 65, 70, 45, 90],
    ['Gianfranco Zola', 'ITA', 4, 'Forward', 58, 80, 73, 0, 311, 23400, 9.0, 'Career', '1996-2003', 88, 85, 90, 48, 65],
    ['Robbie Fowler', 'ENG', 3, 'Forward', 49, 183, 80, 0, 369, 29400, 8.9, 'Career', '1993-2007', 90, 70, 78, 42, 78],
    ['Henrik Larsson', 'SWE', 3, 'Forward', 52, 53, 28, 0, 138, 9800, 8.5, 'Career', '2006-2007', 88, 72, 80, 45, 78],
    ['Kanu', 'NGA', 2, 'Forward', 47, 44, 45, 0, 197, 12100, 8.3, 'Career', '1999-2004', 82, 75, 82, 42, 70],
    ['Michael Owen', 'ENG', 3, 'Forward', 44, 158, 54, 0, 326, 23500, 8.8, 'Career', '1996-2004', 88, 68, 85, 42, 80],
    ['Roy Keane', 'IRL', 5, 'Midfielder', 52, 51, 40, 0, 480, 40400, 9.1, 'Career', '1993-2005', 68, 80, 72, 88, 90],
    ['Ashley Cole', 'ENG', 4, 'Defender', 43, 9, 25, 0, 385, 33500, 9.0, 'Career', '1999-2014', 52, 75, 72, 88, 82],
  ];
  for (const l of legends) insertLegend.run(...l);
});

try {
  seed();
  console.log('✅ Database seeded successfully!');
  console.log(`   Nations: ${db.prepare('SELECT COUNT(*) as c FROM nations').get().c}`);
  console.log(`   Clubs: ${db.prepare('SELECT COUNT(*) as c FROM clubs').get().c}`);
  console.log(`   Active Players: ${db.prepare('SELECT COUNT(*) as c FROM players WHERE is_legend = 0').get().c}`);
  console.log(`   Legends: ${db.prepare('SELECT COUNT(*) as c FROM players WHERE is_legend = 1').get().c}`);
} catch (error) {
  console.error('❌ Database seeding failed:', error.message);
  process.exit(1);
} finally {
  db.close();
}
