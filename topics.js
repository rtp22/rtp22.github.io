// Teaching, by topic. Three courses. say: one line. m: the moving picture of the course. In each topic: m interactive lectures, v video lectures.
// m: [title, lesson id, file, picture, sentence]. v: [title, YouTube id, 1 if it has a tile on the map].
const TOPICS = [
  { name: "Basic control", say: "Models, PID control and the frequency response, up to the limits of feedback.", m: ["steps", 8.5], topics: [
    { name: "Feedback and PID control", m: [["From pedal to PID", "pedal", "01-from-pedal-to-pid", "Hold a car at 110 km/h by hand, then with P, I and D."]] },
    { name: "Dynamic models and linearisation", m: [["Hired at the Ritz", "ritz", "02-hired-at-the-ritz", "State, linearisation, transfer functions and block diagrams, from a waiter's arm."]], v: [["Convolution systems", "DEPhVr85_bE", 1], ["Ordinary differential equations and delays", "YvoQBjCkbJ8"]] },
    { name: "The Laplace transform", m: [["We don't need t", "laplace", "laplace-explainer", "Solving a differential equation without solving it, on a hoverboard."]], v: [["The Laplace transform", "g14Ived-KM0"], ["Transfer functions", "daCID6jxGB8"], ["The initial value theorem", "kXngQSvXCX0"], ["The final value theorem", "MJkSu2hYWoI"]] },
    { name: "Poles and step responses", m: [["The Contessa's soufflé", "souffle", "03-the-contessas-souffle", "Slow poles, fast poles and the final value, in a dumbwaiter."]] },
    { name: "Pole placement and stability", m: [["The hunting mill", "mill", "05-the-hunting-mill", "Tune the governor of a sawmill, and find the gain at which it starts to swing."]] },
    { name: "Frequency response", m: [["Two worlds of arrows", "arrows", "04-two-worlds-of-arrows", "Signals as sums of rotating arrows, and the Bode plot."]] },
    { name: "The Nyquist criterion and stability margins", m: [["The singing repeater", "repeater", "06-the-singing-repeater", "Keep a 1931 telephone line in tune. With sound."]], v: [["The argument function", "OvOlYscpvl0"], ["The argument principle", "WmfrK4l1TiI"], ["The Nyquist stability criterion", "XRDqbEVO2w0", 1]] },
    { name: "Disturbances, sensitivity and integral action", m: [["The fog crossing", "fog", "07-the-fog-crossing", "Steer a ship to Sassnitz through wind and waves."]], v: [["Design objectives", "sfoVORNWPLc", 1], ["Process disturbances", "sy1wHIgvlEg"], ["Measurement noise", "B7hkxiXSoCg"], ["Process uncertainty", "i-UEBDxYrOg"]] },
    { name: "Fundamental limitations", v: [["The gain-phase relation", "9XCNoZNSarc"], ["Bode's sensitivity integral", "rwOUuSKnm7g", 1], ["Derivation of the sensitivity integral", "i1AQmRSNyg0"]] } ] },
  { name: "State space and optimal control", say: "Controllability, observers and minimum energy.", m: ["shadows", 7], topics: [
    { name: "State-space models", v: [["Finding poles and zeros using state-space methods", "FPPWH797nFk"], ["Transforming state-space coordinates", "-yDxwIIAvNI"], ["Controllability", "60NWSyyxWn8", 1], ["Controllability tests", "KZr9wga7l2U"], ["Reachability of state-space models", "sZHnwjCtV2E"], ["The Kalman decomposition", "bSzdTWeYEBM", 1]] },
    { name: "State feedback and observers", v: [["Pole placement using state feedback", "RHm00y0A5Uc"], ["An introduction to state observers", "Fj4xO0K19fE"], ["Control system design with observers and state feedback", "Yhst4ryoqZY"]] },
    { name: "Least squares and minimum energy", v: [["Least norm problems", "wj3kTL6V7TE"], ["Minimum energy control", "gQwd-zwF2lw"], ["More least squares", "eB0gaVni2co"], ["Optimal estimates of initial conditions", "NewScf5pt18"]] } ] },
  { name: "Nonlinear control", say: "Phase portraits, Lyapunov functions, limit cycles and friction.", m: ["cycle", 6], topics: [
    { name: "Nonlinear models", v: [["Why study nonlinear control?", "XLppI_uCBIo", 1], ["What is a nonlinear system?", "NuF26E-fwW0"], ["Delays and disease spread", "4Cv-Vry4AA0", 1], ["Region of attraction", "rjqn8rX2XxA"]] },
    { name: "Phase portraits", v: [["Phase portraits", "z2iQI9FbIV0", 1], ["Sketching phase portraits", "IBLyIMn4g60"], ["Linear analysis of equilibrium points", "TznsJD-SNpQ"], ["Nodes and saddles", "f_QDBiNMFLE"]] },
    { name: "Linearisation", v: [["Linearisation about a point", "cGOopAXs-vo"], ["Linearisation about trajectories", "xgLXZy6tWAY"], ["Example of linearisation about a trajectory", "66VvzwE2fUs"], ["Spoiler on local asymptotic stability", "tQwjCHumfoM"]] },
    { name: "Lyapunov functions", v: [["Stability definitions", "anpmgx8Lm5Q"], ["What is a Lyapunov function", "uXAx_641FPM", 1], ["The Lyapunov stability theorem", "td-d4Yi-81c"], ["An example using the Lyapunov stability theorem", "WNc7jWAKFTg"], ["Lyapunov stability via Sperner's lemma", "PjwHSDIGsdw", 1]] },
    { name: "The Lur'e problem", v: [["The Lur'e problem", "FrZtWDg1sMI"], ["Putting systems in feedback form", "nRT1N1qA_pg"], ["(Strictly) positive real functions", "uSZwO4tpztg"], ["The KYP lemma and the passivity theorem", "TNYyvZvPoS4"], ["The circle criterion", "UARDZehSgO0", 1]] },
    { name: "Describing functions", v: [["Harmonic balance and the describing function", "IN04Hffdw8M"], ["Harmonic balance and stability", "beIFqwi8Jrw"], ["A describing function example", "4TSZFisE_g0"]] },
    { name: "Limit cycles", v: [["Limit cycles", "3SbaONTk1mU", 1], ["A limit cycle example", "_mikV1d2nO0"], ["Limit cycle examples", "FqS94IYFiRc"], ["Poincaré maps", "nsEISG1dUX8"]] },
    { name: "Friction", v: [["A very brief introduction to friction", "6RpQ5-NhV4c"], ["Hunting", "j3NaOvqhqgw", 1], ["Friction compensation", "AYjMJ_2kXw0"]] },
    { name: "Anti-windup", v: [["Integrator windup", "z-IenBvGoYY"], ["Anti-windup compensation", "QaffgVgcRr0"]] } ] },
];
// The tiles of the map: every interactive lecture under the name of its topic, then the marked videos.
const TAUGHT = TOPICS.map((G) => [...G.topics.flatMap((T) => (T.m || []).map(([t, i, f, say]) => ({ t, s: T.name, topic: T.name, say, k: "Interactive lecture", i, o: `pack/lessons/${f}.html` }))), ...G.topics.flatMap((T) => (T.v || []).map(([t, v]) => ({ t, v, topic: T.name, k: "Video lecture" })))]);
if (typeof module !== "undefined") module.exports = { TOPICS, TAUGHT };
