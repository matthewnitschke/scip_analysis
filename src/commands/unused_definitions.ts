import { SymbolRole } from "../parser/models";
import { parseFromFile } from "../parser/parse";
import { isFile, isLocal } from "../parser/utils";

export default async function (files: string[]) {
  let indexes = await Promise.all(files.map((p) => parseFromFile(p)));

  let allReferences = indexes.flatMap((index) => {
    return index.documents.flatMap((doc) => doc.occurrences);
  }).filter((occ) => occ.symbolRoles != SymbolRole.Definition);

  for (let index of indexes) {
    for (let document of Object.values(index.documents)) {
      let definitions = document.occurrences.filter(
        (occ) => occ.symbolRoles == SymbolRole.Definition
      );

      for (let def of definitions) {
        // skip file definitions, they're not helpful
        if (isFile(def)) continue;

        // skip definitions with relationships. These are overriding things that might be depended upon abstractly
        if (def.symbolInfo.relationship != null) continue;

        // skip local symbols
        if (isLocal(def)) continue;

        if (!allReferences.some((ref) => ref.symbol == def.symbol)) {
          console.log(def.symbol)
        }
      }
    }
  }
}
