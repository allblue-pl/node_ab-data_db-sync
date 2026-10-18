export default class PHPStanTypes {
    #private;
    constructor(typeInfos: TypeInfo_Subtypes);
    addType(typeInfo: Omit<TypeInfo_Type, "type">): void;
    addSubtypes(subtypesLabel: string): PHPStanTypes;
    hasSubtype(subtypeLabel: string): boolean;
    getSubtypes(subtypesLabel: string): PHPStanTypes;
    getTypeInfos(): TypeInfo_Subtypes;
}
type TypeInfo_Subtypes = {
    type: "subtypes";
    label: string;
    types: Array<TypeInfo>;
};
type TypeInfo_Type = {
    type: "type";
    label: string;
    name: string;
    className: string;
    classPath: string;
};
type TypeInfo = TypeInfo_Subtypes | TypeInfo_Type;
export {};
