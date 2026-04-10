const { execSync } = require('child_process');
try {
  const result = execSync('npm.cmd run build', { encoding: 'utf-8' });
  console.log('BUILD SUCCESS:');
  console.log(result);
} catch (e) {
  console.log('BUILD FAILED:');
  console.log(e.stdout);
  console.log(e.stderr);
}
