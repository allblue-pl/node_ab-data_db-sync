
export default class PHPStanTypes {
    #typeInfos: TypeInfo_Subtypes;

    constructor(typeInfos: TypeInfo_Subtypes) {
        this.#typeInfos = typeInfos;
    }

    addType(typeInfo: Omit<TypeInfo_Type, "type">): void {
        this.#typeInfos.types.push({
            type: "type",
           ...typeInfo,
        });
    }

    addSubtypes(subtypesLabel: string): PHPStanTypes {
        if (this.hasSubtype(subtypesLabel))
            throw new Error(`Subtype '${subtypesLabel}' already exists.`);

        let subtypes: TypeInfo_Subtypes = {
            label: subtypesLabel,
            type: "subtypes",
            types: [],
        };
        this.#typeInfos.types.push(subtypes);

        return new PHPStanTypes(subtypes);
    }

    hasSubtype(subtypeLabel: string): boolean {
        for (let subtype of this.#typeInfos.types) {
            if (subtype.label === subtypeLabel)
                true;
        }

        return false;
    }

    getSubtypes(subtypesLabel: string): PHPStanTypes {
        for (let subtype of this.#typeInfos.types) {
            if (subtype.type === "subtypes" && subtype.label === subtypesLabel)
                return new PHPStanTypes(subtype);
        }

        throw new Error(`Subtype '${subtypesLabel}' does not exist.`);
    }

    getTypeInfos(): TypeInfo_Subtypes {
        return this.#typeInfos;
    }
}

type TypeInfo_Subtypes = {
    type: "subtypes",
    label: string,
    types: Array<TypeInfo>,
};
type TypeInfo_Type = {
    type: "type",
    label: string,
    name: string,
    className: string,
    classPath: string,
};
type TypeInfo = TypeInfo_Subtypes|TypeInfo_Type;