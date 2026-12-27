// Locations identify approach points on the pedestrian side of each landmark.
function place(id,name,x,z,yaw,fact,area='Main Green',radius=8){
  locations.push({id,name,x,z,yaw,fact,area,radius});
}
const east=-PI/2,west=PI/2;
place('main','Main Green',4.6,0,-1.66,'Also called the College Green, this is Brown’s outdoor living room. Wave near the students tossing a disc on the south lawn to join in. Come back for a concert in April and lanterns in May.');
place('university','University Hall',-26,-0.2,west,'Construction of Brown’s first building began in 1770. University records document the labor of enslaved people, including Pero Paget, who was 62 when he worked here.');
place('sayles','Sayles Hall',20,2.75,east,'On Halloween, students bring pillows to hear an organ concert at midnight. The vast Hutchings-Votey organ has filled this hall with music since 1903.');
place('faunce','Faunce House',-1.9,-49.4,-.5,'The Stephen Robert ’62 Campus Center is home to the Blue Room café. On a sunny afternoon, its broad steps double as seating for the Main Green.');
place('jcb','John Carter Brown Library',26,73.1,east,'This library holds rare books, maps and manuscripts about the early Americas. It stands at the southern end of the Main Green.');
place('slater','Slater Hall',-77.6,41,east,'Look up at the red brick gables and the two arched porches. This residence hall between the Greens takes its name from benefactor Horatio Nelson Slater.','Quiet Green');
place('salomon','Salomon Center',33,-19.6,-.86,'Behind the brick arches is the De Ciccio Family Auditorium, also known as Salomon 101 or Salomon DECI. It is the biggest lecture room at Brown, with about 600 seats. Come in and take one.');
place('quiet','Quiet Green',-70,0,west,'The Front Green faces Providence and the Van Wickle Gates. Take the walk between University Hall and Manning to get back to the Main Green.','Quiet Green');
place('manning','Manning Hall',-76,-31.4,-1.33,'Look for four Doric columns facing the Quiet Green. The building houses Brown’s admission welcome center.','Quiet Green');
place('gates','Van Wickle Gates',-90.5,-3.8,west,'The center gates open inward for incoming students at Convocation and outward for graduates at Commencement. Take a side gate on ordinary days.','Quiet Green',6);
place('carrie','Carrie Tower',-80,-52,.636,'The clock tower honors Caroline “Carrie” Brown. Look for the words “Love is Strong as Death” near the base and four faces showing noon.','Quiet Green');
place('hay','John Hay Library',-118.4,-35.4,west,'Brown’s special collections live here. Its holdings include manuscripts, artists’ books and a collection on the history of magic.','Prospect Street');
place('rock','The Rock',-119.3,38.4,west,'The John D. Rockefeller, Jr. Library is known as the Rock. On Friday the 13th Brown celebrates its elusive fictional professor, Josiah Carberry.','Prospect Street');
place('amphi','Simmons Quad',150.4,7.4,west,'Behind Sayles Hall, rows of granite and grass curve round the stage of the Stephen Sondheim Amphitheater, which opened in 2025. A bronze Marcus Aurelius looks down on it.','Simmons Quad',10);
place('arch','Soldiers Arch',207,0.2,east,'This memorial arch links the central campus to Thayer Street. Walk through it, then turn left for the shops.','Simmons Quad');
place('thayer','Thayer Street',240.3,-203.6,.06,'Brown’s neighborhood main street is a meeting spot for shopping, late-night snacks and a stop at the Brown Bookstore.','Thayer Street',12);
place('scili','The SciLi',263.4,-30,0,'The fourteen-story Sciences Library is a concrete landmark near Waterman and Thayer. The U-FLi Center, for undocumented, first-generation and low-income students, is on the fifth floor.','Thayer Street');
place('lindemann','The Lindemann',134.4,-207.5,1.2,'A cube of fluted aluminum stands on a floor of glass, and the lobby of the Lindemann Performing Arts Center hangs out over its entrance on The Walk. Take the long stair up to the doors. Inside, the main hall can transform for different performances.','The Walk');
place('recital','Grant Recital Hall',534.6,203.3,-.07,'Brown’s chamber music hall has 133 seats behind Orwig, in a stable range of 1845 that reopened after a renovation in 2007. Go in: a concert grand is waiting for Bruno.','Hope Street');
place('granoff','Granoff Center',137.8,-215.1,east+.045,'The two halves of the Granoff Center for the Creative Arts sit half a floor apart. From the lawn steps, look through the glass into Martinos Auditorium.','The Walk',9);
place('bcsc','Brown Center for Students of Color',22.1,-102.6,.83,'Partridge Hall is the home of the BCSC. It opened in 1976 as the Third World Center, moved here in 1986 after student protests the year before, and took its present name in 2014.','Brown Street');
place('engineering','Engineering Research Center',357,1,-2.18,'Look up at the concrete fins that shade the labs. Opened in 2017, the Engineering Research Center links Barus & Holley with a green on Brook Street. The steel loop on the lawn is Infinite Possibility, a Möbius strip by students that marks noon.','Giancarlo Plaza',13);
place('pembroke','Pembroke Campus',100.6,-371,0,'Pembroke College, Brown’s former women’s college, merged with Brown in 1971. Today students live, study and gather on this northern part of campus.','Pembroke Campus',17);
place('wriston','Wriston Quad',90,137,east,'When snow falls, students have gathered on this quad for sprawling snowball fights. Head east to find the Ratty.','Wriston Quad',13);
place('ratty','The Ratty',143.4,141.2,-1.76,'The Sharpe Refectory is better known by its student nickname. The Ratty is a familiar stop for long conversations over dining hall meals.','Wriston Quad');
place('jos','Josiah’s',275.6,343,east,'At Jo’s in the Gregorian Quad, order a Spicy With. That’s a spicy chicken sandwich with cheese.','Gregorian Quad');
place('ittleson','Ittleson Quad',435.4,-416.6,-.62,'Look for Indomitable on the athletics side of campus. The ten-foot bear arrived here in 2013.','Athletics',14);
place('bookstore','Brown Bookstore',227.3,-212,.3,'The Brown Bookstore on Thayer Street is a stop for course books, stationery and Brown gear. Check the wardrobe in your journal for Bruno’s latest looks.','Thayer Street',6);
place('stadium','Brown Stadium',576.8,-594.2,west,'The football field is a mile from the Main Green, on Elmgrove Avenue, so it isn’t on this map. Hop on the shuttle here to visit Richard Gouse Field. The stadium opened in 1925 and seats 20,000.','Athletics',5);
place('soccer','Stevenson-Pincince Field',679.2,-545.6,.305,'Brown soccer and lacrosse play here, under the glass of the Center for Lacrosse and Soccer. A ball waits on the center spot. Run into it to kick it, and see if you can score.','Athletics',14);
place('nelson','Nelson Fitness Center',472.2,-438,PI,'The Nelson Fitness Center and the Coleman Aquatics Center helped shape Ittleson Quad. Look for the white cupola with a gold dome, saved from the old Marvel Gymnasium, and for the bear standing guard outside.','Athletics',5.3);
place('meeting','First Baptist Meeting House',-449,-176.5,-1.47,'This white steeple rises at the foot of College Hill. Brown’s graduating seniors have gathered here for the College Ceremony on Commencement day.','North Main Street',10);
place('riverwalk','Providence Riverwalk',-450.6,32,.5,'Brown has sponsored WaterFire lightings during Family Weekend. After sunset, bonfires on the river cast reflections across the water.','Downtown Providence',13);
place('memorial','Slavery Memorial',-77.4,-55.2,-2.15,'Martin Puryear’s 2014 memorial stands near University Hall. A broken chain rises from a half-buried dome. Its polished ends reflect the sky.','Quiet Green',9.6);
place('ladd','Ladd Observatory',471,-1380,0,'At Hope Street and Doyle Avenue, Brown has welcomed the public to its observatory since 1891. Come inside for a simulated Tuesday night of astronomy.','Hope Street',8.6);
// Down the hill, the Rhode Island School of Design. Sources: risd.edu, risdmuseum.org, SAH Archipedia, Buildings of New England.
const risdPlaces=new Set(['museum','waterman','collegebuilding','markethouse','risdbeach','fleet']);
place('museum','RISD Museum',-400.6,-40.6,-2.5,'The Rhode Island School of Design and this museum were founded together in 1877. Rafael Moneo’s Chace Center opened on North Main Street in 2008. There is another door up the hill at 224 Benefit Street.','North Main Street',7);
place('waterman','Waterman Building',-389.15,-134.55,-2.95,'RISD’s first purpose-built home opened in 1893, and for a time held the whole school and its museum. The Edna Lawrence Nature Lab is inside, with shells, skeletons and butterflies to draw from.','Waterman Street',7);
place('collegebuilding','College Building',-355.6,.2,-.3,'This 1936 hall climbs College Street in steps, like the hill. The gable at the bottom keeps the wall of the Franklin House, a hotel of 1823. RISD’s library was here for almost 70 years.','College Street',7);
place('markethouse','Market House',-429.4,-8.2,-2.56,'Joseph Brown drew the plans for this market in 1773, and farmers sold below while the city met upstairs. It has belonged to RISD since 1948.','Market Square',8);
place('risdbeach','RISD Beach',-318.6,-160.6,.55,'No sand, no sea. RISD students have called this slope the Beach since the 1980s. Come by to see what they have hung up, stacked or left standing on the grass.','RISD Quad',11);
place('fleet','Fleet Library',-512.7,45,.68,'RISD’s library has more than 150,000 books in the banking hall of the old Rhode Island Hospital Trust Company, built in 1919. Students live in the towers above.','Downtown Providence',8);
const placeById=id=>locations.find(p=>p.id===id);
