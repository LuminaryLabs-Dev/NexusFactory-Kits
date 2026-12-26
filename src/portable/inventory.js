// Rows: slug, width, height, depth (cm), then the ordered construction.
export const helpers=`Panel 90 2 60 panel
Frame 70 90 5 frame
Beam 5 80 5 pole
Shell 30 35 30 bin
Shelf 60 35 34 shelves:2
Base 60 6 45 base
Stand 35 70 35 stand
Tray 34 8 25 tray
Foot 6 5 6 feet
Handle 15 8 3 carry
Hinge 4 8 4 pipe
Knob 4 4 4 knob
Rim 16 3 16 ring
Cushion 46 12 42 pillow
Woven-panel 52 58 2 fabric
Door-frame 86 170 6 doors:2
Cabinet-body 75 85 47 cabinet
Tapered-container 25 29 25 tub
Leg-set 72 72 53 legs
Shelf-grid 30 15 30 grid:3`
export const families=[
["Home and interiors", "Furniture", 65, `Dining-chair 46 86 51 seat slatted:4
Captains-chair 58 92 55 seat back arms pad
Rocking-chair 62 105 95 seat slatted:6 arms rocker
Reading-chair 78 92 80 seat back upholstery pad
Office-chair 64 108 65 wheelbase chair back pad arms
Shop-stool 38 59 38 seat
Drum-stool 40 45 40 cylinder lid
Vanity-stool 49 49 36 seat pad
Piano-bench 83 51 39 seat pad grip@28,4,7,0,46,52
Park-bench 160 85 59 seat slatted:9 arms
Picnic-bench 178 44 37 trestle plank:3
Entry-bench 102 46 37 legs top lower
Window-seat 136 49 48 cabinet doors:3 top
Sofa 202 87 92 sofa:3 feet@92,10,93
Loveseat 155 85 85 sofa:2
Chaise-longue 74 76 160 seat pad back
Ottoman 68 45 56 pillow@100,43,98,0,30 cylinder@87,36,86 feet@53,11,51,0,-5
Beanbag 81 77 81 pillow seam
Pouf 54 38 54 cylinder@92,70,92 pillow@100,28,100,0,63 ripple:5@100,53,100,0,9
Futon 191 77 91 seat pad slatted:7
Dining-table 151 75 91 legs apron top
Coffee-table 110 40 62 sled top lower
Side-table 55 58 55 legs roundtop
Cafe-table 74 76 74 pedestal roundtop
Conference-table 245 75 115 trestle top
Patio-table 125 74 79 legs plank:6 panel@87,7,91,0,85
Writing-desk 122 76 60 legs top desk:3
Secretary-desk 110 138 59 legs top desk:2 hutch
Standing-desk 130 112 60 sled top
Drafting-table 120 98 76 trestle top panel@99,7,5,0,97,45,1
Console-table 119 77 33 legs top cross
Sewing-table 99 72 54 sled top desk:4
Workbench 161 92 67 legs apron lower plank:5
Nightstand 49 58 43 cabinet drawers:2 feet
Dresser 103 93 49 cabinet drawers:4 top feet
Armoire 110 194 61 cabinet doors:2 top feet
Bookcase 85 179 31 cabinet shelves:5
China-cabinet 97 182 40 cabinet glass:2 feet
Buffet 160 82 50 cabinet doors:4 top
Headboard 163 112 8 frame divider:7
Twin-bed 99 92 198 bed:1
Canopy-bed 165 213 208 bed:2 canopy
Daybed 190 83 94 bed:3 arms
Platform-bed 158 73 200 bed:2 feet@92,16,91
Crib 134 100 73 bed:1 slatted:10 arms
Bunk-bed 102 173 202 bed:1 canopy panel@98,18,97,0,127,0,3 rung:5@19,126,5,36,4,47
Changing-table 96 92 62 legs top lower hutch
Utility-cart 76 88 45 legs lower top caster
Tea-trolley 73 79 46 sled plank:4 lower caster panel@87,7,93,0,85
Room-divider 126 175 5 frame divider:3 fabric
Coat-tree 62 180 61 stand rail hooks:4
Garment-stand 110 164 48 rack:6 caster base
Ladder-stool 41 61 51 sled lower top panel@95,6,41,0,56,31
Footrest 54 28 37 sled@80,42,76 chair@98,10,88,0,39 pillow@100,21,96,0,44
Shoe-bench 93 50 38 cabinet shelves:1 divider:2
Telephone-table 61 66 40 legs top lower desk:1@36,26,74,24,63,0
Plant-stand 34 67 34 pedestal top
Lectern 58 113 47 column top base
Music-stand 49 135 45 stand board@100,57,6,0,60,0 panel@100,4,17,0,59,6,1
Bar-stool 41 96 42 wheelbase roundseat back
Garden-stool 46 52 46 tub lid bands:3
Massage-table 72 81 182 legs top cross apron
Game-table 98 76 98 legs apron top checker:8@79,2,79,0,97
Hammock-stand 260 115 92 base@75,7,92 crescent@100,88,10,0,5
Salon-chair 61 100 66 wheelbase chair upholstery pad`],
["Home and interiors", "Storage and organization", 45, `Tool-cabinet 80 90 49 cabinet drawers:6 caster
Media-console 149 52 41 cabinet shelves:1 divider:1 feet
Cubby-unit 120 120 36 cabinet shelves:3 divider:3
Shoe-rack 72 64 33 cabinet shelves:3
Pantry 81 192 61 cabinet doors:1
Wall-cupboard 80 71 32 cabinet doors:2
Glass-display-case 55 152 45 cabinet glass:1
Filing-cabinet 42 103 55 cabinet drawers:3
Locker 38 180 48 cabinet doors:1 vents:3@58,14,5,0,72,51
Storage-chest 86 57 54 chest wrap@70,93,105
Toy-box 71 47 43 chest
Packing-crate 49 39 35 crate:4
Milk-crate 33 28 33 crate:5 grid:2
Stacking-bin 41 28 33 tray cover@105,10,105,0,73
Lidded-basket 38 35 38 bin knit:6@109,80,109,0,7 lid
Wire-basket 40 30 32 crate:7 bail
Wicker-hamper 47 62 42 bin knit:10@109,84,109,0,6 sidehandles
Hatbox 38 24 38 cylinder lid band
Sewing-box 29 18 20 chest carry
Tackle-box 40 22 23 chest carry grip
Toolbox 53 24 25 chest carry wrap@79,94,106
Lockbox 35 19 28 machine door dial@22,21,15,0,77,46
Jewelry-box 24 13 17 cabinet drawers:2 cover
Trinket-dish 16 3 14 dish ringfoot
Umbrella-stand 24 54 24 bin bands:2
Magazine-rack 38 39 23 crate:3 divider:1
Wine-rack 52 47 30 cabinet lattice:4@93,89,87,0,5
Spice-rack 42 39 13 cabinet shelves:2 rail
Peg-rail 71 9 9 rail hooks:6
Key-station 28 22 6 board hooks:4@86,24,16,0,32,10
Hanger 43 20 2 crescent@100,46,5,0,0 rail@109,7,6,0,41 hoop@14,24,5,0,44
Scarf-ring 19 26 2 hoop carry
Hat-rack 69 28 18 rack:4
Kennel-gear-bin 54 37 40 tray grip@44,9,10,0,32,50
Desk-organizer 32 17 17 tray divider:3
Cutlery-tray 29 5 43 tray divider:4
Drawer-grid 37 10 37 tray grid:4
Letter-tray 26 6 35 tray
Cable-box 38 14 16 cabinet cover slots:2@72,4,42,0,104
Coin-bank 14 17 12 cylinder slots:1
Underbed-bin 76 16 48 tray cover@105,10,105,0,72 caster
Wardrobe-organizer 42 113 40 cabinet shelves:4 tabs:2
Ticket-box 24 15 18 chest panel@44,3,8,0,89,0,1
Watch-case 33 12 22 tray grid:3 pillow@76,37,70,0,37
Receipt-spike 8 17 8 base shaft bit`],
["Home and interiors", "Lighting", 35, `Table-lamp 34 56 34 stand light shade
Floor-lamp 43 161 43 stand light cone
Task-lamp 29 50 42 joint light cone
Reading-light 20 43 32 joint light shade
Pendant-lamp 41 90 41 pendant cone light
Paper-lantern 36 52 36 cylinder@80,70,80,0,20,0,2 ripple:8@89,63,89,0,23 pendant
Chandelier 68 82 68 pendant fan:6 orbs@145,25,19,0,74,0,2 light
Ceiling-fan-light 121 45 121 pendant fan:4 light
Flush-light 44 12 44 globe lid
Ceiling-spot 15 22 15 pendant light
Vanity-light 69 15 14 barlight:4 panel@100,39,12,0,60,-25
Strip-light 110 6 7 barlight:9 rounded@96,18,29,0,57,11,2
Picture-light 55 12 16 barlight:2 panel@67,9,37,0,75,-39
Wall-sconce 24 37 26 wallmount light shade pole@12,24,12,0,46
Porch-lamp 22 41 29 wallmount globe double@71,83,9,0,14 cone@95,25,91,0,87
Storm-lantern 19 39 19 base cylinder@75,65,75,0,11,0,2 double@86,72,14,0,6 cone@92,20,92,0,77 bail@106,89,11,0,42
Camping-lantern 16 26 16 motor globe carry
Wire-pendant 25 68 25 pendant light cage:7
Desk-light-bar 47 39 24 joint barlight:5@100,13,26,0,80
Garden-lantern 23 71 23 stand light cone@82,18,84,0,89 double@60,36,5,0,57
Bollard-light 17 81 17 column light lid@58,7,58,0,90
Globe-lamp 27 35 27 base globe pole@34,21,34,0,9
Nightlight 9 12 7 globe wallmount@48,52,16,0,28,-37
Lava-lamp 13 39 13 cylinder@55,21,56 rounded@63,68,62,0,12,0,3 cone@53,24,54,0,71
Tea-light 4 3 4 pot candle
Taper-candle 3 23 3 candle
Candlestick 10 26 10 stand candle@26,54,26,0,76
Votive 8 9 8 bin candle
Oil-lamp 12 24 12 bulb neck candle@19,50,19,0,91
Flashlight 5 18 5 column neck lid
Headlamp 19 7 18 ring lens
Spotlight 21 26 15 machine lens feet
Stage-light 35 42 40 machine lens vents:7 carry
Traffic-wand 4 44 4 tool@42,42,42 cylinder@32,61,32,0,41,0,3
Solar-path-light 12 39 12 shaft globe@57,22,57,0,68 cone@75,13,75,0,88`],
["Home and interiors", "Household textiles", 25, `Throw-pillow 46 45 17 pillow bow@36,36,20,0,29,46
Bolster 19 19 60 roll
Floor-cushion 59 15 59 panel@97,60,94,0,0,0,3 quilt:3
Mattress 154 27 202 fabric quilt:5
Duvet 195 14 216 quilt:4 tuck
Patchwork-blanket 141 6 174 fabric quilt:6
Woven-throw 112 3 148 fabric fringe
Folded-sheet 45 9 37 fabric tuck
Bedspread 199 9 210 fabric quilt:7 fringe
Neck-pillow 31 11 33 rim@100,59,100 rim@96,33,97,0,36,0,2
Drape 140 220 10 folds:9 tabs:7
Valance 159 39 6 folds:7 fringe@83,26,9,0,-12
Curtain-tie 32 12 4 bow
Roller-blind 90 140 6 fabric rail
Wall-tapestry 83 112 3 fabric fringe tabs:5
Bath-towel 69 122 2 fabric stripe
Hand-towel 40 64 3 fabric tabs:1
Rolled-towel 17 17 53 roll straps
Bath-mat 80 3 54 fabric ribs:9@94,12,96,0,91,0,3 panel@89,7,92,0,96,0,3
Doormat 73 3 41 fabric grid:9
Table-runner 37 2 149 fabric stripe fringe
Placemat 44 1 31 fabric
Cloth-napkin 24 3 21 fabric fold
Oven-mitt 17 30 5 glove:1
Pot-holder 21 20 2 panel@100,97,30,0,0,0,3 grid:4@99,95,14,0,0,13 tabs:1`],
["Home and interiors", "Decorative objects", 30, `Portrait-frame 23 32 3 frame portrait
Mantel-clock 31 28 11 clock base arch
Wall-clock 31 31 5 clock
Alarm-clock 13 15 7 clock bells double@62,19,26,0,-5
Sunburst-mirror 74 74 5 star:16 mirror@66,65,16,0,18,6
Wall-mirror 62 89 5 frame mirror@91,89,83,0,6
Vase 17 30 17 bulb neck
Bud-vase 9 18 9 column neck
Flower-arrangement 34 43 31 jug flowers:5
Terrarium 30 34 30 pot flowers:3 globe@89,86,90,0,16
Decorative-urn 25 42 25 bulb sidehandles neck ringfoot
Trophy 18 30 13 dish sidehandles stem
Snow-globe 13 16 13 globe cylinder@65,24,65
Paperweight 10 7 8 bulb ringfoot
Wall-star 27 26 5 star:7
Wreath 40 40 9 hoop bow@53,31,36,0,5,12
Bell 14 18 14 shade finial
Wind-chime 20 48 20 cage:5 carry
Obelisk 9 36 9 column prism@52,28,52,0,85 base
Ceramic-cat 17 26 15 animal tail
Sculpted-leaf 14 26 5 leaf base
Framed-print 55 75 4 frame board
Miniature-house 20 23 17 house roof
Bookend 13 19 10 base arch
Hourglass 11 25 11 base lid cylinder@20,65,20,0,12,0,2 cone@63,40,63,0,12 prism@65,40,65,0,55
Incense-holder 11 17 11 dish shaft@7,92,7,0,11
Bunting 105 26 2 rail tabs:8@94,61,12,0,9
Decorative-fan 42 35 6 star:11 shaft@11,55,9,0,-5
Ribbon-rosette 13 19 4 star:12 disc@52,50,16,0,25,8 bow@67,37,17,0,-5
Crystal-ornament 7 12 7 teardrop gem@16,22,17,0,89`],
["Kitchen and dining", "Cookware and bakeware", 35, `Stockpot 34 28 27 pot sauce sidehandles
Saucepan 37 15 20 pan sauce
Skillet 46 6 28 pan
Wok 48 14 31 pan sidehandles
Dutch-oven 35 20 27 pot sauce sidehandles ringfoot
Braising-pan 42 10 32 pot sidehandles
Milk-pan 27 10 17 pan spout
Grill-pan 44 6 26 pan grate:7@48,10,49,0,13
Crepe-pan 43 3 27 pan ringfoot
Double-boiler 31 24 24 pot sidehandles pot@94,43,94,0,72 sauce@95,15,96,0,111
Steam-basket 24 11 24 pot grate:9@54,9,56,0,12 bail
Pressure-cooker 43 24 25 pot sauce sidehandles finial
Tea-kettle 23 23 19 pot spout bail sauce
Coffee-percolator 21 27 13 bin loop spout lid finial
Moka-pot 19 21 12 column spout loop@28,56,10,32,24 lid@48,9,48,0,87 bevel@72,45,68,0,49
Tagine 33 28 33 pot prism@96,77,96,0,76 cylinder@16,11,16,0,146,0,1
Casserole 36 13 22 tray sidehandles cover@103,14,104,0,74
Roasting-pan 41 9 31 tray sidehandles grate:8
Lasagna-dish 32 7 23 tray sidehandles
Loaf-tin 24 8 12 tray wrap@87,76,103
Sheet-pan 44 3 30 tray rail
Pizza-pan 34 2 34 pot
Springform-tin 22 8 22 bin band grip
Pie-plate 25 5 25 dish rim@105,17,106,0,86,0,2 double@123,16,34,0,80
Bundt-pan 25 11 25 pot neck
Muffin-tin 38 5 26 tray mould:6@91,76,87,0,4
Baguette-mould 39 4 25 base mould:3@97,35,92,0,11
Ramekin 10 6 10 bin ripple:5@106,67,106,0,17 ringfoot
Terrine 29 12 12 tray cover@101,12,104,0,73 knob@22,18,22,0,84
Candy-mould 24 3 14 tray grid:6
Fondue-pot 28 24 23 pot sidehandles base ringfoot
Baking-stone 35 2 35 roundtop
Griddle 49 4 30 base grate:12 sidehandles@121,20,13,0,8
Rice-steamer 24 24 24 cylinder bands:4 sauce@97,21,97,0,99
Popcorn-pot 42 21 25 pan sauce knob@22,13,19,0,94`],
["Kitchen and dining", "Food preparation tools", 45, `Chefs-knife 6 34 2 tool blade
Bread-knife 4 38 2 tool blade teeth:9
Cleaver 10 31 3 tool spade
Paring-knife 3 19 2 tool blade@29,31,7,9,68
Knife-block 17 24 18 panel slots:5
Sharpening-steel 4 39 4 tool bit
Kitchen-shears 8 21 2 scissors
Cutting-board 35 2 25 panel grip
Rolling-pin 7 46 7 cylinder@60,70,60,0,13 pole@19,99,19,0,0,0,1
Pastry-brush 4 21 2 tool brush:6
Balloon-whisk 8 31 8 tool whisk:5
Flat-whisk 7 29 3 shaft whisk:3
Spatula 8 31 3 shaft spade
Slotted-turner 8 35 4 tool spade ridges:4@55,19,4,0,70,8,1
Carving-fork 4 29 3 tool fork:2
Pasta-server 8 32 7 shaft spoon prongs:6@85,22,8,0,88
Ladle 10 33 8 tool spoon
Skimmer 14 37 4 shaft circle spokes:8@80,48,9,0,56
Potato-masher 10 27 7 tool jaw rail@63,6,13,0,96
Tongs 7 32 5 grips jaw
Vegetable-peeler 7 18 2 tool jaw rail@66,8,7,0,87
Box-grater 12 24 9 bevel vents:8@71,64,25,0,15,38 carry
Cheese-slicer 8 23 2 tool spade panel@57,5,5,0,77,8,1
Garlic-press 5 18 4 grips jaw cylinder@58,28,50,0,75
Citrus-reamer 6 16 6 tool cone
Melon-baller 3 17 3 wand spoon
Apple-corer 3 21 3 tool circle
Pizza-wheel 9 23 3 tool disc@81,60,11,0,53 dial@11,10,5,0,77,6
Bottle-opener 4 16 2 shaft circle
Corkscrew 10 15 3 helix:7 hammer
Nutcracker 6 17 2 grips circle
Mortar 14 9 14 dish ringfoot rim@106,19,106,0,84,0,1
Pestle 5 16 5 wand light
Colander 32 14 25 dish sidehandles ringfoot pips:6@51,9,6,0,42,40
Flour-sifter 17 15 12 bin loop grate:8@65,6,65,0,10
Mesh-strainer 32 7 18 pot loop grate:12@55,12,56,0,11
Mixing-bowl 26 15 26 tub ringfoot sidehandles@121,17,9,0,73
Salad-spinner 27 19 27 bin lid knob ripple:6@102,76,101,0,9
Measuring-cup 15 12 11 bin loop wave:4@27,49,9,0,22,48
Measuring-spoon-set 6 15 4 shaft spoon spoon@62,32,28,0,64,6 spoon@47,23,14,0,69,16
Pastry-cutter 12 12 5 crescent@71,58,13,0,15 panel@81,23,31,0,65 prongs:5@85,22,14,0,0 rail@88,6,12,0,16,0,2
Piping-bag 12 30 9 prism@74,93,74 nozzle@10,16,10,0,91
Egg-slicer 11 4 14 tray grate:9 cover@100,6,100,0,72
Ice-cube-tray 26 4 12 tray grid:5
Funnel 12 15 12 dish pipe@16,69,16,0,-64`],
["Kitchen and dining", "Tableware and serving", 45, `Dinner-plate 27 3 27 dish ringfoot rim@95,13,95,0,87,0,2
Charger 33 2 33 roundtop ring@102,15,103,0,84,0,2
Soup-bowl 17 9 17 dish ripple:2@84,19,84,0,46
Rice-bowl 13 7 13 dish band
Salad-bowl 29 13 29 fluted ringfoot@57,14,57,0,-11
Fruit-bowl 30 17 30 dish stem@82,35,83,0,-29 fruits:4@91,47,65,0,69
Gravy-boat 21 11 9 jug spout ringfoot
Serving-platter 39 4 24 pot ringfoot sidehandles@116,46,11,0,38
Butter-dish 18 9 11 base bevel@89,73,82,0,11,0,3 knob@15,23,16,0,82
Cake-stand 32 14 32 pedestal roundtop band
Serving-tray 46 5 31 tray grip@76,24,19,0,27,53 sidehandles
Bread-basket 29 10 18 crate:6
Egg-cup 5 7 5 tub pedestal@71,51,71,0,-44
Sauce-boat 15 9 8 dish loop spout
Teapot 26 16 16 bulb spout loop neck lid knob
Teacup 12 7 10 dish loop ringfoot
Mug 13 11 9 bin loop
Travel-tumbler 9 20 9 tub lid band
Coffee-carafe 19 22 13 bulb neck loop lid
Water-pitcher 20 25 14 jug
Decanter 14 26 14 bulb neck finial
Carafe 11 24 11 column neck ringfoot
Goblet 10 17 10 tub stem band
Wine-glass 9 22 9 pot stem
Champagne-flute 7 24 7 bin stem
Cocktail-glass 12 16 12 dish stem ringfoot
Beer-stein 14 17 10 bin loop bands:2
Shot-glass 5 6 5 tub base@76,21,76,0,-16,0,2
Water-glass 8 13 8 bin
Sugar-bowl 14 12 12 pot sauce
Creamer 12 9 8 jug spout
Salt-shaker 5 10 5 bottle band
Pepper-mill 6 22 6 column globe@59,31,58,0,83 finial@13,8,13,0,110
Napkin-ring 5 4 5 bin ripple:2@105,76,105,0,13
Napkin-holder 16 11 6 tray divider:1
Coaster 10 1 10 roundtop lid
Place-card 9 6 4 board base
Dinner-fork 3 21 2 shaft fork:4
Butter-knife 2 19 1 shaft blade
Soup-spoon 5 19 3 shaft spoon
Dessert-fork 3 17 2 shaft fork:3
Serving-spoon 6 28 3 wand spoon band@53,5,56,0,15
Chopstick-pair 3 24 1 grips
Cloche 31 19 31 base bulb@92,72,90,0,6 finial@17,13,17,0,74
Cruet-set 18 16 9 tray carry bottle@38,98,70,-20,5 bottle@38,98,70,20,5,0,2`],
["Kitchen and dining", "Kitchen appliances", 35, `Toaster 29 20 17 machine slots:2 dial@32,21,14,0,27,47
Toaster-oven 46 29 35 machine door dials:3 feet
Microwave 50 30 41 machine door display buttons:4
Range 76 95 66 machine door dials:5 slots:4
Cooktop 61 6 53 machine ring@35,6,35,22,97,21,2 ring@35,6,35,-22,97,21,2 ring@35,6,35,22,97,-21,2 ring@35,6,35,-22,97,-21,2 dials:4
Oven 60 60 57 machine door display dials:2
Range-hood 81 41 47 base bevel@96,52,91,0,12 buttons:3
Refrigerator 89 180 72 cabinet doors:2 display feet
Chest-freezer 110 86 65 chest vents:3 feet
Dishwasher 60 86 61 machine door buttons:5
Mini-fridge 47 82 48 machine grip@48,7,17,0,77,46 feet
Wine-cooler 49 83 55 cabinet glass:1 shelves:6 vents:2@84,11,5,0,6,50
Electric-kettle 24 26 19 cylinder loop spout lid base
Blender 19 42 19 motor pitcher lid@87,8,87,0,120
Immersion-blender 7 39 7 wand cone@63,18,64,0,74
Stand-mixer 23 37 36 press cup whisk:4
Hand-mixer 19 27 11 machine carry whisk:2@48,86,25,0,-81
Food-processor 27 40 25 motor tub lid nozzle
Juicer 24 41 29 motor neck@51,55,52,0,51 nozzle@26,22,26,0,104 tap@27,25,55,0,32,51
Coffee-grinder 13 23 13 motor neck@64,44,66,0,51 lid@82,8,82,0,94
Espresso-machine 32 37 39 press cup dials:2@55,11,8,0,82,30
Drip-brewer 21 36 28 press cup
Coffee-pod-machine 14 30 33 press dial@16,14,9,21,80,30 base
Slow-cooker 36 26 26 motor pot sauce sidehandles
Rice-cooker 28 25 28 motor pot lid carry
Air-fryer 30 34 33 machine display grip@63,7,17,0,48,45 feet
Bread-machine 28 33 39 machine cover display
Waffle-iron 23 12 29 base grid:6 cover@105,22,104,0,74 grip@69,12,21,0,75,58
Sandwich-press 32 15 29 base grate:9 cover@100,19,103,0,40 grip@43,12,24,0,44,59
Electric-grill 49 13 33 base grate:14 dials:2@81,9,15,0,3,52
Ice-cream-maker 24 31 24 motor bin@91,58,91,0,51 lid@94,14,94,0,107
Soda-maker 16 43 24 press bottle@33,52,39,21,10
Water-dispenser 32 101 36 machine tap@18,26,36,0,47,52 buttons:2
Kitchen-scale 18 5 23 machine roundtop display
Egg-cooker 19 18 19 motor globe carry@64,22,13,0,86`],
["Kitchen and dining", "Food and beverage packaging", 40, `Milk-carton 8 24 8 fold label panel@96,9,14,0,88,0,2
Cereal-box 21 31 7 paper label@65,47,8,0,29,43
Pasta-box 10 29 5 paper seal@41,27,9,0,53,42
Tea-box 14 9 9 paper cover
Pizza-box 36 5 36 paper flap@94,25,8,0,72,44
Ice-cream-carton 12 13 12 tub lid label@43,34,8,0,26,41
Egg-carton 32 8 12 tray mould:6@90,63,83,0,3 cover@101,21,102,0,73
Butter-wrapper 12 5 6 parcel label
Candy-bar 5 16 1 parcel
Granola-pouch 16 24 7 fold seal panel@88,11,16,0,88
Chip-bag 18 29 8 fold stripe panel@94,11,13,0,89,0,1
Coffee-bag 13 23 8 fold tuck label panel@98,16,15,0,82
Flour-sack 18 26 11 drawstring label@55,26,5,0,31,38
Bread-bag 12 32 12 drawstring seal@21,21,6,0,44,37
Yogurt-cup 8 9 8 tub lid
Popcorn-carton 16 21 12 tray ridges:5@86,51,8,0,5,46
Takeout-box 13 12 11 fold bail
Takeout-cup 9 14 9 tub lid seal
Drink-can 7 12 7 cylinder lid label ringfoot
Food-tin 8 11 8 cylinder bands:4 lid
Sardine-tin 11 3 7 tray cover@101,13,103,0,71 seal
Jam-jar 8 11 8 cylinder lid label
Honey-jar 9 13 9 bulb lid@74,18,72,0,70 label
Pickle-jar 11 18 11 cylinder neck@60,13,60,0,96 lid@75,8,75,0,107 label
Spice-jar 5 11 5 bottle lid@51,16,51,0,90
Hot-sauce-bottle 5 19 5 bottle nozzle label
Ketchup-bottle 8 23 6 flask nozzle
Cooking-oil-bottle 10 29 10 bottle loop label
Water-bottle 7 24 7 bottle bands:5@90,44,90,0,7
Soda-bottle 9 29 9 bottle seal@43,28,10,0,28,43
Wine-bottle 8 32 8 bottle neck label
Juice-jug 14 24 11 bottle loop
Syrup-flask 12 21 6 flask label@52,29,5,0,30,30
Tea-caddy 11 15 11 cylinder lid knob
Chocolate-tin 20 6 15 chest seal
Snack-tube 8 26 8 cylinder bands:2 label
Squeeze-pouch 9 16 5 fold nozzle@28,35,32,0,82
Lunch-bag 16 22 11 fold carry panel@92,13,12,0,84
Six-pack 20 14 13 tray bottle@27,129,34,-29,5,-18 bottle@27,129,34,0,5,-18 bottle@27,129,34,29,5,-18 bottle@27,129,34,-29,5,18 bottle@27,129,34,0,5,18 bottle@27,129,34,29,5,18
Gift-hamper 43 31 29 crate:4 bow@44,51,16,0,36,48`],
["Personal and travel", "Clothing and footwear", 55, `Polo-shirt 78 71 9 shirt:3 collar buttonsline:3
Crew-tee 84 70 8 shirt:2
Hoodie 96 81 19 shirt:9 hood pockets:1@48,28,12,0,9,24
Sweatshirt 91 69 11 shirt:8
Dress-shirt 89 73 12 shirt:9 collar buttonsline:7
Blazer 90 75 16 shirt:8 collar pockets:2@47,19,8,0,14,23 buttonsline:2
Raincoat 92 108 21 shirt:9 hood belt
Denim-jacket 90 65 15 shirt:8 collar buttonsline:5 belt
Puffer-jacket 97 76 23 shirt:9 hood ribs:5@67,71,48,0,4,0,3
Utility-vest 67 67 13 shirt:1 pockets:4@63,30,12,0,16,25
Cardigan 92 74 16 shirt:8 buttonsline:5
Wrap-robe 96 116 12 shirt:7 collar belt
Tunic 82 92 11 shirt:5 collar
Nightgown 82 118 11 shirt:3 skirt
Sundress 70 116 14 shirt:1 skirt@91,60,67,0,-52 bow@29,15,13,0,4,25
Pinafore 66 94 10 skirt hood@44,24,18,0,67 tabs:2@58,36,12,0,81
Apron 68 97 6 fabric carry pockets:1
Pleated-skirt 72 59 19 skirt folds:7@98,76,53,0,1,9
Pencil-skirt 48 62 14 skirt
Kilt 58 63 16 skirt flap@61,39,19,0,42,31 belt
Trousers 46 104 17 trouser
Jeans 49 107 16 trouser pockets:2
Cargo-pants 50 106 19 trouser knee pockets:4@89,23,11,0,56,30
Shorts 54 49 15 trouser belt
Overalls 54 145 19 trouser tabs:2@82,72,22,0,93 pockets:1@53,24,8,0,65,29
Knee-pads 37 23 11 knee double@95,49,56,0,14,0,1
Mittens 13 26 7 glove:1 band@83,12,58,0,1
Work-glove 14 26 5 glove:4
Cycling-glove 11 19 4 glove:4 belt@79,14,53,0,17
Baseball-cap 20 13 28 hat visor
Sun-hat 37 16 37 hat brim
Beanie 21 23 21 hat finial@17,16,17,0,65
Bowler 29 17 31 hat brim band@88,12,91,0,7
Top-hat 30 22 32 cylinder brim band
Visor-cap 19 7 27 rim@93,17,87 visor
Bucket-hat 31 17 31 hat brim knit:3@85,17,89,0,11
Chef-hat 24 32 24 column globe
Graduation-cap 27 12 27 hat top@103,8,105,0,65 fringe@12,55,9,43,16,34 panel@6,17,9,42,55,34
Helmet 23 19 28 bulb visor@82,9,49,0,10,38
Loafer 11 10 29 shoe
Sneaker 11 12 30 shoe laces:5@43,5,25,0,32,7
Walking-boot 13 22 31 shoe boot laces:7@44,46,7,0,39,1
Rain-boot 13 39 29 shoe boot
Dress-boot 10 25 27 shoe boot heel
Pump-shoe 9 16 26 shoe heel
Ballet-flat 9 8 25 shoe bow@47,15,19,0,29,24
Sandal 11 8 28 sole
Clog 11 11 29 sole rounded@91,25,63,0,7,17
Slipper 12 9 28 sole pillow@90,33,75,0,6,10
Ice-skate 12 24 31 shoe laces:7@41,7,25,0,31,7 panel@9,14,93,0,-13,0,2
Roller-skate 12 23 31 shoe laces:4@49,6,25,0,32,9 caster@89,18,79,0,-15
Cleated-shoe 11 14 30 shoe laces:4@36,6,24,0,32,9 feet@77,5,82,0,-4
Ski-boot 14 32 32 shoe boot ribs:3@78,52,49,0,38,-21,1
Sock 10 33 26 shoe boot ripple:3@75,15,49,0,78,-22
Leg-warmer 14 39 14 bin ripple:9@106,81,107,0,6`],
["Personal and travel", "Bags and luggage", 40, `Daypack 31 43 19 pack pockets:1 carry
Hiking-pack 42 71 30 pack flap wings pockets:2
Schoolbag 33 40 16 pack flap carry
Laptop-bag 41 31 9 satchel zip:14 carry
Messenger-bag 39 31 11 satchel flap strap
Briefcase 43 33 10 chest carry feet
Portfolio-case 48 34 5 satchel carry
Attache-case 45 33 11 chest grip wrap@63,94,104
Duffel 58 31 31 roll carry zip:12@64,8,10,0,55,44
Gym-bag 51 27 29 roll strap pockets:1@52,41,16,0,24,44
Garment-bag 60 116 8 fabric zip:14 carry
Drawstring-bag 32 41 9 drawstring strap
Crossbody-bag 22 26 8 satchel strap zip:9
Tote 39 46 14 satchel strap
Grocery-bag 36 42 18 fold carry label panel@96,9,13,0,88
Shopping-basket 44 27 32 crate:5 bail
Purse 28 23 10 satchel flap carry
Clutch 24 13 4 satchel flap
Coin-purse 11 9 3 satchel zip:6
Bifold-wallet 12 9 2 paper flap seal
Card-holder 11 7 1 satchel pockets:1@97,44,21,0,5,39
Belt-pouch 19 13 6 satchel flap tabs:2
Waist-pack 30 14 9 pack wings zip:8
Sling-pack 24 37 13 pack strap pockets:1
Camera-bag 26 19 15 pack flap pockets:2
Lunchbox 24 19 14 chest carry label
Insulated-cooler 53 37 34 chest sidehandles
Toiletry-bag 27 16 11 pack zip:9 carry
Travel-trunk 84 51 51 chest wrap@65,94,105 caster
Spinner-suitcase 45 69 29 pack trolley caster
Cabin-bag 36 54 22 satchel trolley caster zip:11
Rolling-duffel 34 69 35 pack trolley wings caster
Guitar-case 43 111 17 pack neck@35,85,28,0,93 carry@22,65,14,39,23
Document-tube 9 77 9 cylinder lid strap
Camping-roll 23 23 54 roll wrap@68,92,87,0,3 carry
Stuff-sack 17 36 17 drawstring
Waterproof-bag 25 55 25 drawstring wrap@59,91,73,0,3
Saddlebag 34 31 15 satchel flap straps
Pannier 32 39 19 pack hooks:2 cover
Shopping-trolley 44 95 36 satchel trolley caster flap`],
["Personal and travel", "Personal accessories", 35, `Eyeglasses 14 5 14 glasses
Sunglasses 15 6 15 glasses lenspair
Monocle 4 4 1 hoop
Glasses-case 16 6 4 chest cover@104,20,105,0,88
Wristwatch 5 22 2 straps@51,100,15 clock@85,51,16,0,25,11
Pocket-watch 5 7 2 clock carry
Bracelet 8 2 8 ring
Bangle 8 3 8 ring ring@91,27,91,0,30,0,2
Signet-ring 2 3 2 hoop gem
Pendant 3 5 1 teardrop
Necklace 20 29 2 hoop teardrop@25,28,12,0,-18
Brooch 6 5 2 leaf gem@24,19,14,0,41,13
Cufflink 2 2 2 bolt gem
Tie-clip 5 1 1 panel clip@19,68,37,16,29,53
Bow-tie 12 6 3 bow belt@100,18,22,0,46,-23
Necktie 9 51 2 bevel@49,81,15,0,0,0,3 bevel@49,23,24,0,80,0,1
Scarf 20 155 3 fabric folds:4@96,94,25,0,5,41 fringe
Headband 16 17 4 hoop bow@42,32,24,26,73,8
Hair-clip 8 2 2 comb:7 clip
Hair-tie 7 2 7 rim@98,35,97 bow@58,51,44,0,26,36
Belt-buckle 8 5 2 frame shaft
Suspenders 33 89 3 straps cross
Key-ring 4 5 1 hoop clip@21,35,21,0,77
Car-key-fob 4 8 2 satchel buttons:3@63,13,11,0,18,37 carry
Passport-cover 10 14 1 paper seal stripe
Hand-fan 36 23 3 star:13 shaft@9,48,9,0,-26 disc@56,48,7,0,21
Umbrella 101 83 101 pole@4,88,4 cone@99,24,99,0,78 finial@6,8,6,0,99
Walking-cane 14 93 3 pole@11,91,15 hammer@89,14,19,0,86
Lanyard 15 54 1 strap board
Name-badge 9 6 1 board clip
Compass 7 8 2 clock star:4@49,52,5,0,24,21
Pocket-mirror 8 8 1 mirror
Hearing-protector 18 21 10 ringarc double@113,43,56,0,-27
Phone-case 8 16 1 tray port@34,19,9,-21,41,-47
Money-clip 3 6 1 frame panel@51,72,68,0,28,39,2`],
["Personal and travel", "Grooming and personal care", 40, `Toothbrush 2 19 2 shaft brush:7
Powered-toothbrush 3 23 3 wand brush:3
Dental-floss 5 6 2 satchel cover
Toothpaste-tube 5 18 4 flask nozzle label@59,34,7,0,26,31
Mouthwash 9 22 6 flask lid@48,18,31,0,87 label@51,44,5,0,23,29
Shampoo 8 24 6 bottle pump label
Conditioner 9 21 6 flask pump@49,18,21,0,96
Soap-bar 9 3 6 pillow seal
Soap-pump 8 18 8 bottle pump
Lotion-tube 6 16 4 flask band@96,8,62,0,5
Face-cream 8 6 8 cylinder lid seal
Lipstick 2 9 2 column neck bit
Lip-balm 2 7 2 column lid@57,27,57,0,86
Powder-compact 9 3 9 pot lid@102,9,102,0,75 dial@16,11,9,0,58,47
Perfume 8 12 5 flask pump@46,25,22,0,96 label@43,21,6,0,31,29
Nail-polish 4 8 4 bulb neck column
Nail-file 2 17 1 tool spade teeth:5@42,12,9,0,61,7
Nail-clipper 2 7 2 grips driver@67,31,18,0,61
Tweezers 1 10 1 crescent@67,91,18 bevel@17,28,19,0,-12,0,2
Manicure-scissors 5 10 1 scissors gem@9,11,12,0,47
Hair-comb 18 4 1 comb:21
Hairbrush 8 24 5 wand brush:9
Hair-dryer 23 26 9 tool@21,71,21,0,0,-15 cylinder@51,43,66,0,58 lens@42,38,53,0,60,38
Curling-iron 4 34 5 tool column@15,51,15,0,43 clip@8,43,9,8,48
Flat-iron 4 27 4 grips double@62,39,23,0,3,0,2
Hair-roller 4 7 4 bin knit:6
Shaving-brush 4 11 4 wand globe
Safety-razor 4 12 2 tool razor:2
Cartridge-razor 5 15 3 wand razor:5
Electric-shaver 6 16 5 flask razor:3
Hair-clipper 5 18 4 flask brush:8
Makeup-brush 3 17 3 wand bulb@63,52,58,0,76
Mascara 2 13 2 wand brush:4@19,23,16,0,79
Deodorant-stick 6 13 4 flask lid@91,27,63,0,73
Sunscreen 7 19 4 flask seal@25,28,6,0,35,29
Pill-bottle 5 9 5 cylinder lid label band
Dropper 3 10 3 bottle nozzle finial
Bandage-roll 6 5 6 roll band@106,15,101,0,43
Cotton-swab 1 8 1 shaft rounded@29,19,29,0,71,0,2 rounded@29,19,29,0,-15,0,2
Travel-mirror 18 29 12 stand mirror`],
["Personal and travel", "Bathroom fixtures", 30, `Pedestal-sink 57 86 47 column@39,65,36 basin@97,47,78,0,61
Vanity-sink 90 85 52 cabinet doors:2 basin@90,33,84,0,98
Vessel-sink 42 17 42 basin
Bathtub 76 58 170 tub feet@56,14,56,0,-11
Freestanding-tub 82 66 176 basin feet@43,17,44,0,-9
Toilet 41 79 72 dish@71,43,77,0,27,9 cylinder@44,29,53 panel@67,86,23,0,11,-33
Bidet 38 42 58 basin ringfoot
Cistern 45 42 19 machine buttons:1
Faucet 7 22 19 pipe tap@26,36,74,0,65,28
Basin-tap 11 17 15 column tap@54,26,59,0,57,39
Shower-head 14 24 8 wand disc@54,42,9,0,69 pips:4@41,7,6,0,86,5
Rain-shower 27 9 27 roundtop pipe
Shower-rail 11 86 12 pipe panel@28,14,53,0,52,-19
Mixer-valve 19 19 9 disc dial@43,43,21,0,29,17 rail@47,7,6,15,47,29,1
Drain-cover 12 2 12 frame lattice:8@92,85,78,0,9
Plug-stopper 5 4 5 roundtop knob@21,34,22,0,97
Overflow-plate 8 8 2 disc vents:3@72,43,8,0,31,11
Towel-loop 21 24 8 hoop wallmount@41,27,41,0,75,-15
Towel-bar 65 8 10 rail double@101,21,42,0,58,-24
Towel-ladder 52 147 12 rung:6
Robe-hook 5 9 6 board hooks:1@21,51,52,0,26,32
Shower-caddy 27 56 13 crate:3 carry@61,43,11,0,87,-42
Soap-dish 14 3 10 dish grate:5@36,14,40,0,14
Toothbrush-cup 8 12 8 bin divider:1@6,89,84,0,7
Toilet-roll-holder 19 9 12 wallmount roll@64,67,80,0,12,36
Spare-roll-stand 16 58 16 stand cylinder@68,51,68,0,53 rim@66,9,67,0,98,0,2
Bath-screen 85 158 4 frame glass:2
Medicine-cabinet 59 73 15 cabinet mirror
Shower-curtain 178 184 6 folds:12 tabs:12
Grab-bar 48 9 10 double@96,78,67,0,12,-9 rail@97,48,35,0,27,31,2`],
["Work and maintenance", "Office and stationery", 40, `Notebook 15 2 21 pages spiral:12
Hardcover-book 16 4 23 pages
Binder 28 6 32 pages clip
Clipboard 23 33 2 board clip lines:5
File-folder 24 32 2 paper flap clip
Envelope 23 11 1 paper bevel@92,54,7,0,43,43,3
Sticky-note-block 8 4 8 pages stripe@96,7,74,0,27
Desk-calendar 20 17 9 board lines:6 spiralwire:6@87,19,19,0,84
Bulletin-board 90 60 4 board frame tabs:2@78,21,15,0,90
Whiteboard 120 80 5 frame board panel@76,4,17,0,6,45
Easel 67 156 71 trestle board
Document-holder 24 33 11 board standbase
Pen 1 15 1 shaft bit clip@5,36,9,7,6
Mechanical-pencil 1 15 1 tool bit clip@7,35,8,13,4
Pencil 1 18 1 shaft bit eraser
Marker-pen 2 14 2 tool driver clip@11,32,16,9,8
Crayon 1 9 1 column bit@44,23,43,0,88 band@53,8,55,0,57
Fountain-pen 2 15 2 tool bit finial@27,8,30,0,-4
Ink-bottle 7 6 7 flask
Eraser 5 2 3 panel stripe
Pencil-sharpener 3 2 2 panel tyre@48,47,15,0,23,46,1
Pen-cup 9 11 9 bin ripple:4@104,69,104,0,14
Desk-blotter 62 1 44 panel straps
Ruler 4 31 1 panel ridges:20@89,22,6,0,77,50,1
Protractor 14 8 1 ringarc rail@97,7,9,0,-4
Drawing-compass 6 16 1 grips finial@16,13,17,0,67
Stapler 15 6 4 base panel@23,55,74,-33,7 panel@98,25,94,0,46
Staple-remover 5 5 4 grips claws@27,23,16,0,59
Hole-punch 12 8 10 base press
Paper-clip 1 3 1 hoop hoop@58,76,21,0,23,13,1
Binder-clip 4 6 3 bevel@86,52,38 carry@63,57,12,0,41
Pushpin 1 2 1 bolt bit
Rubber-band 7 7 1 hoop@100,99,8 hoop@95,96,6,0,1,4
Tape-dispenser 15 7 6 base roll@64,74,64,-13,10 bevel@23,37,61,37,9
Glue-stick 3 10 3 cylinder lid band eraser
Rubber-stamp 6 8 4 base column knob@19,13,19,0,86
Stamp-pad 11 2 7 tray cover@98,19,99,0,74 label@48,13,5,0,35,49
Calculator 10 17 2 machine display keypad:4
Letter-opener 2 21 1 wand blade
Desk-bell 9 7 9 bulb base knob@19,13,19,0,77`],
["Work and maintenance", "Electronics and peripherals", 45, `Laptop 34 23 25 screen keyboard:5
Computer-monitor 60 45 20 screen standbase
Television 124 75 30 screen double@73,17,17,0,-12
Tablet 18 25 1 screen
Smartphone 8 16 1 screen dial@9,6,3,0,3,10
E-reader 13 17 1 screen buttons:2@27,6,4,0,2,10
Keyboard 43 3 14 keyboard:6
Mouse 7 4 12 pillow panel@13,21,19,0,78,35,1
Trackpad 15 1 11 panel tuck
Trackball 12 6 15 base globe@52,70,71,0,9 buttons:2@85,7,9,0,10,42
Desktop-tower 22 46 46 machine vents:9 buttons:2
Mini-computer 13 5 13 machine vents:4
Server-rack 60 190 86 cabinet shelves:9 vents:13@80,74,15,0,16,39
Printer 44 25 36 machine slots:1 tray display
Scanner 45 7 30 machine cover buttons:3
Projector 32 13 25 machine lens vents:5
Webcam 10 6 6 machine lens clip
Digital-camera 13 9 10 machine lens dials:2
Action-camera 6 5 4 machine lens
Camcorder 9 11 19 machine lens strap
Tripod 90 150 90 double@76,93,9,0,0,22,1 slope@8,94,57,0,0,-6 panel@83,8,19,0,87,22,1 cylinder@21,12,21,0,93,22,2 base@37,6,34,0,102,21
Router 24 5 16 machine antenna buttons:4
Network-switch 28 4 15 machine buttons:8
External-drive 9 2 13 machine buttons:1 vents:2
USB-stick 2 6 1 panel plug@67,31,91,0,98
Memory-card 3 4 1 panel label@79,47,6,0,33,49 dots:7@75,24,9,0,3,47
Power-bank 7 14 2 machine buttons:4
Wall-charger 5 7 5 machine plug
Extension-strip 7 36 4 machine keypad:2@62,86,7,0,7,46 dial@16,7,6,0,86,47
Charging-dock 12 8 10 tray base@109,13,108,0,-9
Remote-control 5 20 2 machine keypad:3 dials:2
Game-controller 16 10 6 wings machine dials:2 buttons:4 double@126,59,68,0,-26
Joystick 14 22 14 base shaft light
Headphones 19 21 9 ringarc panel@28,51,37,45,-21 panel@28,51,37,-45,-21
Earbud-case 6 5 3 satchel cover@102,42,82,0,72 seal@16,14,7,0,54,36
Microphone 6 23 6 tool globe
Studio-microphone 13 31 14 stand globe cage:7
Bookshelf-speaker 19 34 23 machine drivers:1 buttons:2
Soundbar 89 8 10 machine drivers:5
Radio 24 15 9 machine drivers:2 dials:2 antenna
Portable-speaker 18 8 8 machine drivers:2 carry
Turntable 42 13 36 machine roundtop@76,12,73,-8,97,0,1 dial@14,7,7,31,45,45
Record-player 36 14 29 chest roundtop@73,12,69,-7,89,0,1 grip
Digital-alarm 16 8 6 machine display buttons:3
Doorbell-camera 5 13 4 machine lens@71,40,24,0,44,49 dial@25,14,6,0,11,46`],
["Work and maintenance", "Hand tools and workshop gear", 50, `Claw-hammer 15 34 3 tool hammer crescent@33,17,17,51,84,0,2
Mallet 14 33 6 tool hammer
Sledgehammer 19 84 7 shaft@14,83,14 hammer
Ball-peen-hammer 12 33 4 tool hammer gem@31,26,41,47,74
Hatchet 16 37 4 tool blade hammer
Chisel 3 24 3 tool@32,42,27 shaft@14,37,11,0,35 driver@31,28,14,0,67
Flat-screwdriver 3 21 3 shaft@14,81,14 driver
Phillips-screwdriver 3 22 3 tool bit driver
Socket-driver 4 23 4 tool neck@23,34,23,0,70
Hex-key 6 13 1 shaft rail@49,9,15,19,70
Box-wrench 4 22 1 shaft circle hoop@56,44,11,0,-29
Open-wrench 5 24 1 shaft jaw
Combination-wrench 5 22 1 shaft jaw circle@69,31,11,0,-27
Adjustable-wrench 6 26 2 tool jaw
Pipe-wrench 8 37 3 tool jaw teeth:4@49,10,11,0,79
Socket-wrench 4 25 3 tool circle dial@41,33,29,0,63
Needle-pliers 7 17 2 grips claws@33,44,15,0,63
Locking-pliers 6 21 3 grips jaw bolt@9,25,9,-25,-13
Wire-cutter 7 16 2 grips crescent@59,32,15,0,62
Wire-stripper 8 19 2 grips jaw claws@36,24,9,0,66
Bolt-cutter 17 61 5 grips jaw double@34,25,16,0,48
Crimping-tool 7 21 2 grips hammer@73,33,33,0,59
Hand-saw 11 53 3 tool blade teeth:15
Hacksaw 41 15 3 frame teeth:16@81,12,29,0,6 grip@34,51,34,50,23,38
Coping-saw 33 18 3 frame@97,54,13,0,43 rail@96,5,8,0,43,0,2 shaft@13,59,14,-44,-8 teeth:12@79,9,12,0,39
Utility-knife 4 17 2 tool blade clip
Wood-file 4 31 3 tool spade wave:11@64,37,7,0,58,8
Hand-plane 7 13 24 base knob@23,26,25,29,10 carry@46,42,24,-22,5
Rasp 5 27 3 shaft spade wave:8@59,37,7,0,58,8
Sandpaper-block 13 5 7 panel bands:3
C-clamp 15 23 4 frame bolt@29,55,41,0,0
Spring-clamp 8 16 3 grips jaw pipe@22,19,24,0,56
Bench-vise 21 19 32 base column@45,45,51 jaw@100,39,58,0,35 rail
Power-drill 23 24 8 tool@27,62,27,0,0,-9 cylinder@51,41,62,0,54 lens@29,19,51,0,67,48 base@35,15,47 shaft@9,39,12,0,24
Drill-bit 1 12 1 shaft coils:9 bit
Soldering-iron 3 25 3 tool bit band@27,6,27,0,35
Glue-gun 20 17 4 tool@25,62,24 panel@79,33,36,1,58 nozzle@17,18,14,28,88
Measuring-tape 8 8 4 machine port clip@11,37,21,49,33
Carpenter-square 31 19 2 panel@17,99,15,-42,0 rail@100,14,15,0,0
Spirit-level 61 5 3 panel dial@11,47,11,0,25,51
Plumb-bob 4 9 4 teardrop prism@34,31,35,0,48
Caliper 8 24 2 shaft jaw rail@63,9,15,0,48
Micrometer 13 6 3 frame@71,87,15,0,7 bolt@17,65,15,0,36 panel@57,17,11,0,29
Awl 3 16 3 wand bit
Pry-bar 5 59 3 pole jaw@54,27,14,0,94
Nail-puller 5 26 2 shaft jaw driver@31,26,11,0,-18
Paintbrush 7 24 3 tool brush:10
Paint-roller 23 35 6 tool roll@99,25,21,0,75
Putty-knife 8 21 2 wand spade
Sawhorse 96 72 48 trestle plank:2`],
["Work and maintenance", "Architectural hardware", 35, `Door-knob 7 7 8 disc knob@64,64,65,0,15,31
Lever-handle 15 6 7 disc rail@96,12,23,45,45,18,2
Door-pull 22 4 6 grip
Door-hinge 8 11 2 panel@89,99,23 pipe@15,101,16,0,0,14,1
Cabinet-hinge 6 9 3 frame@79,81,26 pipe@15,79,17,36,1,19
Deadbolt 7 8 4 disc dial@61,68,21,0,15,18 panel@9,46,16,0,25,31,1
Keyhole-plate 5 10 1 board disc@34,34,6,0,39,8,1 panel@12,31,6,0,18,8,1
Padlock 5 8 2 padlock dial@27,22,9,0,10,42,2
House-key 3 7 1 circle shaft teeth:3@34,16,13,12,6 panel@35,6,7,14,13,0,2
Barrel-bolt 14 5 3 panel rail@91,21,22,0,42,55,2 bolt@11,53,14,31,16,61
Gate-latch 16 7 4 panel@82,85,19,0,4,-12 bolt@12,76,19,21,17 rail@99,29,13,-3,26,4,2
Door-chain 18 4 3 board spiralwire:7@81,33,8,0,29,9
Doorstop 5 9 5 column base
Door-knocker 11 18 5 board hoop@79,83,18,0,8,12 knob@23,17,23,0,79,16
Peephole 3 3 6 lens
Mail-slot 26 8 4 frame flap
Kick-plate 81 17 1 panel feet
Switch-plate 8 12 1 panel levers:1@37,68,32,0,11,54
Outlet 8 12 2 panel buttons:2@53,22,19,0,49,49,1
Dimmer 8 12 3 board dial@45,38,16,0,26,12
Thermostat 12 9 4 machine display dial@39,37,13,0,18,46
Vent-cover 30 15 3 frame wave:8@89,84,96,0,7
Shelf-bracket 4 20 19 frame@17,97,82 slope@11,78,78,0,9
Drawer-slide 45 4 2 panel rail@112,66,24,0,11,49,2
Casement-crank 13 5 5 rail dial@19,38,13,39,49,12 knob@27,39,19,-41,48,12
Window-lock 8 4 3 base jaw@83,58,42,0,9
Curtain-rod 160 6 9 rail orbs@113,31,32,0,53
Curtain-ring 5 7 1 hoop tabs:1
Wall-anchor 1 5 1 pipe bit
Wood-screw 1 5 1 bolt coils:8 bit
Machine-bolt 2 7 2 bolt helix:7@38,72,38
Flanged-bushing 2 1 2 rim@100,61,99 rim@87,71,89,0,-4,0,2
Washer 3 1 3 rim@101,29,101 rim@73,27,73,0,12,0,1
Spring 3 9 3 helix:8
Nail 1 7 1 bolt`],
["Work and maintenance", "Cleaning and laundry", 30, `Broom 32 135 9 shaft brush:14
Dustpan 31 7 36 tray grip@44,27,63,0,6,74
Hand-broom 12 32 5 wand brush:10
Mop 37 144 12 shaft brush:12 fringe@91,28,38,0,96
Bucket 32 31 32 tub bail
Wringer-pail 44 38 31 tub bail grate:5@63,21,45,0,75,-15
Scrub-brush 16 8 6 brush:10 carry
Sponge 11 4 8 panel@91,74,91 pillow@93,53,88,0,54
Scouring-pad 12 2 8 pillow grid:6@76,25,67,0,49,0,1
Duster 15 59 15 wand whisk:7
Squeegee 28 30 4 shaft hammer@99,16,15,0,71
Plunger 16 51 16 pole cone
Toilet-brush 9 41 9 shaft globe@37,31,38,0,69
Spray-bottle 11 27 7 bottle spray
Detergent-jug 19 32 12 bottle loop label band
Bleach-bottle 13 29 11 bottle neck
Trash-can 33 61 33 bin lid feet@58,12,58,0,-9
Pedal-bin 29 43 29 cylinder lid base grip
Wastebasket 26 32 26 bin ripple:7@109,93,109,0,3
Vacuum-cleaner 31 113 33 machine@79,67,82 shaft@11,62,13,0,56,-24 caster@77,16,69,0,-13
Robot-vacuum 34 9 34 cylinder buttons:2@55,22,21,0,33,43 dial@19,19,22,0,75
Laundry-basket 59 35 42 crate:6 sidehandles
Clothes-hamper 42 66 39 tray cover@102,14,101,0,73 vents:7@73,47,5,0,9,49
Clothespin 2 8 1 grips bolt@22,29,32,0,44
Drying-rack 111 98 59 trestle plank:8
Ironing-board 127 93 39 trestle top cross
Steam-iron 12 16 29 base carry@87,48,29,0,3 bevel@87,20,73,0,12,0,2
Washing-machine 60 86 60 machine port display dial
Tumble-dryer 61 87 62 machine port dials:3
Lint-roller 6 24 6 wand roll@55,61,56,0,55`],
["Outdoors and leisure", "Gardening equipment", 40, `Watering-can 47 31 18 cylinder spout bail
Flowerpot 24 21 24 tub ringfoot band
Window-box 74 19 21 tray feet
Raised-bed 125 43 90 crate:3
Hanging-basket 36 46 36 dish bail ripple:5@89,57,87,0,33
Seed-starter 51 7 25 tray grid:8
Gardening-trowel 9 33 5 tool spade band@34,7,34,0,17
Garden-fork 21 111 6 shaft fork:5
Hand-cultivator 10 32 6 tool fork:3
Garden-spade 22 105 5 shovel
Snow-shovel 47 136 11 shovel grip@59,11,19,0,86,15
Leaf-rake 55 156 9 shaft fork:18
Bow-rake 39 145 10 shaft fork:12
Garden-hoe 19 146 12 shaft spade@96,22,32,0,67
Edging-tool 21 104 4 shovel circle@81,26,16,0,80
Bulb-planter 13 25 11 tub carry
Dibber 12 28 4 tool bit hammer@67,12,32,0,0
Pruning-shears 6 22 3 grips blade@33,41,13,11,64
Hedge-shears 19 59 5 scissors claws@55,38,11,0,68
Loppers 22 71 7 grips jaw blade@27,36,11,21,79
Pruning-saw 7 44 3 wand blade teeth:11
Garden-hose 47 17 47 helix:6 nozzle@12,19,13,0,86,40
Hose-reel 40 49 37 reel carry caster@62,16,62,0,-12
Sprinkler 25 14 18 base fan:3@92,16,81,0,9 nozzle@15,37,17,0,13
Hose-sprayer 15 17 6 tool nozzle@23,23,17,0,73 grip@25,16,11,0,12,17
Pressure-sprayer 22 42 22 cylinder pump carry
Wheelbarrow 64 64 135 tray@85,36,73,0,42 wheel@33,44,18,33,0 spokes:5@31,38,11,33,4 rail@105,9,9,-26,43,29 rail@105,9,9,-26,43,-29 legsfront@44,48,27,-18,0
Garden-cart 64 70 96 crate:4 caster carry@61,42,14,0,87,42
Lawn-mower 52 103 138 base@92,25,79,0,12 axles motor@56,43,58,0,33 rack:1@13,73,71,-40,30
Leaf-blower 73 28 19 motor carry@79,58,19,0,38 spout@129,16,17,-85,11
String-trimmer 36 154 31 shaft@9,100,12 motor@41,33,43,0,71 handlebars@87,15,14,0,55 roundtop@53,6,51
Greenhouse 195 227 246 house roof glass:2
Birdbath 48 76 48 stand dish@99,24,99,0,79
Garden-arch 118 230 39 arch frame
Trellis 86 176 5 frame lattice:7
Plant-stake 3 92 3 pole bit
Plant-marker 6 17 2 mast sign
Compost-bin 73 104 69 cabinet vents:9@92,64,8,0,14,46 cover@102,13,103,0,96
Rain-barrel 59 93 59 cylinder bands:3 tap lid
Potting-bench 111 142 56 legs lower plank:6 hutch`],
["Outdoors and leisure", "Sports and fitness", 45, `Dumbbell 34 14 14 rail@99,16,15,0,43 double@94,69,81,0,14,0,1
Kettlebell 18 26 17 bulb ringarc@55,42,17,0,65
Barbell 182 31 31 rail pair@99,78,63,0,27,0,1
Weight-plate 32 32 4 wheel tyre@97,94,17,0,6,0,1 tyre@67,63,21,0,21,0,1 tyre@47,45,26,0,30,0,2
Exercise-ball 64 64 64 ball capline
Medicine-ball 29 29 29 ball seam sidehandles@124,51,12,0,23
Basketball 24 24 24 ball seam hoop@99,98,4,0,1,0,1
Tennis-ball 7 7 7 ball hoop@104,104,7,0,-2,0,2
Baseball 7 7 7 ball rim@104,4,104,0,34,0,3 rim@102,4,102,0,60,0,3
Rugby-ball 18 29 18 ball zip:7@51,8,9,0,49,44
Shuttlecock 7 9 7 dish rounded@69,58,67,0,-36,0,2
Frisbee 26 3 26 roundtop@95,42,95,0,21 ring@103,50,103,0,12 band@86,21,86,0,18,0,3
Golf-ball 4 4 4 ball pips:4@76,8,14,0,33,38
Golf-tee 2 7 2 shaft cone
Golf-club 11 108 3 shaft rounded@75,16,31,21,67,0,1
Baseball-bat 7 84 7 shaft column@29,69,31,0,36 finial@18,7,18,0,-3
Cricket-bat 11 86 4 wand spade@41,67,15,0,52
Hockey-stick 25 154 4 pole blade@97,24,11,38,0
Tennis-racket 28 68 4 tool racket:7
Badminton-racket 23 67 3 shaft racket:9
Table-tennis-paddle 15 26 2 wand spoon circle
Boxing-glove 19 30 18 glove:1 pillow@91,63,67,0,27
Punching-bag 34 123 34 cylinder tabs:3 band
Skipping-rope 27 140 4 hoop double@56,37,13,0,69
Resistance-band 32 42 6 hoop wrap@71,26,11,0,73
Yoga-mat 15 15 61 roll strap
Yoga-block 23 14 9 panel seam
Foam-roller 15 46 15 cylinder knit:10
Balance-board 69 16 35 top roll@67,44,55,0,45
Pullup-bar 95 19 32 rail grips@71,41,16,0,27 wallmount@87,27,45,0,54,-19
Fitness-bench 42 49 120 trestle top pad@91,14,81,0,97
Treadmill 77 136 174 base rack:3@85,78,11,0,9,-38 display@56,25,15,0,68,-36
Exercise-bike 54 127 102 wheel base handlebars pole@16,92,11
Skateboard 82 12 21 skate
Scooter 46 96 81 skate shaft@7,83,11,38,36 handlebars@36,9,88,38,115
Bicycle-pump 24 64 12 base pipe handlebars
Bike-helmet 22 16 28 bulb visor@61,8,51,0,18,34 vents:2@48,11,21,0,61,30
Bike-bell 5 5 5 bulb knob clip
Goal-net 181 124 69 frame lattice:9@89,87,19,0,6,-39
Basketball-hoop 92 76 61 board ring@63,11,65,0,27,36
Sports-whistle 4 3 6 roll spout@67,32,19,-73,42
Stopwatch 7 9 3 clock clip knob
Swim-goggles 17 6 15 glasses strap
Kickboard 29 4 44 pillow wrap@56,74,72,0,12
Climbing-hold 14 10 8 bulb dial`],
["Outdoors and leisure", "Toys, games and hobbies", 50, `Toy-car 17 7 8 car axles
Toy-truck 24 12 10 car axles crate:2@53,36,68,-22,51
Toy-train 21 13 9 car axles neck@24,31,23,-16,74
Toy-bus 27 13 10 car axles vents:5@41,23,5,0,23,36
Toy-airplane 33 13 29 roll@25,24,99 panel@99,6,35,0,8,3,3 pole@4,31,8,0,9,-36 rail@38,6,15,0,13,-38,3
Model-rocket 11 31 11 column cone wings@81,28,15,0,1
Toy-boat 22 16 10 dish@99,36,56 mast@9,74,9,0,4 panel@36,44,5,16,34
Toy-helicopter 26 14 30 bulb fan:4@136,8,136,0,76 tail sled@63,29,81,0,-14
Dollhouse 59 65 35 house roof shelves:2
Wooden-block 5 5 5 panel
Shape-sorter 17 15 17 chest tyre@45,43,9,0,14,52,1
Stacking-rings 16 23 16 pole coils:5 base
Abacus 32 27 8 frame rung:5 pips:5@76,13,17,0,44,9
Marble 2 2 2 ball band
Yo-yo 6 6 4 reel
Spinning-top 7 11 7 bulb shaft knob@14,17,14,0,73
Pinwheel 18 39 4 shaft star:6
Kite 74 113 3 frame cross tail@8,52,9,0,-49
Flying-ring 24 2 24 ring rim@96,16,98,0,25,0,2
Toy-wand 11 35 3 wand star:5@94,57,13,0,53
Teddy-bear 24 34 17 animal bow
Toy-dog 21 23 16 animal
Pull-toy 21 19 12 animal axles
Rocking-horse 37 64 79 animal rocker
Jack-in-box 18 32 18 chest helix:4@22,54,24,0,82 globe@57,48,59,0,127
Hand-puppet 17 31 12 glove:3 animal@69,44,41,0,72
Rattle 10 17 6 hoop globe@56,59,21,0,50
Building-brick 8 3 4 base@94,49,93 bumps:4@81,17,79,0,46
Dice-cup 9 11 9 bin ringfoot pips:3@49,19,13,0,42,46
Board-game-box 31 7 31 paper label@64,64,5,0,18,43 stripe
Chessboard 43 3 43 panel checker:8@99,13,99,0,96
Chess-pawn 3 5 3 column globe ringfoot
Chess-rook 3 6 3 column lid tabs:4 ringfoot
Chess-king 4 10 4 column rail@53,9,11,0,92 pole@9,32,11,0,80 ringfoot
Chess-queen 4 9 4 column shade@71,24,71,0,71 gem@25,21,25,0,92 ringfoot
Checker 3 1 3 cylinder band
Domino 3 6 1 panel dial stripe
Card-deck 6 9 2 paper
Puzzle-board 41 4 31 tray grid:3
Paint-palette 31 2 21 dish mould:6@63,22,52,0,4
Artist-brush 1 28 1 shaft brush:2
Paint-tube 4 12 3 flask nozzle stripe@99,11,63,0,46
Embroidery-hoop 20 20 1 hoop knob@27,12,14,0,94
Knitting-needle 1 32 1 shaft bit knob
Yarn-ball 11 11 11 ball ripple:8@96,45,96,0,27 seam
Thread-spool 4 6 4 reel ripple:6@74,66,74,0,17
Sewing-needle 1 5 1 shaft circle bit
Thimble 2 2 2 hat band@81,9,81,0,3
Model-windmill 24 32 14 column star:4@131,93,26,0,27,24 cone
Kaleidoscope 5 21 5 cylinder bands:2 lens@75,24,45,0,71,35`],
["Outdoors and leisure", "Pet care", 25, `Dog-bowl 20 7 20 pot band
Slow-feeder 22 6 22 pot grid:4@57,51,58,0,9
Pet-waterer 20 28 26 bottle dish@134,21,107,0,0,33
Automatic-feeder 22 34 29 machine dish@78,17,64,0,-5,41 display
Pet-bed 74 18 54 pillow ring
Cat-cave 44 37 42 bulb tyre@61,56,14,0,11,39,1
Scratching-post 38 78 38 base column ripple:11@57,69,57,0,17
Cat-tree 55 129 50 base pole lower top house@55,49,47,0,94
Dog-house 85 91 102 house roof base
Pet-carrier 36 38 57 cabinet lattice:6@91,97,8,0,1,45 carry
Wire-crate 64 71 91 crate:8 grid:5
Litter-tray 40 15 54 tray band@108,9,108,0,61
Litter-scoop 13 31 5 tool spade grate:6@54,24,14,0,69
Pet-collar 19 5 19 ring gem@19,22,15,0,-9,44
Leash 19 81 3 helix:5 carry@49,27,12,0,86,40
Harness 27 35 32 hoop belt@93,16,16,0,36 straps@67,85,18,0,7
Pet-tag 3 4 1 disc carry
Slicker-brush 11 19 6 tool brush:12
Chew-bone 16 6 5 rail orbs@118,49,43,0,44
Rope-knot 9 21 9 ball wrap@79,76,81,0,10 fringe@71,28,46,0,-11
Cat-toy 10 42 4 shaft gem@14,11,14,0,71 rail@48,4,6,19,72 pole@4,36,4,41,39 rounded@18,17,18,41,32,0,3
Bird-perch 27 18 4 rail strap
Birdcage 36 51 36 cage:10 base@97,12,96,0,45 cone@99,31,99,0,97 carry@48,25,9,0,114
Hamster-wheel 19 22 14 wheel spokes:6 base
Aquarium-castle 18 21 12 house roof wings`],
["Outdoors and leisure", "Street and transit fixtures", 40, `Street-lamp 51 345 51 mast globe@56,28,54,0,92 cone@73,19,71,0,116
Traffic-light 42 112 38 traffic:3
Pedestrian-signal 37 61 28 traffic:2
Crosswalk-button 12 23 10 board dial@44,21,15,0,53,12 wallmount@54,66,23,0,16,-14
No-entry-sign 76 254 9 mast disc@99,41,15,0,64,10 panel@72,9,5,0,79,18,2
Street-sign 97 226 12 mast sign rail
Direction-board 119 161 9 rack:2 sign
Parking-meter 23 146 19 mast machine display
Ticket-kiosk 54 166 42 machine keypad:4 display slots:1
Bus-shelter 314 242 127 panel@99,93,7,0,3,-39 double@103,94,76,0,0,-3 top@112,7,97,0,92 seat@70,91,43,0,0,-18
Bus-stop 41 247 14 mast sign board@51,31,9,0,27,12
Platform-clock 71 82 22 clock wallmount
Public-bench 188 84 68 seat back arms
Bike-rack 174 79 56 base lattice:6@92,75,4,0,9 panel@99,8,8,0,81
Bike-lock 17 31 4 hoop base@97,17,39 grip@32,13,19,0,3,21
Bollard 16 92 16 column bands:2
Safety-cone 36 72 36 marker
Road-barrier 154 98 65 trestle sign
Traffic-drum 53 99 53 cylinder bands:4 base
Fire-hydrant 46 87 36 column lid@59,9,60,0,87 pair@97,36,34,0,41 knob@19,15,18,0,93
Postbox 52 123 44 machine flap feet
Mailbox 22 33 49 house cover dial@24,21,9,0,80,48
Parcel-locker 149 196 56 cabinet doors:4 shelves:4
Street-bin 49 94 49 cylinder lid flap
Recycling-bin 62 111 76 chest caster grip
Drinking-fountain 43 105 39 cabinet basin@93,31,91,0,97 tap@21,26,39,0,65,55 panel@9,51,9,0,46,45
Manhole-cover 67 4 67 cylinder lattice:7@61,9,63,0,93
Storm-grate 56 5 41 frame grate:12@87,92,97,0,4 rail@89,7,99,0,1
Utility-box 83 130 44 cabinet doors:2 vents:5@75,47,8,0,15,50
Charging-station 37 144 31 machine display coils:7
Street-planter 105 63 54 crate:4 flowers:6 panel@91,7,89,0,68,0,1
Tree-guard 86 164 86 cage:12 ringfoot@97,11,96,0,46
Sidewalk-sign 62 107 51 trestle board lines:3
Newsstand 91 133 54 cabinet glass:2 sign@94,28,9,0,92,46
Turnstile 91 109 71 column fan:3 base
Rail-crossing 132 235 16 mast cross@97,42,13,0,73 traffic:2@33,41,36,0,33
Taxi-roof-sign 41 16 17 sign base@103,12,39,0,46
Luggage-cart 59 104 91 base rack:4 caster
Shopping-cart 58 104 92 crate:6 caster rail
Hand-truck 54 124 42 rung:3 caster base`],
]
