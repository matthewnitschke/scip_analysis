import chalk from "chalk";
import { getFunctionCallGraph, type FunctionNode } from "../function_call_graph";
import { parseFromFile } from "../parser/parse";
import { SymbolRole, type Range } from "../parser/models";

export default async function functionDeleteMetrics(file: string, functionSymbol: string) {
  let index = await parseFromFile(file);

  let allReferences = index.documents
    .flatMap((doc) => doc.occurrences)
    .filter((occ) => occ.symbolRoles != SymbolRole.Definition)

  let callGraph = getFunctionCallGraph(index);

  let rootNode = callGraph[functionSymbol];
  if (!rootNode) {
    console.error(chalk.red(`ERROR: Unable to find function symbol in call graph`))
    process.exit(1);
  }

  let subgraph = getSubgraph(functionSymbol, callGraph);

  console.log(`Total Subgraph is`)
  console.log(` - ${Object.keys(subgraph).length} nodes`)
  console.log(` - ${Object.values(subgraph).reduce((acc, node) => acc + lineCountForRange(node.occurrence.enclosingRange!), 0)} lines`)

  console.log('')
  console.log('')
}

function getSubgraph(symb: string, graph: Record<string, FunctionNode>): Record<string, FunctionNode> {
    if (!graph[symb]) return {};

    let res = { [symb]: graph[symb] }
    for (let occ of graph[symb]!.body) {
        res = Object.assign(res, getSubgraph(occ.symbol, graph))
    }
    return res;
}

function lineCountForRange(range: Range) {
  return (range.endLine - range.startLine) + 1
}