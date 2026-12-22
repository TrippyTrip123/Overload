import json
# id|name|muscle|pattern|equipment|start kg|inc kg|inc lb|mode|flags|cue
rows='''
squat|Barbell back squat|quads|squat|bb|20|2.5|5|weight|bar,main|Brace, sit between your hips, drive up through mid-foot.
frontsquat|Front squat|quads|squat|bb|20|2.5|5|weight|bar,main|Elbows high, torso tall, knees track over toes.
legpress|Leg press|quads|squat|machine|60|5|10|weight|main|Lower until knees reach about 90 degrees, keep hips on the pad.
hacksquat|Hack squat machine|quads|squat|machine|40|5|10|weight|main|Back flat on the pad, controlled descent.
goblet|Goblet squat|quads|squat|db|12|2|5|weight|main|Hold one dumbbell at your chest, elbows inside knees.
bwsquat|Tempo bodyweight squat|quads|squat||0|0|0|reps|main|Three seconds down, one second pause, stand up.
splitsquat|Bulgarian split squat|quads|lunge|db,bench|8|2|5|weight|hand|Back foot on the bench, front shin close to vertical.
walklunge|Walking lunge|glutes|lunge|db|8|2|5|weight|hand|Long steps, back knee kisses the floor.
revlunge|Reverse lunge|glutes|lunge||0|0|0|reps||Step back softly, push through the front heel.
stepup|Step-up|glutes|lunge|db,bench|8|2|5|weight|hand|Drive with the top leg, do not bounce off the floor.
deadlift|Deadlift|hamstrings|hinge|bb|40|5|10|weight|bar,main|Bar over mid-foot, back flat, push the floor away.
rdl|Romanian deadlift|hamstrings|hinge|bb|30|2.5|5|weight|bar,main|Soft knees, push hips back until you feel the stretch.
dbrdl|Dumbbell Romanian deadlift|hamstrings|hinge|db|12|2|5|weight|hand,main|Dumbbells slide down your thighs, hips go back.
hipthrust|Barbell hip thrust|glutes|hinge|bb,bench|40|5|10|weight|bar,main|Chin tucked, finish with ribs down and glutes tight.
backext|Back extension|hamstrings|hinge|machine|0|2.5|5|weight|main|Hinge at the hips, stop when your body is straight.
slrdl|Single-leg hip hinge|hamstrings|hinge||0|0|0|reps|main|Reach long behind you, keep hips square.
glutebridge|Single-leg glute bridge|glutes|hinge||0|0|0|reps|main|Drive through the heel, pause at the top.
bench|Barbell bench press|chest|hpush|bb,bench|20|2.5|5|weight|bar,main|Shoulder blades back, bar to lower chest, press up and back.
dbbench|Dumbbell bench press|chest|hpush|db,bench|12|2|5|weight|hand,main|Lower to chest level, press without clanging the bells.
incdb|Incline dumbbell press|chest|hpush|db,bench|10|2|5|weight|hand,main|Bench at about 30 degrees, elbows at 45 degrees.
incbench|Incline barbell bench press|chest|hpush|bb,bench|20|2.5|5|weight|bar,main|Bar to upper chest, wrists stacked over elbows.
chestpress|Machine chest press|chest|hpush|machine|25|2.5|5|weight|main|Handles at mid-chest, shoulders stay down.
dbfloor|Dumbbell floor press|chest|hpush|db|12|2|5|weight|hand,main|Upper arms touch the floor softly, then press.
pushup|Push-up|chest|hpush||0|0|0|reps|main|One straight line from head to heel.
decpushup|Feet-elevated push-up|chest|hpush||0|0|0|reps|main|Feet on a chair, chest to the floor.
ohp|Overhead press|shoulders|vpush|bb|20|2.5|5|weight|bar,main|Squeeze glutes, press in a straight line, head through.
dbohp|Seated dumbbell shoulder press|shoulders|vpush|db|8|2|5|weight|hand,main|Forearms vertical, finish over your ears.
shoulderpress|Machine shoulder press|shoulders|vpush|machine|20|2.5|5|weight|main|Back on the pad, stop just short of locking out.
pike|Pike push-up|shoulders|vpush||0|0|0|reps|main|Hips high, lower the top of your head to the floor.
pikehigh|Feet-elevated pike push-up|shoulders|vpush||0|0|0|reps|main|Feet on a chair, move straight up and down.
row|Barbell row|back|hpull|bb|30|2.5|5|weight|bar,main|Torso near parallel, pull to the lower ribs.
cablerow|Seated cable row|back|hpull|cable|25|2.5|5|weight|main|Chest tall, pull elbows to your back pockets.
dbrow|One-arm dumbbell row|back|hpull|db|14|2|5|weight|hand,main|Pull to the hip and let the shoulder blade move.
csrow|Chest-supported dumbbell row|back|hpull|db,bench|10|2|5|weight|hand,main|Chest on an incline bench, no swinging.
machinerow|Machine row|back|hpull|machine|25|2.5|5|weight|main|Pause for a beat with the handles at your ribs.
invrow|Inverted row|back|hpull||0|0|0|reps|main|Use a low bar or sturdy table, body straight.
pullup|Pull-up|back|vpull|bar|0|2.5|5|reps|main,load|Start from a dead hang, chin over the bar.
latpull|Lat pulldown|back|vpull|cable|30|2.5|5|weight|main|Pull to the collarbone, elbows down.
chinup|Chin-up|back|vpull|bar|0|2.5|5|reps|main,load|Palms facing you, no kicking.
closepull|Close-grip pulldown|back|vpull|cable|30|2.5|5|weight|main|Lean back slightly and drive elbows down.
pullover|Dumbbell pullover|back|vpull|db,bench|10|2|5|weight|main|Arms long, stretch overhead, ribs down.
pronepull|Prone lat pull|back|vpull||0|0|0|reps|main|Lie face down, pull elbows to your ribs with tension.
cablefly|Cable fly|chest|fly|cable|7.5|1.25|2.5|weight||Slight bend in the elbows, hug a barrel.
pecdeck|Pec deck|chest|fly|machine|25|2.5|5|weight||Squeeze for a second in the middle.
dbfly|Dumbbell fly|chest|fly|db,bench|6|1|2.5|weight|hand|Open wide until you feel a stretch, no deeper.
dips|Dip|chest|fly|bar|0|2.5|5|reps|load|Lean forward slightly, elbows to 90 degrees.
widepush|Wide push-up|chest|fly||0|0|0|reps||Hands wide, slow on the way down.
latraise|Dumbbell lateral raise|shoulders|latraise|db|5|1|2.5|weight|hand|Lead with the elbows, stop at shoulder height.
cablelat|Cable lateral raise|shoulders|latraise|cable|5|1.25|2.5|weight||Cable behind you, smooth all the way.
machlat|Machine lateral raise|shoulders|latraise|machine|10|2.5|5|weight||Push the pads out, not up.
facepull|Face pull|shoulders|reardelt|cable|12.5|2.5|5|weight||Pull to your forehead, thumbs back.
revfly|Reverse dumbbell fly|shoulders|reardelt|db|4|1|2.5|weight|hand|Hinge over and sweep arms wide.
revpec|Reverse pec deck|shoulders|reardelt|machine|15|2.5|5|weight||Arms long, stop level with your back.
snowangel|Reverse snow angel|shoulders|reardelt||0|0|0|reps||Face down, sweep straight arms to your hips.
pushdown|Triceps pushdown|triceps|triceps|cable|15|2.5|5|weight||Elbows pinned to your sides.
ohext|Overhead dumbbell extension|triceps|triceps|db|10|2|5|weight||One dumbbell in both hands, elbows narrow.
skull|Skull crusher|triceps|triceps|bb,bench|20|2.5|5|weight|bar|Lower behind your forehead, upper arms still.
cgpush|Close-grip push-up|triceps|triceps||0|0|0|reps||Hands under shoulders, elbows tight.
curl|Dumbbell curl|biceps|biceps|db|8|1|2.5|weight|hand|Turn your palms up, no swinging.
bbcurl|Barbell curl|biceps|biceps|bb|20|2.5|5|weight|bar|Elbows still, lower for three seconds.
hammer|Hammer curl|biceps|biceps|db|8|1|2.5|weight|hand|Thumbs up the whole time.
cablecurl|Cable curl|biceps|biceps|cable|15|2.5|5|weight||Constant tension, full stretch at the bottom.
towelcurl|Towel curl|biceps|biceps||0|0|0|reps||Curl a towel looped under your foot, resist with the leg.
legext|Leg extension|quads|quadiso|machine|25|2.5|5|weight||Pause for a second at the top.
sissy|Wall sit|quads|quadiso||0|0|0|time||Thighs parallel, back flat on the wall.
legcurl|Leg curl|hamstrings|hamiso|machine|25|2.5|5|weight||Hips down, curl all the way.
slidecurl|Sliding leg curl|hamstrings|hamiso||0|0|0|reps||Heels on towels, hips up, slide out slowly.
calfmach|Standing calf raise machine|calves|calf|machine|40|5|10|weight||Full stretch at the bottom, pause at the top.
dbcalf|Dumbbell calf raise|calves|calf|db|14|2|5|weight|hand|Stand on a step for more range.
slcalf|Single-leg calf raise|calves|calf||0|0|0|reps||On a step, slow down, tall at the top.
hanging|Hanging leg raise|core|core|bar|0|0|0|reps||Curl the pelvis up, avoid swinging.
cablecrunch|Cable crunch|core|core|cable|20|2.5|5|weight||Round your spine, hips stay still.
plank|Plank|core|core||0|0|0|time||Squeeze glutes, push the floor away.
deadbug|Dead bug|core|core||0|0|0|reps||Lower back stays glued to the floor.
sideplank|Side plank|core|core||0|0|0|time||Straight line from ankle to shoulder, both sides.
'''.strip().split('\n')
ex=[]
for r in rows:
    i,n,m,p,e,s,k,l,mode,f,c=r.split('|')
    fl=[x for x in f.split(',') if x]
    ex.append(dict(id=i,name=n,muscle=m,pattern=p,equipment=[x for x in e.split(',') if x],start=float(s),incKg=float(k),incLb=float(l),mode=mode,main='main' in fl,barbell='bar' in fl,perHand='hand' in fl,loadable='load' in fl,cue=c))
