#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const chalk_1 = __importDefault(require("chalk"));
const diff_1 = require("./diff");
const program = new commander_1.Command();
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
    .action((file1, file2, options) => {
    try {
        const content1 = fs.readFileSync(path.resolve(file1), 'utf-8');
        const content2 = fs.readFileSync(path.resolve(file2), 'utf-8');
        const obj1 = JSON.parse(content1);
        const obj2 = JSON.parse(content2);
        const result = (0, diff_1.diffJson)(obj1, obj2, { strict: options.strict ?? false });
        if (result.added.length === 0 && result.removed.length === 0 && result.changed.length === 0) {
            console.log('No differences found.');
            process.exit(0);
        }
        let exitCode = 0;
        if (options.type === 'all' || options.type === 'added') {
            for (const item of result.added) {
                exitCode = 1;
                console.log(chalk_1.default.green(`+ ${item.path}${item.value !== undefined ? ` = ${JSON.stringify(item.value)}` : ''}`));
            }
        }
        if (options.type === 'all' || options.type === 'removed') {
            for (const item of result.removed) {
                exitCode = 1;
                console.log(chalk_1.default.red(`- ${item.path}${item.value !== undefined ? ` = ${JSON.stringify(item.value)}` : ''}`));
            }
        }
        if (options.type === 'all' || options.type === 'changed') {
            for (const item of result.changed) {
                exitCode = 1;
                console.log(chalk_1.default.yellow(`~ ${item.path}`));
                console.log(chalk_1.default.red(`  - ${JSON.stringify(item.oldValue)}`));
                console.log(chalk_1.default.green(`  + ${JSON.stringify(item.newValue)}`));
            }
        }
        process.exit(exitCode);
    }
    catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
});
program.parse();
