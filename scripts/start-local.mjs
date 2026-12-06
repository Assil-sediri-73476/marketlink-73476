import {spawn} from 'node:child_process';
import path from 'node:path';
const child=spawn(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','dev','--config','dist/server/wrangler.json','--local','--persist-to','.wrangler/state','--ip','127.0.0.1','--inspector-port','0','--env-file',path.resolve('.dev.vars'),...process.argv.slice(2)],{stdio:'inherit'});
child.on('exit',code=>process.exit(code??1));
