#!/usr/bin/env node

import { Command } from "commander";
import { share } from "./commands/share";
import { pull } from "./commands/pull";

const program = new Command();

program
  .name("envsafe")
  .description("Secure environment variable sharing")
  .version("0.1.0");

program
  .command("share")
  .description("Share an .env file securely")
  .argument("[file]", "Path to the .env file", ".env")
  .option("-e, --expires <time>", "Expiration time (1h, 24h, never)", "24h")
  .option("-o, --viewonce", "View once (single view)")
  .option("-v, --views <number>", "Maximum number of views")
  .action(share);

program
  .command("pull")
  .description("Download and decrypt a shared secret")
  .argument("<url>", "The envsafe share URL")
  .option("-o, --output <file>", "Output file path")
  .action(pull);

program.parse();
