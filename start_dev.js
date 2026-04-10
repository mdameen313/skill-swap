const { spawn } = require('child_process');
const fs = require('fs');

const out = fs.openSync('dev_stdout.log', 'w');
const err = fs.openSync('dev_stderr.log', 'w');

const child = spawn('npm.cmd', ['run', 'dev'], {
  detached: true,
  stdio: [ 'ignore', out, err ]
});

child.unref();
console.log('Started dev server');
