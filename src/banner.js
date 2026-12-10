/* GrenX Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { existsSync, readFileSync } from 'fs';
import { sep } from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_CONNECTION_CONFIG } from './Defaults/index.js';

const RESET = '\x1b[0m';
const LINE = '─'.repeat(60);

const STYLES = {
    red: '91',
    green: '92',
    yellow: '93',
    white: '97',
    dim: '2'
};

const readPackage = () => {
    try {
        return JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    }
    catch {
        return { name: '@ZGrenXNewV3/GrenXbaileys', version: 'unknown', engines: {} };
    }
};

const detectSource = () => {
    const location = fileURLToPath(import.meta.url);
    if (location.includes(`${sep}node_modules${sep}`)) {
        return 'npm';
    }
    try {
        if (existsSync(new URL('../.git', import.meta.url))) {
            return 'github';
        }
    }
    catch {
        return 'local';
    }
    return 'local';
};

const minimumNode = (engines = {}) => {
    const match = /(\d+)/.exec(engines.node || '');
    return match ? Number(match[1]) : null;
};

const paintFor = (enabled) => (style, text) => enabled ? `\x1b[${STYLES[style]}m${text}${RESET}` : text;

export const buildStartupBanner = (options = {}) => {
    const pkg = options.packageJson || readPackage();
    const env = options.env || process.env;
    const source = options.source || detectSource();
    const clientVersion = options.clientVersion || DEFAULT_CONNECTION_CONFIG.version;
    const nodeVersion = options.nodeVersion || process.version;
    const enabled = options.color ?? (env.NO_COLOR == null && Boolean(process.stdout.isTTY));
    const paint = paintFor(enabled);
    
    const minimum = minimumNode(pkg.engines);
    const nodeMajor = Number(nodeVersion.replace(/^v/, '').split('.')[0]);
    const nodeOk = minimum === null || nodeMajor >= minimum;
    
    const name = pkg.name || '@ZGrenXNewV3/GrenXbaileys';
    const version = pkg.version || 'unknown';
    const nodeStatus = nodeOk
        ? paint('green', '[OK]')
        : paint('red', `[BUTUH >=${minimum}]`);
        
    const environment = [`NODE_ENV=${env.NODE_ENV || 'development'}`, `TZ=${env.TZ || Intl.DateTimeFormat().resolvedOptions().timeZone || 'system'}`].join(' · ');

    return [
        paint('yellow', `╭${LINE}╮`),
        `  ${paint('green', 'GRENX BAILEYS')} ${paint('dim', `v${version}`)}`,
        `  ${paint('dim', '─'.repeat(58))}`,
        `  ${paint('dim', 'Paket      :')} ${paint('white', name)} ${paint('dim', `(${source})`)}`,
        `  ${paint('dim', 'Node       :')} ${paint('white', nodeVersion)} · ${process.platform} ${process.arch} ${nodeStatus}`,
        `  ${paint('dim', 'WA Web     :')} ${paint('white', clientVersion.join('.'))}`,
        `  ${paint('dim', 'Lingkungan :')} ${paint('white', environment)}`,
        paint('yellow', `╰${LINE}╯`)
    ].join('\n');
};

let printed = false;

export const printStartupBanner = (options = {}) => {
    const env = options.env || process.env;
    if (printed || env.GRENX_BANNER === '0' || env.GRENX_BANNER === 'false') {
        return false;
    }
    printed = true;
    console.log(buildStartupBanner({ ...options, env }));
    return true;
};
