import abData, { DataScheme, type TableDef_ValidatorInfo } from "ab-data";
import fs from "node:fs";
import path from "node:path";
import createEspadaTableClass from "./createEspadaTableClass.ts";
import { findPackage, getETable, getETableVariant } from "./helpers.ts";
import abFS from "ab-fs";
import createEspadaRequestClass from "./createEspadaRequestClass.ts";
import { createEspadaTypes } from "./createEspadaTypes.ts";
import createEspadaTableVariantClass from "./createEspadaTableVariantClass.ts";
import PHPStanTypes from "./PHPStanTypes.ts";

export default async function sync_Espada_Async(scheme: DataScheme, info: EspadaInfo): 
        Promise<void> {
    let phpStanTypes = new PHPStanTypes({
        label: "Types",
        type: "subtypes",
        types: [],
    });
    phpStanTypes.addSubtypes("Requests");
    phpStanTypes.addSubtypes("Tables");
    phpStanTypes.addSubtypes("TableVariants");
    phpStanTypes.addSubtypes("Types");

    let packagePaths = [];
    let packageDirs = fs.readdirSync(path.join(info.path, 'esite', 'packages'));
    for (let packageDir of packageDirs)
        packagePaths.push(path.join(info.path, 'esite', 'packages', packageDir));

    /* Tables */
    let tableFSPaths: Array<string> = [];
    for (let tableName of scheme.tableNames) {
        let eTable = getETable(scheme.getTableDef(tableName));
        let pkgFSPath = findPackage(packagePaths, eTable);
        if (pkgFSPath === null)
            continue;

        let destFSPath = path.join(pkgFSPath, "classes", "_Tables");
        if (!tableFSPaths.includes(destFSPath))
            tableFSPaths.push(destFSPath);
    }

    for (let destFSPath of tableFSPaths) {
        if (fs.existsSync(destFSPath))
            abFS.rmdirRecursiveSync(destFSPath);
        abFS.mkdirRecursiveSync(destFSPath);
    }

    for (let tableName of scheme.tableNames) {
        createEspadaTableClass(scheme, phpStanTypes, packagePaths, 
                scheme.getTableDef(tableName));
    }

    /* Tables Variants */
    let tableVariantFSPaths: Array<string> = [];
    for (let tableVariantName of scheme.tableVariantNames) {
        let eTableVariant = getETableVariant(scheme.getTableDefVariant(tableVariantName));
        let pkgFSPath = findPackage(packagePaths, eTableVariant);
        if (pkgFSPath === null)
            continue;

        let tableVariantFSPath = path.join(pkgFSPath, "classes", "_TableVariants");
        if (!tableVariantFSPaths.includes(tableVariantFSPath))
            tableVariantFSPaths.push(tableVariantFSPath);
    }

    for (let tableVariantFSPath of tableVariantFSPaths) {
        if (fs.existsSync(tableVariantFSPath))
            abFS.rmdirRecursiveSync(tableVariantFSPath);
        abFS.mkdirRecursiveSync(tableVariantFSPath);
    }

    for (let tableVariantName of scheme.tableVariantNames) {
        createEspadaTableVariantClass(scheme, info, phpStanTypes, packagePaths, 
                scheme.getTableDefVariant(tableVariantName));
    }

    /* Requests */
    let requestFSPath = path.join(info.requestsPath, info.requestsNamespace, 
            "classes", "_Requests");
    if (fs.existsSync(requestFSPath))
        abFS.rmdirRecursiveSync(requestFSPath);
    abFS.mkdirRecursiveSync(requestFSPath);

    for (let requestName of scheme.requestNames) {
        let requestDef = scheme.getRequestDef(requestName);
        createEspadaRequestClass(scheme, info, phpStanTypes,  requestName, 
                requestDef);
    }

    /* Types */
    let typesFSPath = path.join(info.esitePath, "packages", "ab-data-types", 
            "ABDataTypes", "classes", "_Types");
    if (fs.existsSync(typesFSPath))
        abFS.rmdirRecursiveSync(typesFSPath);
    abFS.mkdirRecursiveSync(typesFSPath);

    createEspadaTypes(scheme, info, phpStanTypes);

    /* Validators */
    syncValidatorsAndTableIds(scheme, info);


    /* PHPStan */
    let dABDataFSPath = path.join(info.projectPath, ".ab-data");
    if (!fs.existsSync(dABDataFSPath))
        fs.mkdirSync(dABDataFSPath);
    let dABDataTypesFSPath = path.join(dABDataFSPath, "types.json");
    if (fs.existsSync(dABDataTypesFSPath))
        fs.unlinkSync(dABDataTypesFSPath);
    fs.writeFileSync(dABDataTypesFSPath, JSON.stringify(
            phpStanTypes.getTypeInfos()));
}

function syncValidatorsAndTableIds(scheme: DataScheme, info: EspadaInfo): void {
    let validatorInfos: {[key:string]: TableDef_ValidatorInfo} = {};
    let tableIds: {[tableName: string]: number} = {};
    for (let tableName of scheme.tableNames) {
        let tableDef = scheme.getTableDef(tableName);
        validatorInfos[tableName] = tableDef.getValidatorInfos();
        tableIds[tableName] = tableDef.id;
    }

    let presetsFSPath = path.join(info.path, "presets", "espada", info.appPkgName);
    if (fs.existsSync(presetsFSPath))
        abFS.rmdirRecursiveSync(presetsFSPath);
    abFS.mkdirRecursiveSync(presetsFSPath);

    fs.writeFileSync(`${info.path}/presets/espada/ABData/tableIds.json`, 
            JSON.stringify(tableIds));
    fs.writeFileSync(`${info.path}/presets/espada/ABData/tableValidators.json`, 
            JSON.stringify(validatorInfos));
}

export type EspadaInfo = {
    path: string,
    appPkgName: string,

    requestsPath: string,
    requestsNamespace: string,

    esitePath: string,
    projectPath: string,
};
