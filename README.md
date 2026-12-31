# Mi página

https://juanpescoran.vercel.app

Un viaje por el espacio, en español e inglés: se toca la Tierra y amanece en el otro idioma.

HTML, CSS y JavaScript, sin dependencias ni compilación. Para verla en tu equipo, sirve la carpeta (`python -m http.server`) y ábrela en el navegador.

| Archivo | Qué hace |
|---|---|
| `cielo.js` | La Tierra, el agujero negro y lo que comparten todos los planetas |
| `mundos.js` | Los planetas, las lunas y sus familias de color |
| `pagina.js` | Idioma, constelaciones, carrusel, bitácora y contacto |
| `img/` | Día y luces de la Tierra: NASA. Nubes: Tom Patterson, [shadedrelief.com](https://www.shadedrelief.com). Llegaron por [three-globe](https://github.com/vasturiano/three-globe). Los relieves de los otros planetas están calculados |
| `img/mundo-*.webp` | Los cinco mundos explorados, como imágenes quietas sacadas de `mundos.js` |
| `letras/` | Outfit y Bricolage Grotesque, con licencia OFL |
| `escalando/` | Aparte de la página: un muro con 28 puestos de software. Se ve en [juanpescoran.github.io/escalando](https://juanpescoran.github.io/escalando/). Los conteos salen de avisos de [Get on Board](https://www.getonbrd.com) y se rehacen dos veces al día. Letras Anybody, Archivo y Shantell Sans, con licencia OFL |

Al bajar, las piezas entran y salen con inercia (final de `pagina.js`); los mundos ya no mueven la cámara porque mareaba.

Sin tarjeta de video o sin JavaScript queda una foto de la Tierra y se lee todo el texto. Con «menos movimiento» activado, los planetas se quedan quietos.
