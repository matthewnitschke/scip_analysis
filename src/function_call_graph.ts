import { SymbolInformation_Kind, SymbolRole, type Index, type Occurrence } from "./parser/models";
import { occurrencesForRange } from "./parser/utils";
import logOnce from "./utils/log_once";

export interface FunctionNode {
  /** The SCIP occurrence for the definition of this [symbol] */
  occurrence: Occurrence,

  /** a list of occurrences that this function references in its body */
  body: Occurrence[]
}

/**
 * Builds a graph representation of all [scip.SymbolInformation.Kind.Function] definitions to 
 * the symbols that are referenced within the body
 * 
 * NOTE: symbols are more than just function calls
 */
export function getFunctionCallGraph(index: Index): Record<string, FunctionNode> {
  let vertices: Record<string, FunctionNode> = {};

  for (let document of index.documents) {
    for (let occ of document.occurrences) {
      if (occ.symbolRoles != SymbolRole.Definition) continue;

      // this is just a function call graph, eventually we'll want to add methods as well
      if (occ.symbolInfo.kind != SymbolInformation_Kind.Function) continue;

      if (!occ.enclosingRange) {
        logOnce(
          `no-enclosing-range:${index.metadata.projectRoot}`, 
          `enclosingRange is missing on occurrences in: ${index.metadata.projectRoot}, unable to build function call graph for this index`
        )
      }

      let occurrences = occurrencesForRange(document, occ.enclosingRange!)
      vertices[occ.symbol] = {
        occurrence: occ,
        body: occurrences.filter((ref) => ref.symbol != occ.symbol)
      }
    }
  }

  return vertices;
}
