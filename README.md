# Fruta Suerte — demo de raspaditas

Prototipo de interfaz en español, sin dependencias ni procesamiento de pagos.

## Uso

Abre `index.html` en un navegador. Accede al panel con `admin@frutasuerte.demo` y la contraseña `demo123`. Elige el precio por raspadita y la cantidad; el total se calcula automáticamente. Un enlace permite jugar cada oportunidad, con ID propio. La cuadrícula es de 3 × 3 y cada tablero se fija antes de raspar: una ganadora tiene exactamente tres frutas iguales; una no ganadora no tiene tres iguales. El premio puede estar en cualquier posición. La demo usa una probabilidad configurada de premio del 30% por raspadita. El ticket ganador conserva su ID y tiene opción de imprimir o guardar. Los resultados quedan guardados en el almacenamiento local; los premios se marcan como pagados manualmente desde el panel.

El panel muestra el monto total de compras, premios pagados y su diferencia bruta. La demo tiene un 30% de probabilidad total de premio por raspadita; entre los premios, la distribución favorece los de menor valor. Tres símbolos ticket otorgan una raspadita extra en el mismo enlace y aparecen en el 0,1% de los premios; la raspadita extra no puede encadenar otra. La estrella queda deshabilitada hasta que el pozo supere Gs. 1.000.000. Los premios fijos son: cereza Gs. 5.000, naranja Gs. 10.000, uva Gs. 20.000, limón Gs. 50.000, sandía Gs. 100.000, frutilla Gs. 500.000 y estrella Gs. 1.000.000. Las imágenes se colocan en `assets/frutas/`; los nombres y formatos esperados están indicados en [assets/frutas/README.md](assets/frutas/README.md).

## Alcance de esta versión

- Los datos se guardan en `localStorage`; no hay servidor, base de datos ni cuentas reales.
- Los enlaces solo pueden consultar los datos guardados en ese mismo navegador. Para enviar enlaces a clientes en otros dispositivos hace falta un backend y una base de datos compartida.
- Los importes, el pozo y los pagos son simulados. No se conecta con bancos, billeteras ni pasarelas.
- El resultado usa aleatoriedad del navegador y no es apto para apuestas reales.

Antes de operar con dinero real se necesita implementar almacenamiento seguro en servidor, emisión y consumo atómico de cada partida, auditoría de resultados, control de acceso y una integración de pagos autorizada; además de confirmar las autorizaciones aplicables.
