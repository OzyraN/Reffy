<p align="center"><img src="docs/ReffyBanner.jpeg" width="100%" alt="Reffy banner"></p>

<p align="center">
  <a href="https://github.com/OzyraN/Reffy"><img src="https://img.shields.io/badge/Android-app-3DDC84?logo=android&logoColor=white" alt="Android app"></a>
  <a href="https://github.com/OzyraN/Reffy/releases"><img src="https://img.shields.io/badge/Android-10%2B-9d7bff" alt="Android 10+"></a>
  <a href="https://github.com/OzyraN/Reffy"><img src="https://img.shields.io/badge/GitHub-OzyraN%2FReffy-181717?logo=github" alt="GitHub repository"></a>
  <a href="https://github.com/OzyraN/Reffy/releases/latest"><img src="https://img.shields.io/github/v/release/OzyraN/Reffy?color=14d9d6" alt="Latest release"></a>
  <a href="https://github.com/OzyraN/Reffy/releases"><img src="https://img.shields.io/github/downloads/OzyraN/Reffy/total?color=ff3d9a" alt="Downloads"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Reffy_License-lightgrey" alt="License"></a>
</p>

# Reffy.

[English](README.md) · **Español** · [日本語](README.ja.md)

Tu mesa de referencias en el celular. Reffy es una app para Android donde juntás imágenes, las acomodás en un lienzo libre y anotás encima, con una interfaz moderna y pensada para usar con los dedos o con lápiz.

Hecha por **OzyraN**.

<p align="center"><img src="docs/Reffy1.jpeg" width="600" alt="Reffy"></p>

## Qué podés hacer

**Tableros**
- Crear, renombrar, borrar y buscar tableros, cada uno con su miniatura.
- Retomar el último con «Continuar». Se guardan solos.
- Ver cuántos tableros e imágenes tenés y cuánto espacio ocupan.

**Imágenes**
- Importar varias a la vez; las grandes se reducen a 2048 px.
- Moverlas, escalarlas, voltearlas, pasarlas a blanco y negro, duplicarlas, traerlas al frente y borrarlas.
- Seleccionar varias, igualar sus tamaños, ordenarlas y encuadrar todo.

**Dibujo y notas**
- Lápiz con color, grosor, sensibilidad a la presión (con stylus) y estabilizador.
- Atenuar las imágenes mientras dibujás.
- Borrador de trazos.
- Notas de texto de varias líneas, editables y con color.

**Exportar**
- Guarda el tablero como PNG en Imágenes.

**Personalización**
- Idioma: inglés (por defecto), japonés o español, desde Info.
- Tema claro u oscuro y color de acento libre.
- Interfaz en tamaño S, M, L o XL.
- Barra abajo, a la izquierda o a la derecha.
- Color de fondo y guía de puntos, cuadros o ninguna.

## Gestos

| Gesto | Acción |
|---|---|
| Arrastrar sin herramienta | Mover el lienzo |
| Pellizcar | Zoom |
| Toque con 2 dedos | Deshacer |
| Toque con 3 dedos | Rehacer |
| Con «Mover», tocar de nuevo una nota | Editarla |

## Instalación

Necesitás Android 10 o superior.

**Descargar:** bajá el APK desde [Releases](../../releases), abrilo en el celular y permití instalar apps desconocidas.

**Compilarla vos:** necesitás JDK 17, el SDK de Android 34 e internet la primera vez. Abrí la carpeta en Android Studio y tocá **Run**, o definí `ANDROID_HOME` y ejecutá `./gradlew assembleDebug` (`gradlew.bat` en Windows). El APK queda en `app/build/outputs/apk/debug/`.

Tu compilación se firma con otra clave que la release oficial, así que una no puede actualizar a la otra. Desinstalar para cambiar borra tus tableros.

## Privacidad

La app no pide permiso de internet ni usa cuentas. Los tableros quedan en el almacenamiento de la app y se borran al desinstalarla. La copia de seguridad automática de Android está habilitada por defecto, así que según tu configuración el sistema puede respaldarlos en tu cuenta de Google.

## Estructura

```
app/src/main/
├── AndroidManifest.xml
├── java/app/refboard/MainActivity.java   WebView, selector de archivos y exportación
└── assets/
    ├── index.html, styles.css            Interfaz
    └── js/                               Idiomas, lienzo, historial, imágenes y gestos
```

## Licencia

Podés usar, modificar y compartir Reffy gratis, publicando el código de lo que distribuyas y con otro nombre e icono si lo modificás. Está prohibido venderlo o usarlo para distribuir cualquier cosa maliciosa. Manda el texto de [LICENSE](LICENSE); componentes ajenos en [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
