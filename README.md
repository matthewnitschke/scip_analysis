# scip_analysis

A cli toolset for running analysis experiments on [SCIP](https://github.com/sourcegraph/scip) files

Also contains some custom parser code that can be helpful when writing analysis against these files in typescript

Much of this repo is just an experiment to see what's feasible with the SCIP file format, and nothing should be considered production ready

## Development

```
bun install

bun ./src/index.ts [command] [options]
```