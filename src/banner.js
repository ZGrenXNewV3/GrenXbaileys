/* ZGrenXNewV3 maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { DEFAULT_CONNECTION_CONFIG } from './Defaults/index.js';

const RESET = '\x1b[0m';
const LINE = '─'.repeat(50);

const STYLES = {
    green: '92',
    yellow: '93',
    white: '97',
    dim: '2'
};

const paintFor = (enabled) => (style, text) => enabled ? `\x1b[${STYLES[style]}m${text}${RESET}` : text;

export const buildStartupBanner = (options = {}) => {
    const env = options.env || process.env;
    const clientVersion = options.clientVersion || DEFAULT_CONNECTION_CONFIG.version;
    const nodeVersion = options.nodeVersion || process.version;
    const enabled = options.color ?? (env.NO_COLOR == null && Boolean(process.stdout.isTTY));
    const paint = paintFor(enabled);
    
    const environment = `NODE_ENV=${env.NODE_ENV || 'development'} · TZ=${env.TZ || Intl.DateTimeFormat().resolvedOptions().timeZone || 'system'}`;

    return [
        paint('yellow', `╭${LINE}╮`),
        `  ${paint('green', 'ZGrenXNewV3')}`,
        `  ${paint('dim', '─'.repeat(48))}`,
        `  ${paint('dim', 'Node       :')} ${paint('white', nodeVersion)} · ${process.platform} ${process.arch}`,
        `  ${paint('dim', 'WA Web     :')} ${paint('white', clientVersion.join('.'))}`,
        `  ${paint('dim', 'Lingkungan :')} ${paint('white', environment)}`,
        paint('yellow', `╰${LINE}╯`)
    ].join('\n');
};

let printed = false;

export const printStartupBanner = (options = {}) => {
    const env = options.env || process.env;
    if (printed || env.ZGRENX_BANNER === '0' || env.ZGRENX_BANNER === 'false') {
        return false;
    }
    printed = true;
    console.log(buildStartupBanner({ ...options, env }));
    return true;
};