assert len({x['id'] for x in ex})==len(ex)
T=lambda name,s:dict(name=name,slots=s.split())
tpl=dict(
 pushA=T('Push A','hpush vpush latraise triceps fly triceps latraise core'),
 pushB=T('Push B','vpush hpush fly latraise triceps fly triceps core'),
 pullA=T('Pull A','vpull hpull reardelt biceps hpull biceps core'),
 pullB=T('Pull B','hpull vpull biceps reardelt vpull biceps core'),
 legsA=T('Legs A','squat hinge quadiso hamiso calf core lunge'),
 legsB=T('Legs B','hinge squat lunge calf hamiso core quadiso'),
 upperA=T('Upper A','hpush hpull vpush vpull triceps biceps latraise reardelt'),
 upperB=T('Upper B','vpull vpush hpull hpush latraise biceps triceps fly'),
 lowerA=T('Lower A','squat hinge quadiso hamiso calf core lunge'),
 lowerB=T('Lower B','hinge squat lunge calf hamiso core quadiso'),
 fullA=T('Full body A','squat hpush hpull core latraise biceps triceps calf'),
 fullB=T('Full body B','hinge vpush vpull lunge triceps biceps core reardelt'),
 fullC=T('Full body C','lunge hpush hpull hinge latraise core biceps triceps'),
)
splits={'ppl':['pushA','pullA','legsA','pushB','pullB','legsB'],'ul':['upperA','lowerA','upperB','lowerB'],'full':['fullA','fullB','fullC'],'hybrid':['upperA','lowerA','pushB','pullB','legsB']}
goals=dict(
 strength=dict(name='Get stronger',main=[5,5,5,180],acc=[3,8,10,90]),
 muscle=dict(name='Build muscle',main=[4,6,10,120],acc=[3,10,15,75]),
 fitness=dict(name='Stay fit',main=[3,8,12,75],acc=[3,12,15,45]))
five=dict(A=['squat','bench','row'],B=['squat','ohp','deadlift'],extra=['vpull','core','triceps','biceps'])
lib=dict(exercises=ex,templates=tpl,splits=splits,goals=goals,fiveByFive=five)
open('proto/library.js','w').write('// Generated from the shared exercise library.\nglobalThis.LIB='+json.dumps(lib,separators=(',',':')).replace('},{"id"','},\n{"id"')+';\nif(typeof module!=="undefined")module.exports=globalThis.LIB;\n')
print(len(ex))
