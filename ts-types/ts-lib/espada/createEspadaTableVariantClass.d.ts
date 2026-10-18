import { DataScheme, TableDefVariant } from "ab-data";
import type { EspadaInfo } from "./sync_Espada_Async.ts";
import type PHPStanTypes from "./PHPStanTypes.ts";
declare function createEspadaTableVariantClass(scheme: DataScheme, info: EspadaInfo, phpStanTypes: PHPStanTypes, packagePaths: Array<string>, tableDefVariant: TableDefVariant): void;
export default createEspadaTableVariantClass;
