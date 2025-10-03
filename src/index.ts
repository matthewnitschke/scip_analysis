import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

import unusedDefinitions from './commands/unused_definitions';
import functionDeleteMetrics from './commands/function_delete_metrics';

yargs(hideBin(process.argv))
  .command(
    'unused-definitions [files...]', 
    'analyzes SCIP files for unused definitions',
    () => {},
    (argv) => unusedDefinitions(argv.files as string[])
  )
  .command(
    'function-delete-metrics <file>',
    'given a function, detects the amount of deletable code if it were to be removed',
    (yargs) => yargs
      .option('symbol', {}),
    (argv) => functionDeleteMetrics(argv.file as string, argv.symbol as string)
  )
  .parse();