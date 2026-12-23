// Locations identify approach points on the pedestrian side of each landmark.
function place(id,name,x,z,yaw,fact,area='Main Green',radius=8){
  locations.push({id,name,x,z,yaw,fact,area,radius});
}
const east=-PI/2,west=PI/2;
place('main','Main Green',4.6,0,west,'Also called the College Green, this is Brown’s outdoor living room. Wave near the students tossing a disc on the south lawn to join in. Come back for a concert in April and lanterns in May.');
place('university','University Hall',-26,-0.2,west,'Construction of Brown’s first building began in 1770. University records document the labor of enslaved people, including Pero Paget, who was 62 when he worked here.');
place('sayles','Sayles Hall',20,2.75,east,'On Halloween, students bring pillows to hear an organ concert at midnight. The vast Hutchings-Votey organ has filled this hall with music since 1903.');
place('faunce','Faunce House',-1.9,-49.4,0,'The Stephen Robert ’62 Campus Center is home to the Blue Room café. On a sunny afternoon, its broad steps double as seating for the Main Green.');
place('jcb','John Carter Brown Library',26,73.1,east,'This library holds rare books, maps and manuscripts about the early Americas. It stands at the southern end of the Main Green.');
place('slater','Slater Hall',-77.6,41,east,'Look up at the red brick gables and the two arched porches. This residence hall between the Greens takes its name from benefactor Horatio Nelson Slater.','Quiet Green');
place('salomon','Salomon Center',33,-19.6,-.86,'Behind the brick arches is the De Ciccio Family Auditorium, also known as Salomon 101 or Salomon DECI. During shopping period, try a class here before choosing your courses.');
place('quiet','Quiet Green',-70,0,west,'The Front Green faces Providence and the Van Wickle Gates. Take the walk between University Hall and Manning to get back to the Main Green.','Quiet Green');
place('manning','Manning Hall',-76,-31.4,-1.33,'Look for four Doric columns facing the Quiet Green. The building houses Brown’s admission welcome center.','Quiet Green');
place('gates','Van Wickle Gates',-90.5,-3.8,west,'The center gates open inward for incoming students at Convocation and outward for graduates at Commencement. Take a side gate on ordinary days.','Quiet Green',6);
place('carrie','Carrie Tower',-80,-52,.636,'The clock tower honors Caroline “Carrie” Brown. Look for the words “Love is Strong as Death” near the base and four faces showing noon.','Quiet Green');
place('hay','John Hay Library',-118.4,-35.4,west,'Brown’s special collections live here. Its holdings include manuscripts, artists’ books and a collection on the history of magic.','Prospect Street');
place('rock','The Rock',-121.6,38.4,west,'The John D. Rockefeller, Jr. Library is known as the Rock. On Friday the 13th Brown celebrates its elusive fictional professor, Josiah Carberry.','Prospect Street');
place('amphi','Simmons Quad',149.4,-2.4,2.45,'Behind Sayles Hall, terraced seating forms the Stephen Sondheim Amphitheater. A bronze Marcus Aurelius overlooks the quad.','Simmons Quad',10);
place('arch','Soldiers Arch',207,0.2,east,'This memorial arch links the central campus to Thayer Street. Walk through it, then turn left for the shops.','Simmons Quad');
place('thayer','Thayer Street',240.3,-203.6,.06,'Brown’s neighborhood main street is a meeting spot for shopping, late-night snacks and a stop at the Brown Bookstore.','Thayer Street',12);
place('scili','The SciLi',263.4,-30,0,'The fourteen-story Sciences Library is a concrete landmark near Waterman and Thayer. Try gliding past the upper floors.','Thayer Street');
place('lindemann','The Lindemann',100.6,-178.6,0,'The silver upper volume of the Lindemann Performing Arts Center sits above a glass lobby. Inside, the main hall can transform for different performances.','The Walk');
place('granoff','Granoff Center',137.8,-215.1,east+.045,'The two halves of the Granoff Center for the Creative Arts sit half a floor apart. From the lawn steps, look through the glass into Martinos Auditorium.','The Walk',9);
place('engineering','Engineering Research Center',357,1,-2.18,'Look up at the concrete fins that shade the labs. Opened in 2017, the Engineering Research Center links Barus & Holley with a green on Brook Street.','Giancarlo Plaza',13);
place('pembroke','Pembroke Campus',100.6,-371,0,'Pembroke College, Brown’s former women’s college, merged with Brown in 1971. Today students live, study and gather on this northern part of campus.','Pembroke Campus',17);
place('wriston','Wriston Quad',90,137,east,'When snow falls, students have gathered on this quad for sprawling snowball fights. Head east to find the Ratty.','Wriston Quad',13);
place('ratty','The Ratty',143.4,141.2,-1.76,'The Sharpe Refectory is better known by its student nickname. The Ratty is a familiar stop for long conversations over dining hall meals.','Wriston Quad');
place('jos','Josiah’s',275.6,343,east,'At Jo’s in the Gregorian Quad, order a Spicy With. That’s a spicy chicken sandwich with cheese.','Gregorian Quad');
place('ittleson','Ittleson Quad',435.4,-416.6,-.42,'Look for Indomitable on the athletics side of campus. The ten-foot bear arrived here in 2013.','Athletics',14);
place('bookstore','Brown Bookstore',227.3,-212,.3,'The Brown Bookstore on Thayer Street is a stop for course books, stationery and Brown gear. Check the wardrobe in your journal for Bruno’s latest looks.','Thayer Street',6);
place('nelson','Nelson Fitness Center',472.2,-438,PI,'The Nelson Fitness Center and the Coleman Aquatics Center helped shape Ittleson Quad. Look for the rotunda and for the bear standing guard outside.','Athletics',5.3);
place('meeting','First Baptist Meeting House',-449,-176.5,-1.47,'This white steeple rises at the foot of College Hill. Brown’s graduating seniors have gathered here for the College Ceremony on Commencement day.','North Main Street',10);
place('riverwalk','Providence Riverwalk',-451.2,35.6,.5,'Brown has sponsored WaterFire lightings during Family Weekend. After sunset, bonfires on the river cast reflections across the water.','Downtown Providence',13);
place('memorial','Slavery Memorial',-77.4,-55.2,-1.9,'Martin Puryear’s 2014 memorial stands near University Hall. A broken chain rises from a half-buried dome. Its polished ends reflect the sky.','Quiet Green',9.6);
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
function addBears(){
  const sites=[
    ['Bronze Bruno',33.6,-51.2,-1.35,'By the arch at Faunce House','Brown’s first bear statue arrived in 1927. Its green patina is a familiar sight at the corner of the Main Green.'],
    ['Little Bear Fountain',-72.9,150.8,-1.57,'By the Faculty Club, south of George Street','Look closely at the bear leaning over the bowl. Water once flowed from its nose.'],
    ['Swearer Bear',-15.6,136.6,1.57,'In the Maddock garden, south of George Street','Two human eyes peek from the open mouth of this Maddock garden bear, like a student inside a mascot suit.'],
    ['Indomitable',443.8,-427.9,-.7,'At Ittleson Quad, northeast of Pembroke','At ten feet tall, this bronze bear welcomes visitors to Brown’s athletics complex.']
  ];
  for(let i=0;i<sites.length;i++){
    const [name,x,z,yaw,clue,fact]=sites[i],g=group(campus,x,0,z,yaw);
    const c=['#467768','#756245','#826b48','#8b6248'][i];
    bears.push({id:'bear'+i,x,z,name,clue,fact,yaw,radius:5});
    block(x,z,2.35,2.35,3.2);
    shade(g,0,0,5.3,4.4);
    box(g,'#aaa190',0,.53,0,2.73,1.06,2.48);
    box(g,stone,0,1.06,0,2.9,.17,2.6);
    plane(g,label(name.toUpperCase(),'#e9c473','#483929',61),0,.55,1.25,1.85,.53);
    const a=group(g,0,1.14,0),q=i===3?1.42:i===1?.75:1.09;a.scale.setScalar(q);
    ball(a,c,0,1,0,.64,.91,.63);
    ball(a,c,0,1.79,.28,.52,.52,.5);
    ball(a,c,0,1.67,.74,.33,.26,.32);
    ball(a,'#2b312b',0,1.76,1.01,.159,.1,.085);
    if(i===1)cyl(a,stone,0,.58,1.19,.44,.89,.8,16);
    for(let s of [-1,1]){
      ball(a,c,s*.38,2.14,.24,.165);
      ball(a,iron,s*.22,1.92,.686,.053);
      ball(a,c,s*.41,.39,.32,.32,.4,.53);
      ball(a,c,s*.57,1.01,.47,.23,.69,.23).rotation.x=-.45;
      if(i===2)ball(a,white,s*.11,1.54,.996,.044);
    }
  }
}
