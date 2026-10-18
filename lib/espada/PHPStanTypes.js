
export default class PHPStanTypes {
    #typeInfos                   ;

    constructor(typeInfos                   ) {
        this.#typeInfos = typeInfos;
    }

    addType(typeInfo                             )       {
        this.#typeInfos.types.push({
            type: "type",
           ...typeInfo,
        });
    }

    addSubtypes(subtypesLabel        )               {
        if (this.hasSubtype(subtypesLabel))
            throw new Error(`Subtype '${subtypesLabel}' already exists.`);

        let subtypes                    = {
            label: subtypesLabel,
            type: "subtypes",
            types: [],
        };
        this.#typeInfos.types.push(subtypes);

        return new PHPStanTypes(subtypes);
    }

    hasSubtype(subtypeLabel        )          {
        for (let subtype of this.#typeInfos.types) {
            if (subtype.label === subtypeLabel)
                true;
        }

        return false;
    }

    getSubtypes(subtypesLabel        )               {
        for (let subtype of this.#typeInfos.types) {
            if (subtype.type === "subtypes" && subtype.label === subtypesLabel)
                return new PHPStanTypes(subtype);
        }

        throw new Error(`Subtype '${subtypesLabel}' does not exist.`);
    }

    getTypeInfos()                    {
        return this.#typeInfos;
    }
}

;                         
                     
                  
                           
  
;                     
                 
                  
                 
                      
                      
  
;                                               