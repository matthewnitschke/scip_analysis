import { SymbolRole, SyntaxKind, SymbolInformation_Kind, Severity, DiagnosticTag } from './gen/scip'

export { SymbolRole, SyntaxKind, SymbolInformation_Kind, Severity, DiagnosticTag };

export type Range = { startLine: number, startCol: number, endLine: number, endCol: number}

export interface Index {
  metadata: {
    projectRoot: string | undefined;
    toolInfo: {
      name: string | undefined;
      version: string | undefined;
      arguments: string[] | undefined;
    };
  };

  /** { relative_path: document } */
  documents: Document[];
}

export interface Document {
  language: string;
  relativePath: string;
  occurrences: Occurrence[];
}

export interface Occurrence {
  range: Range;
  symbol: string,
  symbolInfo: SymbolInformation;
  symbolRoles: SymbolRole;
  syntaxKind: SyntaxKind;
  diagnostics: {
    severity: Severity,
    code: string,
    message: string,
    source: string,
    tags: DiagnosticTag[],
  }[];
  enclosingRange?: Range;
}

export interface SymbolInformation {
  documentation: string[];
  kind: SymbolInformation_Kind;
  relationship?: Relationship;
}

export interface Relationship {
  symbol: string;
  isReference: boolean;
  isImplementation: boolean;
  isTypeDefinition: boolean;
  isDefinition: boolean;
  parent?: Relationship;
}