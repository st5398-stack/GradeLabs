# GradeLab

Proyecto React/Vite preparado a partir del TSX exportado de Gemini. No contiene registros descargados de Firebase. Conserva el proyecto Firebase y sus rutas de datos; no modifica las reglas ni la base de datos.

## Publicación de prueba
1. Extrae el ZIP. Crea un repositorio GitHub llamado GradeLab, rama main, sin README inicial si vas a subir los archivos del paquete.
2. Sube el contenido extraído a la raíz del repositorio. Verifica que `.github/workflows/deploy.yml` esté presente; si no, créalo en GitHub copiando su contenido. No subas el ZIP como único archivo.
3. En Settings > Pages > Build and deployment > Source, elige GitHub Actions. En Actions, selecciona Deploy GradeLab to GitHub Pages y Run workflow (rama main) si no se ejecutó automáticamente.
4. Abre la URL de Pages cuando el trabajo de compilación y despliegue termine correctamente. Prueba inicio de sesión, recuperación de los datos ficticios, cálculos y exportaciones.

## Limitaciones y seguridad
- No se pudo instalar dependencias ni ejecutar la compilación completa en el entorno de preparación por falta de acceso al registro npm. El TSX pasó una comprobación sintáctica de transpilación, no una prueba funcional.
- Se desactivó la persistencia de Firestore en disco por defecto; los registros siguen en la nube. La continuidad sin conexión al cerrar la página no está garantizada.
- El código original mantiene una cola de escrituras en memoria; cambios pendientes pueden perderse al cerrar la página y su manejo de cambios de cuenta y conflictos requiere revisión. También hay estado de plantillas y ajustes que debe limpiarse al cambiar de cuenta. Los indicadores de sincronización requieren verificación.
- El código original carga bibliotecas de Excel/PDF desde CDN; conviene empaquetar y revisar estas dependencias antes de usar datos reales.
- Utiliza solamente datos ficticios hasta revisar estas cuestiones, completar pruebas de permisos de creación y modificación entre cuentas, verificar cálculos, exportaciones y obtener autorización institucional. No publiques respaldos ni archivos de calificaciones en GitHub.
- No se ha publicado la aplicación ni realizado ninguna operación en Firebase.
