const LESSON_PACKS = [
    {
        id: 'linear',
        name: 'Slope & Intercept',
        url: '/learn/slope-intercept/',
        puzzles: [
            {
                id: 'slope',
                name: 'Tilt the track',
                prompt: 'Change the slope so the track passes through all three stars.',
                start: { x: -8, y: 8 },
                draft: 'y = -0.25x + 1',
                stars: [[-6, 4], [-2, 2], [4, -1]],
                hints: ['The track needs to go down as x moves right, so the slope is negative.',
                    'Between (-6, 4) and (-2, 2), y drops 2 while x increases 4. Try a slope of -0.5.']
            },
            {
                id: 'intercept',
                name: 'Raise the line',
                prompt: 'Keep the same slope and move the whole track up or down.',
                start: { x: -8, y: 8 },
                draft: 'y = -0.25x',
                stars: [[-6, 3.5], [0, 2], [6, 0.5]],
                hints: ['In y = mx + b, b is the height where the line crosses the y-axis.',
                    'The middle star is at (0, 2). Keep -0.25x and set b to 2.']
            },
            {
                id: 'two-points',
                name: 'Build from two points',
                prompt: 'Find a slope and intercept for a line through the stars.',
                start: { x: -8, y: 8 },
                stars: [[-6, 3.5], [-2, 0.5], [4, -4]],
                hints: ['From the first star to the second, rise over run is -3 divided by 4.',
                    'Use slope -0.75. Substituting (-2, 0.5) into y = -0.75x + b gives b = -1.']
            }
        ]
    },
    {
        id: 'quadratic',
        name: 'Parabolas',
        url: '/learn/parabolas/',
        puzzles: [
            {
                id: 'bowl',
                name: 'Build a bowl',
                prompt: 'Make a parabola that guides the marbles through the bottom of the bowl.',
                start: { x: -8, y: 8 },
                draft: 'y = 0.08x^2',
                stars: [[-6, 0.88], [-3, -1.28], [0, -2]],
                hints: ['Keep the positive coefficient of x² so the curve opens up.',
                    'The lowest star is at (0, -2). Subtract 2 to put the vertex there.']
            },
            {
                id: 'shift',
                name: 'Shift the vertex',
                prompt: 'Shift the curve to place the vertex on the lowest star.',
                start: { x: -7, y: 8 },
                draft: 'y = 0.12x^2 - 4',
                stars: [[-5, 1.88], [-2, -2.08], [2, -4]],
                hints: ['Use vertex form y = a(x - h)^2 + k. The vertex is (h, k).',
                    'The lowest star is at (2, -4). Replace x with (x - 2) inside the square.']
            },
            {
                id: 'downward',
                name: 'Turn the curve over',
                prompt: 'Make a track that opens downward and slopes through the stars.',
                start: { x: -2, y: 8 },
                draft: 'y = 0.09(x + 3)^2 + 4',
                stars: [[-1, 3.64], [1, 2.56], [5, -1.76]],
                hints: ['A negative coefficient of the squared term makes the parabola open down.',
                    'Keep the vertex at (-3, 4). Change 0.09 to -0.09.']
            }
        ]
    }
];

const STARTER_PUZZLE = {
    id: 'first-run',
    name: 'Your first run',
    prompt: 'Plot the starter line, then launch the marbles and watch them roll.',
    start: { x: -8, y: 8 },
    draft: 'y = -0.5x + 1',
    stars: [[-6, 4], [-2, 2], [4, -1]],
    hints: ['Press Plot to turn the equation already in the field into a track, then press Launch.']
};

const PUZZLE_MODE = {
    id: 'learn',
    name: 'Learn',
    hint: 'Guided puzzles',
    maxEquations: 3,
    marbleCount: 3,
    timer: 0
};

// Each span has been checked with the game's default launch and rolling physics.
const TRACK_PATTERNS = {
    ramp: { label: 'Downhill ramp', expression: '-0.5*x + 1', span: [-6.5, 7] },
    steep: { label: 'Steep descent', expression: '-0.7*x - 0.4', span: [-6.5, 7] },
    arch: { label: 'Long arc', expression: '0.025*(x - 10)^2 - 5', span: [-6.5, 6] },
    bend: { label: 'S-bend', expression: '-0.006*x^3 - 0.45*x + 0.7', span: [-6.5, 6.5] },
    wave: { label: 'Ripple', expression: '-0.48*x + 0.42*sin(0.7*x) + 0.4', span: [-6.5, 6.5] },
    shallow: { label: 'Gentle slope', expression: '-0.34*x + 1.2', span: [-6.5, 6.5] }
};

const ZEN_PATTERNS = {
    scattered: 'Scatter',
    spiral: 'Spiral',
    sineWave: 'Wave',
    circleArc: 'Circle arc',
    cross: 'Cross',
    staircase: 'Staircase'
};

const DAY_MS = 86400000;

function utcDateKey(time = Date.now()) {
    return new Date(time).toISOString().slice(0, 10);
}

function isDateKey(value) {
    return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
        Number.isFinite(Date.parse(value)) && utcDateKey(Date.parse(value)) === value;
}

function lessonUrl(pack, puzzle) {
    return `/play/?lesson=${pack.id}.${puzzle.id}`;
}
