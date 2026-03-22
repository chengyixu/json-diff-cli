#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';
import { diffJson } from './diff';

const program = new Command();

program
  .name('json-diff')
  .description('Visually diff two JSON files or objects with colorized output')
  .version('1.0.0')
  .argument('<file1>', 'First JSON file')
  .argument('<file2>', 'Second JSON file')
  .option('-s, --strict', 'Strict comparison (NaN !== NaN, -0 !== +0)')
  .option('-t, --type <type>', 'Show only changes of type: added, removed, changed', 'all')
  .option('--color', 'Force color output (auto-detect by default)')
  .option('--no-color', 'Disable color output')
  .action((file1: string, file2: string, options: { strict?: boolean; type?: string; color?: boolean }) => {
    try {
      const content1 = fs.readFileSync(path.resolve(file1), 'utf-8');
      const content2 = fs.readFileSync(path.resolve(file2), 'utf-8');

      const obj1 = JSON.parse(content1);
      const obj2 = JSON.parse(content2);

      const result = diffJson(obj1, obj2, { strict: options.strict ?? false });

      if (result.added.length === 0 && result.removed.length === 0 && result.changed.length === 0) {
        console.log('No differences found.');
        process.exit(0);
      }

      let exitCode = 0;

      if (options.type === 'all' || options.type === 'added') {
        for (const item of result.added) {
          exitCode = 1;
          console.log(chalk.green(`+ ${item.path}${item.value !== undefined ? ` = ${JSON.stringify(item.value)}` : ''}`));
        }
      }

      if (options.type === 'all' || options.type === 'removed') {
        for (const item of result.removed) {
          exitCode = 1;
          console.log(chalk.red(`- ${item.path}${item.value !== undefined ? ` = ${JSON.stringify(item.value)}` : ''}`));
        }
      }

      if (options.type === 'all' || options.type === 'changed') {
        for (const item of result.changed) {
          exitCode = 1;
          console.log(chalk.yellow(`~ ${item.path}`));
          console.log(chalk.red(`  - ${JSON.stringify(item.oldValue)}`));
          console.log(chalk.green(`  + ${JSON.stringify(item.newValue)}`));
        }
      }

      process.exit(exitCode);
    } catch (error: any) {
      console.error(`Error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
