import { RequestDef } from "ab-data";
import type { DataScheme } from "ab-data";
import type PHPStanTypes from "./PHPStanTypes.ts";
import type { EspadaInfo } from "./sync_Espada_Async.ts";
declare function createEspadaRequestClass(scheme: DataScheme, info: EspadaInfo, phpStanTypes: PHPStanTypes, requestName: string, requestDef: RequestDef): void;
export default createEspadaRequestClass;
