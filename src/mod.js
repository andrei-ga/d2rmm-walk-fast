const charstatsFilename = "global\\excel\\charstats.txt";
const monstatsFilename  = "global\\excel\\monstats.txt";

function toNumber(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
}
function clampInt(n, min, max) {
    n = Math.round(n);
    return Math.max(min, Math.min(max, n));
}

function safeReadTsv(D2RMM, filename) {
    try { return D2RMM.readTsv(filename); } catch (e) { return null; }
}
function safeWriteTsv(D2RMM, filename, data) {
    if (data) D2RMM.writeTsv(filename, data);
}

const charstats = safeReadTsv(D2RMM, charstatsFilename);
if (charstats) {
    charstats.rows.forEach((row) => {
        const walk = toNumber(row.WalkVelocity);
        const run  = toNumber(row.RunVelocity);
        const drain = toNumber(row.RunDrain);

        const newWalk = clampInt(walk * config.walkMult, 1, 255);
        row.WalkVelocity = String(newWalk);

        if (config.matchRunToWalk) {
            row.RunVelocity = String(newWalk);
        } else {
            row.RunVelocity = String(run);
        }

        row.RunDrain = String(clampInt(drain * config.runDrainMult, 0, 255));
    });

    safeWriteTsv(D2RMM, charstatsFilename, charstats);
}

// Druid forms
const monstats = safeReadTsv(D2RMM, monstatsFilename);
if (monstats) {
    monstats.rows.forEach((row) => {
        if (row.Id === 'bear' || row.Id === 'wolf') {
            if (row.Velocity !== undefined) {
                const v = toNumber(row.Velocity);
                row.Velocity = String(clampInt(v * config.walkMult, 1, 255));
            }
            if (row.Run !== undefined) {
                const r = toNumber(row.Run);
                row.Run = String(clampInt(r * (config.matchRunToWalk ? config.walkMult : 1.0), 1, 255));
            }
        }
    });

    safeWriteTsv(D2RMM, monstatsFilename, monstats);
}
