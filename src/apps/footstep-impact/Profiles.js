// Exact R02 recipe values, recovered from LuminaryAssets-2027 at 4418826.
export const colors={Dust:[171,133,92],Sand:[222,183,110],Gravel:[145,145,140],Mud:[151,102,66],Water:[145,210,234],Ripple:[178,224,240],Snow:[235,243,253]};
export const effects={
 Dirt:{duration:.7,layers:[['DustPuff','DustSoft','Dust',8,.34,.45,.18,.75,.12,.22],['FineDust','DustEroded','Dust',9,.45,.65,.11,.44,.025,.08],['Grit','Grain','Gravel',3,.24,.4,.32,1.05,.012,.025]]},
 Sand:{duration:.85,layers:[['GrainSpray','Grain','Sand',15,.25,.55,.5,1.25,.009,.022],['DustVeil','DustEroded','Sand',8,.42,.75,.15,.55,.07,.16],['Residue','Grain','Sand',5,.35,.72,.1,.4,.008,.016]]},
 Gravel:{duration:.55,layers:[['Fragments','Fragment','Gravel',10,.25,.5,.45,1.05,.022,.052],['ContactDust','DustEroded','Dust',6,.22,.44,.12,.48,.06,.12]]},
 Mud:{duration:.65,layers:[['HeavyDroplets','Droplet','Mud',10,.28,.52,.45,.98,.025,.06],['Splatter','Droplet','Mud',8,.17,.4,.35,1.2,.01,.025]]},
 Water:{duration:1,layers:[['SplashCrown','Splash','Water',1,.25,.34,.02,.08,.16,.19],['Droplets','Droplet','Water',22,.22,.52,.55,1.45,.009,.032],['Ripple','Ripple','Ripple',1,.7,.95,0,0,.12,.2]]},
 Snow:{duration:1.2,layers:[['PowderCloud','DustSoft','Snow',10,.55,1,.14,.54,.11,.19],['Flakes','Snowflake','Snow',10,.45,1.1,.18,.48,.015,.035],['Residue','DustEroded','Snow',6,.55,1.15,.08,.32,.035,.07]]}
};
