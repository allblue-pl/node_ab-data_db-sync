import { ABDField, ABDColumnRef, DataScheme } from "ab-data";
import type TableDef from "ab-data/ts-lib/TableDef.ts";
import type PHPStanTypes from "./PHPStanTypes.ts";
declare function createEspadaTableClass(scheme: DataScheme, phpStanTypes: PHPStanTypes, packagePaths: Array<string>, tableDef: TableDef): void;
export default createEspadaTableClass;
export declare function getFieldType(field: ABDField): string;
export declare function getPHPStanType(scheme: DataScheme, field_: ABDField | ABDColumnRef, type: "select" | "update" | "insert"): string;
