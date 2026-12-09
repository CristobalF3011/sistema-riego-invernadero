export type RolUsuario = 1 | 2;

export interface Usuario {
    id_usuario: number;          
    nombre_completo: string;     
    rol: RolUsuario;             
    correo: string;
    contrasena?: string;         
    telefono: string | null;     
    activo: boolean;             
}