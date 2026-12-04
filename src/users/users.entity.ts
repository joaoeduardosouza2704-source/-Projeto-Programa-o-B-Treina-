import type { Treino } from "@prisma/client";
import { AppError } from "../errors/AppError";

export interface UsersProps {
    nome: string;
    username: string;
    email: string;
    password?: string | undefined;
    avatar?: Buffer | Uint8Array | null | undefined;
    avatarMimeType?: string | null | undefined;
}
export class User {
    private _id: string;
    private _nome: string;
    private _username: string;
    private _email: string;
    private _criadoEm: Date;
    private _password?:string;
    private _treinos: Treino[];
    private _avatar?: Buffer | Uint8Array | null;
    private _avatarMimeType?: string | null;

constructor(props:UsersProps, id?: string, criadoEm?: Date){
    this._id = id ?? "";
    this._nome = props.nome;
    this._username = props.username;
    this._email = props.email;
    this._criadoEm = criadoEm ?? new Date();
    this._treinos = [];
    this._password = props.password;
    this._avatar = props.avatar ?? null;
    this._avatarMimeType = props.avatarMimeType ?? null;
}
public get id():string {return this._id;}
public get nome():string {return this._nome;}
public get email():string{return this._email;}
public get username(): string{return this._username;}
public get criadoEm(): Date{return this._criadoEm;}
public get treinos(): Treino[] {return this._treinos;}
public get password():string | undefined {return this._password;}
public get avatar(): Buffer | Uint8Array | null | undefined { return this._avatar; }
public get avatarMimeType(): string | null | undefined { return this._avatarMimeType; }

public set nome(value:string) { this._nome = value;}
public set email(value:string){this._email = value;}
public set username(value:string){this._username = value;}
public set treinos(value: Treino[]){ this._treinos = value;}
public set password(value:string){this._password = value;}
public atualizarAvatar(buffer: Buffer | Uint8Array, mimeType: string): void {
        if (!mimeType.startsWith("image/")) {
            throw new AppError("Formato inválido: o arquivo precisa ser uma imagem.", 400, "BAD_REQUEST");
        }
        this._avatar = buffer;
        this._avatarMimeType = mimeType;
    }

public toJSON() {
    return {
        id: this._id,
        nome: this._nome,
        username: this._username,
        email: this._email,
        criadoEm: this._criadoEm,
        avatarMimeType: this._avatarMimeType ?? null,
        treinos: this._treinos,
    };
}
}

