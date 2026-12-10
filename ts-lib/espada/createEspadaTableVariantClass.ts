import { ABDField, ABDColumnRef, DataScheme, abdFields as f, TableDefVariant } from "ab-data";
import type TableDef from "ab-data/ts-lib/TableDef.ts";
import abLog from "ab-log";
import fs from "fs";
import path from "path";
import { findPackage, getETable, getETableVariant, type ETable, type ETableVariant } from "./helpers.ts";
import abDataDefToPHPStan from "./abDataDefToPHPStan.ts";
import { getFieldType, getPHPStanType } from "./createEspadaTableClass.ts";
import type { EspadaInfo } from "./sync_Espada_Async.ts";
import type PHPStanTypes from "./PHPStanTypes.ts";

function createEspadaTableVariantClass(scheme: DataScheme, info: EspadaInfo,
        phpStanTypes: PHPStanTypes, packagePaths: Array<string>, tableDefVariant: TableDefVariant): void {
    let eTable = getETable(tableDefVariant.def);
    let eTableVariant = getETableVariant(tableDefVariant);

    let packagePath = findPackage(packagePaths, eTableVariant);
    if (packagePath === null) {
        abLog.warn(`Cannot find tables '${eTableVariant.fullName}' package. Skipping.`);
        return;
    }

    createClass(scheme, info, phpStanTypes, packagePath, eTableVariant, eTable);
    // createClass_Child(packagePath, table);
};
export default createEspadaTableVariantClass;


