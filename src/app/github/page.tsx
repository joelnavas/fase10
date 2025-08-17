import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { CodeBlock } from "@/components/shared/CodeBlock";

export default function GithubPage() {
    const gitignoreContent = `# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# Dependencies
/node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Next.js
/.next/
/out/

# Production
/build

# Miscellaneous
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Local Environtment Variables
.env*.local
.env

# TypeScript
*.tsbuildinfo
`;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center">
                <h1 className="text-4xl font-bold font-headline">Integración con GitHub</h1>
                <p className="text-lg text-muted-foreground">
                    Sigue estos pasos para subir tu proyecto a GitHub y mantener un control de versiones.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Paso 1: Preparar tu Proyecto</CardTitle>
                    <CardDescription>
                        Antes de empezar, asegúrate de tener Git instalado en tu computadora, una cuenta en GitHub y los archivos de este proyecto descargados en tu PC o Mac.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                            <CheckCircle className="h-5 w-5 text-green-600" /> Archivo .gitignore
                        </h3>
                        <p className="text-muted-foreground">
                            He añadido un archivo <code>.gitignore</code> a tu proyecto. Este archivo es crucial para evitar que archivos innecesarios (como la carpeta <code>node_modules</code>) se suban a tu repositorio. No necesitas hacer nada aquí, ¡ya está listo!
                        </p>
                    </div>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Paso 2: Inicializar el Repositorio Local</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <p>Abre una terminal o línea de comandos **en tu computadora**, navega hasta la carpeta raíz de tu proyecto y ejecuta los siguientes comandos, uno por uno:</p>
                    <CodeBlock language="bash" code={`git init -b main`} />
                    <p className="text-muted-foreground text-sm">Esto inicializa un repositorio de Git local y crea una rama principal llamada "main".</p>
                    
                    <CodeBlock language="bash" code={`git add .`} />
                     <p className="text-muted-foreground text-sm">Esto prepara todos los archivos de tu proyecto (excepto los ignorados en <code>.gitignore</code>) para ser guardados.</p>

                    <CodeBlock language="bash" code={`git commit -m "Initial commit"`} />
                     <p className="text-muted-foreground text-sm">Esto guarda los archivos en el historial de tu repositorio local con el mensaje "Initial commit".</p>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Paso 3: Conectar con GitHub</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p>1. Ve a <a href="https://github.com/new" target="_blank" rel="noopener noreferrer" className="text-primary underline">GitHub y crea un nuevo repositorio</a>. Puedes darle el nombre que quieras. Asegúrate de que sea un repositorio **vacío** (sin README, sin .gitignore, sin licencia).</p>
                    <p>2. Después de crearlo, GitHub te mostrará una URL. Cópiala. Se verá algo como <code>https://github.com/tu-usuario/tu-repositorio.git</code>.</p>
                    <p>3. Vuelve a la terminal de tu computadora y ejecuta el siguiente comando, reemplazando la URL con la tuya:</p>
                    <CodeBlock language="bash" code={`git remote add origin https://github.com/tu-usuario/tu-repositorio.git`} />
                    <p className="text-muted-foreground text-sm">Esto conecta tu repositorio local con el repositorio remoto que creaste en GitHub.</p>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Paso 4: Subir tu Código</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p>Finalmente, sube tu código a GitHub con este comando desde tu terminal:</p>
                    <CodeBlock language="bash" code={`git push -u origin main`} />
                    <p className="text-muted-foreground">¡Y listo! Tu código ahora está seguro en GitHub. Para futuros cambios, solo necesitarás usar <code>git add .</code>, <code>git commit -m "tu mensaje"</code> y <code>git push</code> en tu terminal local.</p>
                </CardContent>
            </Card>
        </div>
    );
}
