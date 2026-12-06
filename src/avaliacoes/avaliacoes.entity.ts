export interface AvaliacaoFisicaProps {
    peso_corporal: number;
    gordura_corporal: number;
    idade: number;
    peso_desejado: number;
    gordura_corporal_desejada: number;
    usuarioID: string;
}

export class AvaliacaoFisica {
    private _id: string;
    private _peso_corporal: number;
    private _gordura_corporal: number;
    private _idade: number;
    private _peso_desejado: number;
    private _gordura_corporal_desejada: number;
    private _usuarioID: string;

    constructor(props: AvaliacaoFisicaProps, id?: string) {
        if (props.peso_corporal <= 0) {
            throw new Error("Peso corporal deve ser maior que zero.");
        }
        if (props.gordura_corporal < 0 || props.gordura_corporal > 100) {
            throw new Error("Percentual de gordura corporal inválido.");
        }
        if (props.idade <= 0) {
            throw new Error("Idade deve ser maior que zero.");
        }
        if (props.peso_desejado <= 0) {
            throw new Error("Peso desejado deve ser maior que zero.");
        }
        if (props.gordura_corporal_desejada < 0 || props.gordura_corporal_desejada > 100) {
            throw new Error("Percentual de gordura desejado inválido.");
        }
        if (props.usuarioID.trim().length === 0) {
            throw new Error("O ID do usuário é obrigatório.");
        }

        this._id = id ?? "";
        this._peso_corporal = props.peso_corporal;
        this._gordura_corporal = props.gordura_corporal;
        this._idade = props.idade;
        this._peso_desejado = props.peso_desejado;
        this._gordura_corporal_desejada = props.gordura_corporal_desejada;
        this._usuarioID = props.usuarioID;
    }

    public get id(): string { return this._id; }
    public get peso_corporal(): number { return this._peso_corporal; }
    public get gordura_corporal(): number { return this._gordura_corporal; }
    public get idade(): number { return this._idade; }
    public get peso_desejado(): number { return this._peso_desejado; }
    public get gordura_corporal_desejada(): number { return this._gordura_corporal_desejada; }
    public get usuarioID(): string { return this._usuarioID; }

    public toJSON() {
        return {
            id: this._id,
            peso_corporal: this._peso_corporal,
            gordura_corporal: this._gordura_corporal,
            idade: this._idade,
            peso_desejado: this._peso_desejado,
            gordura_corporal_desejada: this._gordura_corporal_desejada,
            usuarioID: this._usuarioID,
        };
    }
}
