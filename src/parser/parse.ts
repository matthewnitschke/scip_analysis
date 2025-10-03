import { $ } from "bun";
// import { scip as proto } from "./scip_models";
import * as proto from './gen/scip';
import type { Index, Document, Occurrence, Relationship, Range } from "./models";
import { readFile } from 'fs/promises';

export async function parseFromFile(path: string): Promise<Index> {
  return parseFromBuffer(await readFile(path));
}

export async function parseFromBuffer(buff: Buffer): Promise<Index> {
  let data = proto.Index.decode(buff)

  return {
    metadata: {
      projectRoot: data.metadata?.projectRoot,
      toolInfo: {
        name: data.metadata?.toolInfo?.name,
        version: data.metadata?.toolInfo?.version,
        arguments: data.metadata?.toolInfo?.arguments,
      },
    },
    documents: data.documents.map((doc) => ({
      language: doc.language,
      relativePath: doc.relativePath,
      occurrences: doc.occurrences.map<Occurrence | undefined>((occ) => {
        let definition = doc.symbols.find((sym) => sym.symbol == occ.symbol)
          ?? data.externalSymbols.find((sym) => sym.symbol == occ.symbol)
        
        if (!definition) {
          console.error(`Unable to find definition for ${occ.symbol}. Skipping its declaration in the parsed data`)
          return undefined;
        }
        
        return {
          symbol: occ.symbol,
          range: _translateRange(occ.range)!,
          enclosingRange: _translateRange(occ.enclosingRange),
          symbolRoles: occ.symbolRoles,
          diagnostics: [],
          syntaxKind: occ.syntaxKind,
          symbolInfo: {
            documentation: definition.documentation,
            kind: definition.kind,
            relationship: _parseRelationships(definition)
          }
        }
      }).filter((occ) => !!occ),
    })),
  };
}

function _parseRelationships(sym: proto.SymbolInformation): Relationship | undefined {
  if (sym.relationships == null || sym.relationships.length == 0) return undefined;

  const _translate = (s: proto.Relationship): Relationship => ({
    symbol: s.symbol,
    isReference: s.isReference,
    isImplementation: s.isImplementation,
    isTypeDefinition: s.isTypeDefinition,
    isDefinition: s.isDefinition,
  })

  let root = _translate(sym.relationships[0]!);
  
  let current = root;
  for (let rel of sym.relationships.slice(1)) {
    current.parent = _translate(rel);
    current = current.parent;
  }

  return root;
}

function _translateRange(range: number[] | undefined): Range | undefined {
  if (range == undefined || range.length == 0) return undefined;

  if (range.length == 3) {
    let [startLine, startCol, endCol] = range as [number, number, number];
    return {startLine, startCol, endLine: startLine, endCol};
  } else if (range.length == 4) {
    let [startLine, startCol, endLine, endCol] = range as [number, number, number, number];
    return {startLine, startCol, endLine, endCol};
  } else {
    throw Error(`Range has incorrect number of elements: ${range}`)
  }
}