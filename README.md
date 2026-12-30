# AIBENG Presupuestos

Generador de presupuestos para PC (.exe) y Android (.apk).

## Acceso
- Usuario: `EmilianoGomezCEO`
- Contraseña: `Aibeng2027` (se puede cambiar en Configuración > Seguridad)

## Instalar en PC
Ejecutar `dist\AIBENG Presupuestos Setup 1.0.0.exe`. Crea acceso directo en el escritorio.

## Funciones
- Clientes: nombre, teléfono, email y logo propio.
- Productos/Trabajos: código, descripción, precio.
- Presupuestos: numeración automática (P-00000001...), cliente, validez, ítems, total.
- Exportar: PNG, PDF, imprimir (PC), WhatsApp (abre chat del cliente o comparte la imagen en Android), correo.
- Configuración: datos del negocio, logo del negocio, logo AIBENG (pie "Powered by").
- Respaldo: exportar/importar JSON en Configuración > Datos.

## Generar el APK (sin instalar Android Studio)
1. Crear un repositorio en GitHub y subir esta carpeta:
   ```
   git init
   git add .
   git commit -m "AIBENG Presupuestos"
   git remote add origin https://github.com/TU-USUARIO/aibeng-presupuestos.git
   git push -u origin main
   ```
2. En GitHub: pestaña **Actions** → se ejecuta "Build Android APK" automáticamente.
3. Cuando termine, descargar el artifact `aibeng-presupuestos-apk` → contiene `app-debug.apk`.
4. Pasar el .apk al teléfono (WhatsApp, mail, cable) e instalarlo (permitir "orígenes desconocidos").

Alternativa local: instalar Android Studio, abrir la carpeta `android/` y Build > Build APK.

## Desarrollo
- `npm start` → abre la app en Electron.
- `npm run dist` → genera el instalador .exe en `dist/`.
- `npx cap sync` → copia cambios de `app/` al proyecto Android.

Los datos se guardan localmente en cada dispositivo (localStorage).
