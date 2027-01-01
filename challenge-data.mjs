export const families = {
    line: {name:'Straight line', form:'y = mx + b', params:[['m','Slope',-4,4],['b','Intercept',-8,8]], defaults:[1,0], evaluate:(x,[m,b])=>m*x+b, xs:()=>[-3,0,2,5]},
    quadratic: {name:'Parabola', form:'y = a(x − h)² + k', params:[['a','Curvature',-3,3],['h','Vertex x',-4,4],['k','Vertex y',-8,8]], defaults:[1,0,0], evaluate:(x,[a,h,k])=>a*(x-h)**2+k, xs:([,h])=>[h-2,h-1,h,h+1,h+2]},
    absolute: {name:'Absolute value', form:'y = a|x − h| + k', params:[['a','Arm slope',-4,4],['h','Corner x',-4,4],['k','Corner y',-8,8]], defaults:[1,0,0], evaluate:(x,[a,h,k])=>a*Math.abs(x-h)+k, xs:([,h])=>[h-3,h-1,h,h+2,h+3]},
    exponential: {name:'Exponential', form:'y = a × 2ˣ + k', params:[['a','Scale',-4,4],['k','Baseline',-8,8]], defaults:[1,0], evaluate:(x,[a,k])=>a*2**x+k, xs:()=>[-2,-1,0,1,2,3]},
    sine: {name:'Sine wave', form:'y = a sin(πx/2) + k', params:[['a','Signed amplitude',-5,5],['k','Midline',-8,8]], defaults:[1,0], evaluate:(x,[a,k])=>a*Math.sin(Math.PI*x/2)+k, xs:()=>[-2,-1,0,1,2,3,4]}
};
const c = (id,family,title,context,values,hint,solution,lesson)=>({id,family,title,context,values,hint,solution,lesson});
export const challenges = [
c('sensor','line','Calibrate a temperature sensor','A linear calibration converts a sensor reading x into temperature y in degrees Celsius. Use the data to find the gain and offset; do not assume that zero input means zero temperature.',[2,3],'The reading at x = 0 gives the offset. Compare x = 0 and x = 2.','At x = 0, y = 3 so b = 3. Between x = 0 and x = 2, y rises from 3 to 7, giving m = 4/2 = 2. The model is y = 2x + 3. A constant slope represents a constant calibration gain.','slope-intercept'),
c('cooling','line','Measure a steady cooling trend','In a short period of an experiment, y is a temperature difference in degrees Celsius and x is time relative to a chosen reference. Infer the change per minute, including its sign.',[-1.5,6],'At x = 0 read the intercept; the point at x = 2 tells you how far the temperature fell.','The intercept is 6. Between 0 and 2 minutes the value drops from 6 to 3, so m = (3 − 6)/2 = −1.5. The model is y = −1.5x + 6. This short-time linear model should not be extrapolated indefinitely.','slope-intercept'),
c('budget','line','Recover a fixed charge','A fictional cost model uses x as the number of units relative to a reference order and y as a cost difference. Find the per-unit rate and fixed offset.',[0.75,-2],'The intercept can be negative because these are differences, not total prices.','At x = 0, y = −2. At x = 2, y = −0.5. The slope is 1.5/2 = 0.75. Therefore y = 0.75x − 2. A negative intercept is meaningful only with the stated reference.','slope-intercept'),
c('constant','line','Find the constant signal','A measurement remains unchanged as the input varies. Identify the equation of the horizontal graph rather than forcing a nonzero gradient.',[0,-3],'Subtract any two output values. What does a zero rise imply?','All output values are −3. Hence every rise is zero, m = 0 and b = −3. The entire model is y = −3.','slope-intercept'),
c('bridge','quadratic','Fit a symmetric arch','A scaled arch is represented with vertex form. The targets show both sides of the highest point. Determine the vertex and curvature.',[-0.5,1,5],'The largest y is the vertex. Go one unit to the right and compare heights.','The maximum is at (1, 5): h = 1, k = 5. At x = 2, y = 4.5, so a × 1² = −0.5. Thus y = −0.5(x − 1)² + 5.','parabolas'),
c('dish','quadratic','Reconstruct a bowl profile','A model cross-section of a dish has a lowest point and two rising sides. Match the graph and explain how curvature affects width.',[1.25,-2,-4],'The lowest target gives h and k, then the difference at a distance of 1 gives a.','The vertex is (−2, −4). At x = −1, y = −2.75. So a = (−2.75 + 4)/1² = 1.25. The model is y = 1.25(x + 2)² − 4. A larger positive a gives a narrower bowl.','parabolas'),
c('trajectory','quadratic','Model a turning trajectory','These dimensionless heights follow a parabola over a short interval. Determine the maximum and the curvature. This is a graph fit, not a full projectile simulation.',[-1.5,-1,3],'Find the maximum, then evaluate the drop at a horizontal distance of two.','The vertex is (−1, 3). At x = 1, y = −3. Thus (−3 − 3)/4 = −1.5, giving y = −1.5(x + 1)² + 3.','parabolas'),
c('shallow','quadratic','Find a shallow valley','A smooth valley has a minimum offset from the origin. Determine its translation and the amount it rises per squared unit of distance.',[0.25,3,-2],'Use the central lowest target, then the point two units away.','The minimum is (3, −2). At x = 5, y = −1, so a = 1/4 = 0.25. Hence y = 0.25(x − 3)² − 2.','transformations'),
c('tolerance','absolute','Inspect distance from a tolerance centre','A deviation score increases linearly with distance from a target x. Find the target centre, baseline and rise on either side.',[1.5,2,0],'The V corner is the minimum. The right arm rises by a per unit increase in x.','The corner is (2, 0). At x = 4, y = 3, giving a = 3/2 = 1.5. The model is y = 1.5|x − 2|.','transformations'),
c('roof','absolute','Model a pitched roof section','A stylised roof has two straight sides meeting at a peak. Fit the signed arm slope and peak location to the target coordinates.',[-2,-1,6],'This is an inverted V: a must be negative.','The maximum is (−1, 6). At x = 1, y = 2, so a = (2 − 6)/2 = −2. The roof profile is y = −2|x + 1| + 6. It models only the displayed section.','transformations'),
c('detour','absolute','Reconstruct a distance penalty','The shortest route occurs at a preferred location, but a baseline delay remains. Find the preferred location and the penalty per unit distance.',[0.75,-3,2],'The lowest point identifies the preferred x; compare it with the point two units to the right.','The corner is (−3, 2). At x = −1, y = 3.5, so a = (3.5 − 2)/2 = 0.75. Therefore y = 0.75|x + 3| + 2.','transformations'),
c('rating','absolute','Find a symmetric inverted score','A hypothetical score falls uniformly as an input moves away from an optimum. Recover the optimum and the loss rate.',[-1,0,4],'The centre need not be shifted. Check the sign of the slope on the right.','The corner is (0, 4). At x = 2, y = 2, so a = (2 − 4)/2 = −1. The curve is y = −|x| + 4.','transformations'),
c('growth','exponential','Separate growth from a baseline','An abstract growth series doubles its variable component each step. A constant background is included in every reading. Recover both quantities.',[1.5,2],'At x = 0, y = a + k. At x = 1, y = 2a + k; subtract.','The readings at 0 and 1 are 3.5 and 5. Their difference is a = 1.5. Then k = 3.5 − 1.5 = 2. The model is y = 1.5 × 2ˣ + 2.','exponential-logarithmic'),
c('difference','exponential','Model a growing negative difference','In a signed error model, the variable part doubles at each increment, but the readings become more negative. Fit the scale and baseline.',[-1,4],'A doubling negative component makes consecutive differences negative and twice as large.','At x = 0, y = 3; at x = 1, y = 2. Therefore a = −1 and k = 4. The model y = −2ˣ + 4 has horizontal asymptote y = 4 on the far left.','exponential-logarithmic'),
c('background','exponential','Extract the background level','A synthetic detector signal consists of a doubling contribution plus a negative offset. Use two adjacent readings, then check all other points.',[0.5,-3],'Subtract the value at 0 from the value at 1 to isolate a.','At 0 the reading is −2.5; at 1 it is −2. So a = 0.5 and k = −3. The equation is y = 0.5 × 2ˣ − 3.','exponential-logarithmic'),
c('doubling','exponential','Recover a larger exponential scale','An experiment uses a fixed factor of two for each unit increase in x. Find the scale and offset. Compare the differences between consecutive integer inputs.',[2.25,0.5],'Use two adjacent readings at x = 0 and 1, where the powers are 1 and 2.','At x = 0, y = 2.75; at x = 1, y = 5. Thus a = 2.25 and k = 0.5. The model is y = 2.25 × 2ˣ + 0.5.','exponential-logarithmic'),
c('vibration','sine','Recover a vibration signal','A dimensionless periodic signal is modelled with a period of four input units and fixed phase. Recover the signed amplitude and mean level.',[2,1],'At x = 0 the sine is zero. At x = 1 it equals 1.','At x = 0, y = 1, giving k = 1. At x = 1, y = 3, giving a = 2. Then y = 2 sin(πx/2) + 1. Period = 4.','waves'),
c('inverted','sine','Identify an inverted oscillation','The signal starts by moving below its midline rather than above it. The period and phase are fixed; identify the signed scale.',[-3,2],'At x = 1 the graph is at its trough, so a is negative.','The midline at 0 is 2. At 1, the value is −1, hence a = −3. The model is y = −3 sin(πx/2) + 2; the amplitude magnitude is 3.','waves'),
c('offset-wave','sine','Find the offset of a small wave','A low-amplitude periodic measurement oscillates around a nonzero reference. Fit the midline and signed amplitude without changing the fixed period.',[0.75,-2],'The midline is at x = 0 and 2. Compare to the value at 1.','At x = 0, y = −2. At 1, y = −1.25. Thus a = 0.75, k = −2 and y = 0.75 sin(πx/2) − 2.','waves'),
c('wave-phase','sine','Check the opposite half-cycle','A fixed-phase waveform has a positive peak at x = 3. Identify the parameters and verify the opposite peak at x = 1.',[-1.5,0],'At x = 3, sin(3π/2) = −1; at x = 1 the sine is +1.','At x = 0 y = 0, so k = 0. At x = 3 y = 1.5, so −a = 1.5 and a = −1.5. At x = 1 the model predicts −1.5, as observed.','waves')
];
export const round = n => Math.round(n*1e8)/1e8;
export function targets(problem){
    const f=families[problem.family];
    return f.xs(problem.values).map(x=>[x,round(f.evaluate(x,problem.values))]);
}
export function validValues(family, values, builder=false){
    const f=Object.hasOwn(families,family) ? families[family] : null;
    return !!f && Array.isArray(values) && values.length===f.params.length &&
        values.every((n,i)=>typeof n==='number' && Number.isFinite(n) && n>=f.params[i][2] && n<=f.params[i][3]) &&
        (!builder || family==='line' || values[0]!==0);
}
export function parseNumber(s){
    const number='[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
    if(typeof s!=='string'||s.trim().length>48)return NaN;
    const m=s.trim().match(new RegExp('^('+number+')(?:\\s*/\\s*('+number+'))?$'));
    if(!m)return NaN;
    return m[2]===undefined?Number(m[1]):Number(m[1])/Number(m[2]);
}
export function check(problem,values){
    if(!validValues(problem.family,values))return {ok:false,errors:[]};
    const f=families[problem.family];
    const errors=targets(problem).map(([x,y])=>round(f.evaluate(x,values)-y));
    return {ok:errors.every(e=>Math.abs(e)<=0.0001),errors};
}
export function customFromToken(token){
    if(typeof token!=='string'||token.length>100)return null;
    const [family,...parts]=token.split(',');
    if(parts.some(p=>p.trim()===''))return null;
    const values=parts.map(parseNumber);
    if(!validValues(family,values,true)||values.some(v=>Math.abs(v*4-Math.round(v*4))>1e-8))return null;
    return {id:'custom',family,title:'Shared graph challenge',context:'Recover the coefficients from the target coordinates. Match all of the points to check your answer.',values,hint:'Use the target at a vertex, corner or zero input to isolate a coefficient first, then compare another point.',solution:'One solution uses '+families[family].params.map(([symbol],i)=>symbol+' = '+values[i]).join(', ')+'. Substitute each target input to verify the fit.',lesson:null};
}
export function dailyIndex(date=new Date()){
    return (Math.floor(date.getTime()/86400000)%challenges.length+challenges.length)%challenges.length;
}