function createClass(scheme: DataScheme, info: EspadaInfo, phpStanTypes: PHPStanTypes,
        packagePath: string, eTableVariant: ETableVariant, eTable: ETable): void {
    let content = '';
    content += 
`<?php namespace EC\\${eTableVariant.packageName}\\_TableVariants;
defined('_ESPADA') or die(NO_ACCESS);

use E, EC;
use EC\\ABData\\HABTablesHelper;
use EC\\Database;
use EC\\Database\\MDatabase;
use EC\\Database\\TTable;
use EC\\${eTable.packageName}\\_Tables\\_T${eTable.name};
use Override;

/**
 *
 * @phpstan-type _T_TVR${eTableVariant.fullName} array{`;

    for (let [ columnName, field ] of eTableVariant.tableVariant.columns) {
        let phpStanType = getPHPStanType(scheme, field, "select");

        content += `
 *     ${columnName}: ${phpStanType},`;
    }

    for (let [ columnName, field ] of eTableVariant.tableVariant.columns_Extra) {
        let phpStanType = getPHPStanType(scheme, field, "select");

        content += `
 *     ${columnName}?: ${phpStanType},`;
    }

    content += `
 * }

 * @phpstan-type _T_TVR${eTableVariant.fullName}_Variant array{`;

    for (let [ columnName, field ] of eTableVariant.tableVariant.columns) {
        let phpStanType = getPHPStanType(scheme, field, "select");

        content += `
 *     ${columnName}: ${phpStanType},`;
    }

    for (let [ columnName, field ] of eTableVariant.tableVariant.columns_Extra) {
        let phpStanType = getPHPStanType(scheme, field, "select");

        content += `
 *     ${columnName}?: ${phpStanType},`;
    }

    content += `
 *     ...<string,mixed>}
 */
abstract class _T${eTableVariant.name} extends _T${eTable.name} {
    /**
     * @param _T_TVR${eTableVariant.fullName} $row
     * @return _T_TVR${eTableVariant.fullName}
     */
    static public function AssertRow(array $row): array {
        return $row;
    }

    /**
     *
     * @param list<_T_TVR${eTableVariant.fullName}> $rows
     * @return list<_T_TVR${eTableVariant.fullName}>
     */
    static public function AssertRows(array $rows): array {
        return $rows;
    }

    // /*
    //  * @param array|null $row
    //  * @return _T_TVR${eTableVariant.fullName}|null
    //  */
    // static public function CastRow(array|null $row): array|null {
    //     /* phpstan-ignore return.type */
    //     return $row;
    // }

    // /**
    //  * @param array $rows
    //  * @return list<_T_TVR${eTableVariant.fullName}>
    //  */
    // static public function CastRows(array $rows): array {
    //     return $rows;
    // }

    /**
     * @param _T${eTableVariant.name} $table
     * @param _T_TVR${eTableVariant.fullName}_Variant $row
     * @return _T_TVR${eTableVariant.fullName}
     */
    static public function RawVariantRow(TTable $table, array $row): array {
        /* @phpstan-ignore return.type */
        return $table->stripRow($row);
    }


    public function __construct(MDatabase $db, $tablePrefix = '${eTableVariant.tableVariant.def.alias}') {
        parent::__construct($db, $tablePrefix);
    }

    /** 
     * @return _T_TVR${eTableVariant.fullName}|null
     */
     #[Override]
    public function row_ByColumn(string $colName, mixed $colValue, 
            string $groupExtension = '', bool $forUpdate = false): array|null {
        /* @phpstan-ignore return.type */
        return parent::row_ByColumn($colName, $colValue, $groupExtension, $forUpdate);
    }

    /** 
     * @return _T_TVR${eTableVariant.fullName}|null
     */
    #[Override]
    public function row_ByPKs(array $keys, string $groupExtension = '', 
            bool $forUpdate = false): array|null {
        /* @phpstan-ignore return.type */
        return parent::row_ByPKs($keys, $groupExtension, $forUpdate);
    }

    /** 
     * @return _T_TVR${eTableVariant.fullName}|null
     */
    #[Override]
    public function row_Where(array $conditions = [], string $groupExtension = '',
            bool $forUpdate = false): array|null {
        /* @phpstan-ignore return.type */
        return parent::row_Where($conditions, $groupExtension, $forUpdate);
    }

    /** 
     * @return list<_T_TVR${eTableVariant.fullName}>
     * @phpstan-ignore method.childReturnType
     */
    #[Override]
    public function select_ByPKs(array $pks, string $groupExtension = ''): array {
        /* @phpstan-ignore return.type */
        return parent::select_ByPKs($pks, $groupExtension);
    }

    /** 
     * @return list<_T_TVR${eTableVariant.fullName}>
     * @phpstan-ignore method.childReturnType
     */
    #[Override]
    public function select_Where(array $conditions = [], string $groupExtension = '',
            bool $tableOnly = false): array {
        /* @phpstan-ignore return.type */
        return parent::select_Where($conditions, $groupExtension);
    }
}
`
    ;

    fs.writeFileSync(path.join(packagePath, "classes", "_TableVariants", `_T${eTableVariant.name}.php`), 
            content.replaceAll("\n", "\r\n"));
    // abLog.success(`Saved Table: ${eTableVariant.fullName}.`);

    /* PHPStan Types */
    let tablesTypes = phpStanTypes.getSubtypes("TableVariants");
    let tableTypes = tablesTypes.addSubtypes(eTableVariant.fullName);
    let rowTypeNames = [
        `${eTableVariant.fullName}`,
        `${eTableVariant.fullName}_Insert`,
        `${eTableVariant.fullName}_Update`,
        `${eTableVariant.fullName}_Variant`,
    ];
    for (let rowTypeName of rowTypeNames) {
        tableTypes.addType({
            className: `_TV${eTableVariant.name}`,
            classPath: `EC\\${eTableVariant.packageName}\\_TableVariants\\_T${eTableVariant.name}`,
            label: `${rowTypeName}`,
            name: `_T_TVR${rowTypeName}`,
        });
    }
};


// let createClass_Child = (packagePath, table) => {
//     let childClassPath = path.join(packagePath, `classes`, `T${table.name}.php`);
//     if (fs.existsSync(childClassPath))
//         return;

//     let tablePrefix = '';
//     for (let i = 0; i < table.packageName.length; i++) {
//         if (table.packageName[i] === table.packageName[i].toUpperCase())
//             tablePrefix += table.packageName[i].toLowerCase();
//     }
//     tablePrefix += '_';
//     for (let i = 0; i < table.name.length; i++) {
//         if (table.name[i] === table.name[i].toUpperCase())
//             tablePrefix += table.name[i].toLowerCase();
//     }

//     let content = '';
//     content += 
// `<?php namespace EC\\${table.packageName};
// defined('_ESPADA') or die(NO_ACCESS);

// use E, EC,
//     EC\\Database;

// class T${table.name} extends _T${table.name} {

//     public function __construct(EC\\MDatabase $db) {
//         parent::__construct($db, '${tablePrefix}');
//     }

// }
// `
//     ;

//     fs.writeFileSync(childClassPath, content);
//     abLog.success(`Created child for: ${table.fullName}.`);
// };