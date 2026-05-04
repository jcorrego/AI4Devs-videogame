# Prompts Iniciales - Signal Shield

## Contexto General

El ejercicio pide crear un videojuego web para el repositorio `AI4Devs-videogame`. La entrega debe ir en una carpeta con el nombre del juego y las iniciales, en este caso `signal-shield-JCO`, e incluir los archivos necesarios para ejecutar el juego en navegador y un archivo `prompts.md` con los prompts usados.

La idea elegida fue un arcade relacionado con el modulo 6: seguridad, privacidad y uso responsable de IA. El jugador controla un escudo de privacidad que debe recoger paquetes cifrados, bloquear fugas de datos y evitar prompt injections.

---

## Prompt 1 - Concepto y reglas de juego

```
Quiero crear un videojuego web para un ejercicio de AI4Devs sobre etica, regulacion y privacidad en el uso de IA.

El juego debe llamarse Signal Shield. Debe ser un arcade sencillo en HTML, CSS y JavaScript sin librerias externas.

Concepto:
- El jugador controla un escudo horizontal en la parte inferior de la pantalla.
- Caen objetos desde arriba.
- Los paquetes cifrados deben recogerse para ganar puntos.
- Las fugas de datos deben bloquearse antes de que salgan de la pantalla.
- Las prompt injections deben evitarse porque rompen el combo y restan vidas.

Necesito:
- index.html
- styles.css
- script.js
- controles con teclado y soporte basico para pantallas tactiles
- pantalla inicial, pausa, game over, puntuacion, combo y vidas
- estilo visual moderno y claro
```

---

## Prompt 2 - Implementacion tecnica

```
Implementa el juego Signal Shield usando canvas.

Requisitos:
- Canvas 16:9 de 960x540.
- Bucle con requestAnimationFrame.
- Movimiento con flechas, A/D y movimiento de puntero.
- Botones tactiles para izquierda, pausa y derecha.
- Tres tipos de objetos con colores y comportamiento distinto.
- Dificultad progresiva con mayor velocidad y frecuencia.
- Particulas simples al recoger o bloquear objetos.
- No usar librerias externas.

El codigo debe estar separado en index.html, styles.css y script.js.
```

---

## Prompt 3 - Revision y mejoras

```
Revisa el juego como si fueras un desarrollador frontend senior.

Busca:
- errores de gameplay
- estados rotos de pausa o reinicio
- textos que no quepan en mobile
- problemas de accesibilidad basica
- dependencias externas innecesarias
- bugs de colisiones

Ajusta el codigo para que sea estable, responsive y facil de probar desde index.html.
```

---

## Notas

- El juego se dejo sin dependencias externas para que pueda ejecutarse directamente abriendo `index.html`.
- La tematica conecta con el modulo 6 porque convierte conceptos de privacidad en mecanicas del juego: cifrado, fuga de datos, prompt injection y revision posterior de incidentes.
- La implementacion usa canvas para mantener todo ligero y compatible con el script de indice del repositorio.
