const { execSync } = require('child_process');
const fs = require('fs');

try {
  const result = execSync('npm.cmd run build', { encoding: 'utf-8' });
  fs.writeFileSync('build_result.txt', 'BUILD SUCCESS:\n' + result);
} catch (e) {
  fs.writeFileSync('build_result.txt', 'BUILD FAILED:\n' + e.stdout + '\n' + e.stderr);
}
