import chalk from "chalk";

let loggedKeys = new Set();

export default function logOnce(key: string, str: string, level: 'info' | 'error' = 'error') {
  if (loggedKeys.has(key)) return;
  loggedKeys.add(key);

  if (level == 'error') {
    console.error(chalk.red(`ERROR: ${str}`));
  } else {
    console.log(str)
  }
}