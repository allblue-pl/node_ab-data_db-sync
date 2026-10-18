import { ABDField, ABDColumnRef, DataScheme, abdFields as f } from "ab-data";
import type TableDef from "ab-data/ts-lib/TableDef.ts";
import abLog from "ab-log";
import fs from "fs";
import path from "path";
import { findPackage, getETable, type ETable } from "./helpers.ts";
import abDataDefToPHPStan from "./abDataDefToPHPStan.ts";
import type PHPStanTypes from "./PHPStanTypes.ts";
import type { EspadaInfo } from "./sync_Espada_Async.ts";

function createEspadaTableClass(scheme: DataScheme, phpStanTypes: PHPStanTypes, 
        packagePaths: Array<string>, tableDef: TableDef): void {
    let eTable = getETable(tableDef);

    let packagePath = findPackage(packagePaths, eTable);
    if (packagePath === null) {
        abLog.warn(`Cannot find tables '${eTable.fullName}' package. Skipping.`);
        return;
    }

    try {
        createClass(scheme, phpStanTypes, packagePath, eTable);
    } catch (e) {
        console.error(abLog.cError(`Error creating espada table '${eTable.fullName}'.`), e);
    }
    // createClass_Child(packagePath, table);
};
export default createEspadaTableClass;


function createClass(scheme: DataScheme, phpStanTypes: PHPStanTypes, 
        packagePath: string, eTable: ETable): void {
    let pks_Arr = [];
    for (let pk of eTable.table.pks)
        pks_Arr.push(`'${pk}'`);
    let pks_Str = pks_Arr.join(', ');

    let content = '';
    content += 
`<?php namespace EC\\${eTable.packageName}\\_Tables;
defined('_ESPADA') or die(NO_ACCESS);

use E, EC;
use EC\\ABData\\HABTablesHelper;
use EC\\Database;
use EC\\Database\\MDatabase;
use EC\\Database\\TTable;
use Override;

/**
 *
 * @phpstan-type _T_TR${eTable.fullName} array{`;

    for (let [ columnName, column ] of eTable.table.columns) {
        let phpStanType = getPHPStanType(scheme, column.field, "select");

        content += `
 *     ${columnName}: ${phpStanType},`;
    }

    for (let [ columnName, column ] of eTable.table.columns_Extra) {
        let phpStanType = getPHPStanType(scheme, column.field, "select");

        content += `
 *     ${columnName}?: ${phpStanType},`;
    }

    content += `
 * }
 * @phpstan-type _T_TR${eTable.fullName}_Insert array{`;

    for (let [ columnName, column ] of eTable.table.columns) {
        let phpStanType = getPHPStanType(scheme, column.field, "insert");

        content += `
 *     ${columnName}: ${phpStanType},`;
    }

    content += `
 * }
 * @phpstan-type _T_TR${eTable.fullName}_Update array{`;

    for (let [ columnName, column ] of eTable.table.columns) {
        let phpStanType = getPHPStanType(scheme, column.field, "update");

        content += `
 *     ${columnName}?: ${phpStanType},`;
    }

    content += `
 * }
 * @phpstan-type _T_TR${eTable.fullName}_Variant array{`;

    for (let [ columnName, column ] of eTable.table.columns) {
        let phpStanType = getPHPStanType(scheme, column.field, "select");

        content += `
 *     ${columnName}: ${phpStanType},`;
    }

    for (let [ columnName, column ] of eTable.table.columns_Extra) {
        let phpStanType = getPHPStanType(scheme, column.field, "select");

        content += `
 *     ${columnName}?: ${phpStanType},`;
    }

    content += `
 *     ...<string,mixed>}
 */
class _T${eTable.name} extends TTable {
    /**
     *
     * @param _T_TR${eTable.fullName} $row
     * @return _T_TR${eTable.fullName}
     */
    static public function AssertRow(array $row): array {
        return $row;
    }

    /**
     *
     * @param _T_TR${eTable.fullName}_Insert $row
     * @return _T_TR${eTable.fullName}_Insert
     */
    static public function AssertRow_Insert(array $row): array {
        return $row;
    }

    /**
     *
     * @param _T_TR${eTable.fullName}_Update $row
     * @return _T_TR${eTable.fullName}_Update
     */
    static public function AssertRow_Update(array $row): array {
        return $row;
    }

    /**
     *
     * @param list<_T_TR${eTable.fullName}> $rows
     * @return list<_T_TR${eTable.fullName}>
     */
    static public function AssertRows(array $rows): array {
        return $rows;
    }

    // /**
    //  *
    //  * @param array|null $row
    //  * @return _T_TR${eTable.fullName}|null
    //  */
    // static public function CastRow(array|null $row): array|null {
    //     /* phpstan-ignore return.type */
    //     return $row;
    // }

    // /**
    //  *
    //  * @param array $rows
    //  * @return list<_T_TR${eTable.fullName}>
    //  */
    // static public function CastRows(array $rows): array {
    //     return $rows;
    // }

    /**
     *
     * @param _T_TR${eTable.fullName}_Variant $row
     * @return _T_TR${eTable.fullName}
     */
    static public function RawRow(MDatabase $db, array $row): array {
        $table = new _T${eTable.name}($db);

        /* @phpstan-ignore return.type */
        return $table->stripRow($row);
    }


    public function __construct(MDatabase $db, $tablePrefix = '${eTable.table.alias}') {
        parent::__construct($db, '${eTable.fullName}', $tablePrefix);

        $this->setColumns([`
    ;

    for (let [ columnName, column ] of eTable.table.columns) {
        content += `
            ` + getFieldDeclaration(columnName, scheme.parseField(
                    eTable.table.getColumn(columnName).field));
    }

    content += `
        ]);
        $this->setPKs([ ${pks_Str} ]);
`
    ;

    for (let [ columnName, column ] of eTable.table.columns) {
        if (column.field instanceof f.ABDJSON || column.field instanceof f.ABDData) {
            content += `
        $this->setColumnParser_JSON("${columnName}");`;
        }
    }

    content += `

        HABTablesHelper::SetTableVFields($this);
    }

    /** 
     * @return _T_TR${eTable.fullName}|null
     */
     #[Override]
    public function row_ByColumn(string $colName, mixed $colValue, 
            string $groupExtension = '', bool $forUpdate = false): array|null {
        /* @phpstan-ignore return.type */
        return parent::row_ByColumn($colName, $colValue, $groupExtension, $forUpdate);
    }

    /** 
     * @return _T_TR${eTable.fullName}|null
     */
    #[Override]
    public function row_ByPKs(array $keys, string $groupExtension = '', 
            bool $forUpdate = false): array|null {
        /* @phpstan-ignore return.type */
        return parent::row_ByPKs($keys, $groupExtension, $forUpdate);
    }

    /** 
     * @return _T_TR${eTable.fullName}|null
     */
    #[Override]
    public function row_Where(array $conditions = [], string $groupExtension = '',
            bool $forUpdate = false): array|null {
        /* @phpstan-ignore return.type */
        return parent::row_Where($conditions, $groupExtension, $forUpdate);
    }

    /** 
     * @return list<_T_TR${eTable.fullName}>
     */
    #[Override]
    public function select_ByPKs(array $pks, string $groupExtension = ''): array {
        return parent::select_ByPKs($pks, $groupExtension);
    }

    /** 
     * @return list<_T_TR${eTable.fullName}>
     */
    #[Override]
    public function select_Where(array $conditions = [], string $groupExtension = '',
            bool $tableOnly = false): array {
        return parent::select_Where($conditions, $groupExtension);
    }

    /** 
     * @return _T_TR${eTable.fullName}
     */
    #[Override]
    public function stripRow_TableColumnsOnly(array $row): array {
        /* @phpstan-ignore return.type */
        return parent::stripRow_TableColumnsOnly($row);
    }
}
`
    ;

    fs.writeFileSync(path.join(packagePath, "classes", "_Tables", `_T${eTable.name}.php`), 
            content.replaceAll("\n", "\r\n"));
    // abLog.success(`Saved Table: ${eTable.fullName}.`);

    /* PHPStan Types */
    let tablesTypes = phpStanTypes.getSubtypes("Tables");
    let tableTypes = tablesTypes.addSubtypes(eTable.fullName);
    let rowTypeNames = [
        `${eTable.fullName}`,
        `${eTable.fullName}_Insert`,
        `${eTable.fullName}_Update`,
        `${eTable.fullName}_Variant`,
    ];
    for (let rowTypeName of rowTypeNames) {
        tableTypes.addType({
            className: `_T${eTable.name}`,
            classPath: `EC\\${eTable.packageName}\\_Tables\\_T${eTable.name}`,
            label: `${rowTypeName}`,
            name: `_T_TR${rowTypeName}`,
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

function getFieldDeclaration(columnName: string, field: ABDField): string {
    return `'${columnName}' => new Database\\F` + getFieldType(field) + ', ';
}

export function getFieldType(field: ABDField): string {
    // Array
    if (field instanceof f.ABDAutoIncrementId)
        return `Long(${field.notNull})`;
    else if (field instanceof f.ABDBlob)
        return `Blob(${field.notNull}, ${field.type})`;
    else if (field instanceof f.ABDBool)
        return `Bool(${field.notNull})`;
    else if (field instanceof f.ABDData)
        return `Text(${field.notNull}, 'medium')`;
    else if (field instanceof f.ABDDate)
        return `Date(${field.notNull})`;
    else if (field instanceof f.ABDDateTime)
        return `DateTime(${field.notNull})`;
    else if (field instanceof f.ABDEnum) {
        let values_Str = field.values.map((value) => `"${value}"`).join(", ");
        return `Enum(${field.notNull}, [ ${values_Str} ])`;
    // Double
    } else if (field instanceof f.ABDFloat)
        return `Float(${field.notNull})`;
    else if (field instanceof f.ABDId)
        return `Long(true)`;
    else if (field instanceof f.ABDIdRef)
        return `Long(${field.notNull})`;
    else if (field instanceof f.ABDInt)
        return `Int(${field.notNull}, ${field.unsigned})`;
    else if (field instanceof f.ABDJSON)
        return `Text(${field.notNull}, 'medium')`;
    else if (field instanceof f.ABDLong)
        return `Long(${field.notNull})`;
    // Object
    else if(field instanceof f.ABDString)
        return `String(${field.notNull}, ${field.size})`;
    else if (field instanceof f.ABDTime)
        return `Time(${field.notNull})`;
    else if(field instanceof f.ABDText)
        return `Text(${field.notNull}, '${field.type}')`;

    abLog.warn(`Unsupported field:`, field.getType());
    throw new Error('Unsupported field.');
}

export function getPHPStanType(scheme: DataScheme, field_: ABDField|ABDColumnRef,
        type: "select"|"update"|"insert"): string {
    let field = scheme.parseField(field_);

    // Array
    if (field instanceof f.ABDAutoIncrementId)
        return `int` + (type !== "select" ? "|null" : "");
    else if (field instanceof f.ABDBlob)
        return `string`;
    else if (field instanceof f.ABDBool)
        return `bool` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDData)
        return abDataDefToPHPStan.parseType(scheme, field.dataDef, " *     ") + 
                (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDDate)
        return `int` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDDateTime)
        return `int` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDEnum) {
        let values_Str = field.values.map((value) => `"${value}"`);
        return values_Str.join("|") + (field.notNull ? "" : "|null");
    }
    // Double
    else if (field instanceof f.ABDFloat)
        return `float` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDId)
        return `int|null`;
    else if (field instanceof f.ABDIdRef)
        return `int` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDInt)
        return `int` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDJSON)
        return `mixed` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDLong)
        return `int` + (field.notNull ? "" : "|null");
    // Object
    else if(field instanceof f.ABDString)
        return `string` + (field.notNull ? "" : "|null");
    else if (field instanceof f.ABDTime)
        return `int` + (field.notNull ? "" : "|null");
    else if(field instanceof f.ABDText)
        return `string` + (field.notNull ? "" : "|null");

    abLog.warn(`Unsupported field:`, field.getType());
    throw new Error('Unsupported field.');
}