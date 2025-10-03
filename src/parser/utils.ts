import { SyntaxKind, type Document, type Occurrence, type Range } from './models'

export function isFile(occ: Occurrence) {
  return /\.\w+`\/$/m.test(occ.symbol)
}

export function isLocal(occ: Occurrence) {
  return occ.symbol.startsWith('local')
}

export function occurrencesForRange(
  document: Document, 
  range: Range,
): Occurrence[] {
  let {startLine, startCol, endLine, endCol} = range;

  return document.occurrences.filter((occ) => {
    if (occ.range.startLine < startLine) return false;
    if (occ.range.startLine == startLine && occ.range.startCol < startCol) return false;

    if (occ.range.endLine > endLine) return false;
    if (occ.range.endLine == endLine && occ.range.endCol > endCol) return false;

    return true;
  })
}