# Universo Delulu: estado del carrito y activación de cobros

Fecha: 9 de diciembre de 2026.

El usuario eligió una tienda propia con carrito, Mercado Pago y una versión de revisión mientras define los precios de los diez productos nuevos. El catálogo y el carrito son funcionales; el cobro permanece inactivo. No se configuraron credenciales, no se crearon transacciones y no se simularon compras aprobadas.

## Implementación actual

- `ecosistema/store.js` guarda únicamente identificadores de productos en localStorage. Una licencia digital por producto, sin duplicados, con acciones de quitar y vaciar.
- La interfaz lee `ecosistema/catalog.json`, que debe ser un arreglo con `slug`, `name`, `kind: "product"`, `status: "available"`, `price` (número o null) y `currency`.
- `price: null`, cero, valores no numéricos o mezcla de monedas producen un total pendiente, nunca un total gratuito o parcial.
- El `<html>` omite `data-commerce-enabled` o lo establece en `false`. Por tanto ningún carrito puede intentar un pago en esta versión.
- El estado `coming-soon` se excluye de la compra. No debe aplicarse a los productos que el usuario declaró disponibles.
- `api/checkout.js` es una base de integración de Checkout Pro vía Preferences API. Reconstruye precios desde `api/_catalog.json`, ignora cualquier precio de navegador rechazando campos adicionales y exige cantidad 1.
- Todos los precios del catálogo de cobro permanecen null. No se convierten precios USD a MXN ni se sustituyen precios confirmados de otros canales.
- Las URLs de regreso conservan el carrito y no confirman cobro ni otorgan acceso. El retorno del navegador no es una prueba de pago.

## Información y trabajo pendiente para venta real

1. Aprobar precios y moneda de cobro. El contenido comercial existente utiliza USD; para una cuenta mexicana se debe confirmar la configuración admitida por Mercado Pago antes de decidir precios MXN. No aplicar un tipo de cambio supuesto.
2. Conectar la aplicación/cuenta de Mercado Pago mediante un proceso seguro de credenciales. Nunca pegar tokens en archivos, frontend ni historial de comandos.
3. Implementar pedidos persistentes, asociación de cada preferencia al pedido, verificación de notificaciones y entrega de cada producto digital. Falta definir dónde se alojan los materiales y cómo recibe acceso cada compradora.
4. Implementar un webhook autenticado con la firma `x-signature` y verificar el recurso de pago desde el servidor. Validar estado aprobado, vendedor, moneda, importe, referencias y productos contra el pedido guardado; procesar idempotentemente. Gestionar actualizaciones/reembolsos sin confiar en parámetros del navegador.
5. Probar todo el recorrido con las credenciales de prueba, incluidos rechazado, pendiente y aprobado. No activar el entorno real hasta comprobar la entrega.
6. Configurar precios de servidor en unidades menores enteras y publicar los mismos precios/moneda en el catálogo visible.

Variables futuras de Vercel: `MP_ACCESS_TOKEN` (secreta), `MP_CURRENCY_ID`, `PUBLIC_SITE_URL` (origen HTTPS), `MP_TEST_MODE`, `COMMERCE_ENABLED` y `COMMERCE_FULFILLMENT_READY`. Las dos últimas requieren `true`; actualmente no se configuraron. **No basta con cambiar estas banderas:** falta implementar la persistencia, verificación y entrega descritas arriba.

El handler rechaza orígenes distintos a `PUBLIC_SITE_URL`. Para pruebas de un preview, configurar explícitamente su origen y credenciales de prueba. No usar credenciales reales en previews no revisados.

## Contrato de interfaz

Disparadores: `[data-cart-open]`, `[data-cart-close]`, `[data-add-to-cart="slug"]`, `[data-cart-clear]` y `[data-checkout]`.

Contenedores: `dialog#cart-dialog`, `[data-cart-items]`, `[data-cart-count]`, `[data-cart-total]`, `[data-cart-notice]`, `[data-checkout-error]`, `[data-cart-feedback]`; opcionalmente `[data-cart-page]` en `/carrito`.

El diálogo nativo gestiona Escape, foco contenido y retorno al activador. El script gestiona restauración del foco y scroll, datos entre pestañas, errores de carga y almacenamiento bloqueado.

## Fuentes oficiales consultadas

- [API para crear preferencias](https://www.mercadopago.com.mx/developers/es/reference/online-payments/checkout-pro-preferences/create-preference/post): `POST /checkout/preferences`, ítems, moneda e `init_point`.
- [Notificaciones de Checkout Pro](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-preferences/payment-notifications): configuración y autenticación de eventos de pago mediante firma.
- [Webhooks](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-orders/resources/notifications/webhooks): verificación de origen y recuperación del recurso correspondiente.
- [Cobros internacionales en México](https://www.mercadopago.com.mx/blog/link-pago-dolares-cobrar-clientes-extranjeros): los links de pago mexicanos se configuran en MXN y la tarjeta del comprador puede efectuar conversión. Esto no confirma por sí solo la configuración de la cuenta de Beiles.
- [Cross Border](https://www.mercadopago.com.mx/developers/es/docs/cross-border-payments/cross-border-payments-checkout-api-orders): el cobro es en moneda local y la liquidación puede ser USD, sujeto a habilitación comercial. No se implementó este producto ni se asumió disponibilidad.

Validación local: `node --test tests/store.test.cjs` usa respuestas de proveedor simuladas en memoria, sin red ni pagos.
