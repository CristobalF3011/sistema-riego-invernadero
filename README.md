# Sistema Web de Riego Automatizado para Invernaderos

Plataforma web desarrollada como proyecto académico (Taller de Sistemas de Información I y II, Universidad Técnica Federico Santa María) para monitorear y automatizar el riego en invernaderos, optimizando el uso de agua mediante lógica de control basada en lecturas de sensores y activación de válvulas.

## Características principales
- Gestión de cultivos e invernaderos: registro, edición y control de parámetros ideales por tipo de cultivo.
- Monitoreo y control: visualización de estado de sensores y activación/desactivación de electroválvulas.
- Simulación de hardware: módulos integrados para simular lecturas de sensores y respuesta de válvulas en tiempo real.
- Base de datos relacional: modelamiento estructurado en MySQL para historial de lecturas, dispositivos vinculados y configuraciones.

## Tecnologías utilizadas
- Frontend y Backend: Nuxt, Vue, TypeScript, HTML/CSS
- Base de Datos y ORM: MySQL, Prisma, phpMyAdmin (XAMPP)
- Herramientas: Git, GitHub, VS Code

## Instalación y ejecución local

### Prerrequisitos
- Node.js (v18 o superior)
- Servidor local con MySQL activo (ej. XAMPP con Apache y MySQL iniciados)

### Pasos para levantar el proyecto

1. Clonar o descargar el repositorio:
```bash
git clone https://github.com
cd sistema-riego-invernadero
```

2. Configurar la base de datos:
   - Crea una base de datos vacía en phpMyAdmin (por ejemplo, `riego_invernadero`).
   - Crea un archivo `.env` en la raíz del proyecto (guiándote por `.env.example`) con la ruta de tu base de datos local:
```env
DATABASE_URL="mysql://root:@localhost:3306/riego_invernadero"
```

3. Instalar dependencias, sincronizar la base de datos y levantar el servidor (en la terminal de VS Code):
```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

4. Abre `http://localhost:3000` en tu navegador.

---
Desarrollado por Cristóbal Fuenzalida – Egresado de Técnico Universitario en Informática (UTFSM).
