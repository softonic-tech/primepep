import type { TranslationBundle } from './merge';

export const pagesTranslations: TranslationBundle = {
  en: {
    // NotFound
    'notFound.documentTitle': 'Page Not Found | PRIMEPEP',
    'notFound.heading': 'Page Not Found',
    'notFound.description':
      "Sorry, the page you're looking for doesn't exist. It might have been moved or deleted.",
    'notFound.linkHome': 'Home',
    'notFound.linkShop': 'Shop',
    'notFound.linkContact': 'Contact',
    'notFound.goBack': 'Go Back',

    // CheckoutSuccess
    'checkoutSuccess.documentTitle': 'Order confirmed | PRIMEPEP',
    'checkoutSuccess.heading': 'Payment received',
    'checkoutSuccess.subtitle': 'Thank you — your order is confirmed. We will email you shortly.',
    'checkoutSuccess.orderConfirmedHeading': 'ORDER CONFIRMED',
    'checkoutSuccess.orderConfirmedNote':
      'Confirmation is on its way. We dispatch within 24 hours of cleared payment.',
    'checkoutSuccess.orderNumberLabel': 'Order #',
    'checkoutSuccess.noOrderNumberHint':
      'Save this page or check your inbox — your confirmation email includes your order number.',
    'checkoutSuccess.sessionRef': 'Ref: {sessionId}',
    'checkoutSuccess.bankTransferNote':
      'If you were paying by bank transfer, return to checkout or check your email for bank details.',
    'checkoutSuccess.trackOrder': 'Track an order',
    'checkoutSuccess.supportTelegram': 'Support on Telegram',
    'checkoutSuccess.continueShopping': 'Continue shopping',
    'checkoutSuccess.researchDisclaimer': 'For research use only. Not for human consumption.',

    // CheckoutCancel
    'checkoutCancel.documentTitle': 'Checkout cancelled | PRIMEPEP',
    'checkoutCancel.heading': 'Payment cancelled',
    'checkoutCancel.description':
      'No charge was made. Your cart is unchanged — you can complete checkout whenever you are ready.',
    'checkoutCancel.referenceOrder': 'Reference order {order} was not completed.',
    'checkoutCancel.returnToCheckout': 'Return to checkout',
    'checkoutCancel.backToShop': 'Back to shop',

    // FAQ
    'faq.seoTitle': 'FAQ | PRIMEPEP - Frequently Asked Questions',
    'faq.seoDescription':
      'Find answers to common questions about ordering, shipping, products, and more.',
    'faq.eyebrow': 'SUPPORT',
    'faq.titleBefore': 'Frequently Asked ',
    'faq.titleHighlight': 'Questions',
    'faq.subtitle':
      'Find answers to common questions about ordering, shipping, products, and more.',
    'faq.searchPlaceholder': 'Search for answers...',
    'faq.categoryAll': 'All',
    'faq.emptyState': 'No questions found. Try a different search.',
    'faq.ctaHeading': 'Still have questions?',
    'faq.ctaDescription':
      "Can't find the answer you're looking for? Contact our support team.",
    'faq.ctaButton': 'Contact Support',

    // TrackOrder
    'trackOrder.documentTitle': 'Track Order | PRIMEPEP',
    'trackOrder.backToShop': 'Back to Shop',
    'trackOrder.eyebrow': 'ORDER TRACKING',
    'trackOrder.titleBefore': 'Track Your ',
    'trackOrder.titleHighlight': 'Order',
    'trackOrder.subtitle': 'Enter your order number and the email you used at checkout.',
    'trackOrder.orderNumberLabel': 'Order Number',
    'trackOrder.orderNumberPlaceholder': 'e.g. ABCD1234',
    'trackOrder.emailLabel': 'Email used at checkout',
    'trackOrder.emailPlaceholder': 'you@example.com',
    'trackOrder.submitting': 'Looking up…',
    'trackOrder.submit': 'Track Order',
    'trackOrder.privacyNote': 'We only show status details — no billing or personal information.',
    'trackOrder.resultOrderNumber': 'Order Number',
    'trackOrder.copyOrderNumber': 'Copy order number',
    'trackOrder.placedAt': 'Placed {date}',
    'trackOrder.cancelledHeading': 'This order has been cancelled.',
    'trackOrder.cancelledDescription':
      "If this wasn't expected, please contact our support team and we'll sort it out right away.",
    'trackOrder.trackingNumberLabel': 'Tracking Number',
    'trackOrder.shippingVia': 'Shipping via {method}',
    'trackOrder.itemsCount': 'Items ({count})',
    'trackOrder.itemFree': 'Free',
    'trackOrder.itemQuantity': '× {quantity}',
    'trackOrder.subtotal': 'Subtotal',
    'trackOrder.shipping': 'Shipping',
    'trackOrder.total': 'Total',
    'trackOrder.helpHint':
      "Can't find your order number? Check the confirmation email we sent when you placed the order — the number is printed near the top.",
    'trackOrder.timelineCurrent': 'Current',

    // TrackOrder — status badges
    'trackOrder.status.unknown': 'Unknown',
    'trackOrder.status.cancelled': 'Cancelled',
    'trackOrder.status.delivered': 'Delivered',
    'trackOrder.status.shipped': 'Shipped',
    'trackOrder.status.processing': 'Processing',
    'trackOrder.status.pendingPayment': 'Awaiting Payment',

    // TrackOrder — timeline stages
    'trackOrder.stage.placed.label': 'Order Placed',
    'trackOrder.stage.placed.description': "We've received your order.",
    'trackOrder.stage.paid.label': 'Payment Received',
    'trackOrder.stage.paid.description': 'Funds confirmed — preparing your items.',
    'trackOrder.stage.processing.label': 'Processing',
    'trackOrder.stage.processing.description': "We're packing your order for dispatch.",
    'trackOrder.stage.shipped.label': 'Shipped',
    'trackOrder.stage.shipped.description': 'Out for delivery.',
    'trackOrder.stage.delivered.label': 'Delivered',
    'trackOrder.stage.delivered.description': 'Your order has arrived.',

    // TrackOrder — email status strip
    'trackOrder.email.sending': 'Sending a copy of this update to {email}…',
    'trackOrder.email.sent':
      "We've emailed this update to {email}. Check your inbox (and spam folder, just in case).",
    'trackOrder.email.cooldown':
      "We already emailed this status to {email} a moment ago — we won't send it again right away.",
    'trackOrder.email.failed':
      "We couldn't send the status email to {email} right now — the status above is still up to date.",

    // TrackOrder — errors
    'trackOrder.error.enterOrderNumber': 'Please enter an order number.',
    'trackOrder.error.enterEmail': 'Please enter the email you used at checkout.',
    'trackOrder.error.invalidEmail': "That email address doesn't look right.",
    'trackOrder.error.serverUnreachable':
      "We couldn't reach our servers. Please try again in a moment.",
    'trackOrder.error.notFound':
      "We couldn't find an order matching that number and email. Double-check both and try again.",
    'trackOrder.error.generic': 'Something went wrong. Please try again.',
  },
  es: {
    // NotFound
    'notFound.documentTitle': 'Página no encontrada | PRIMEPEP',
    'notFound.heading': 'Página no encontrada',
    'notFound.description':
      'Lo sentimos, la página que buscas no existe. Puede que se haya movido o eliminado.',
    'notFound.linkHome': 'Inicio',
    'notFound.linkShop': 'Tienda',
    'notFound.linkContact': 'Contacto',
    'notFound.goBack': 'Volver',

    // CheckoutSuccess
    'checkoutSuccess.documentTitle': 'Pedido confirmado | PRIMEPEP',
    'checkoutSuccess.heading': 'Pago recibido',
    'checkoutSuccess.subtitle':
      'Gracias — tu pedido está confirmado. Te enviaremos un correo en breve.',
    'checkoutSuccess.orderConfirmedHeading': 'PEDIDO CONFIRMADO',
    'checkoutSuccess.orderConfirmedNote':
      'La confirmación está en camino. Enviamos en un plazo de 24 horas tras la confirmación del pago.',
    'checkoutSuccess.orderNumberLabel': 'Pedido n.º',
    'checkoutSuccess.noOrderNumberHint':
      'Guarda esta página o revisa tu bandeja de entrada — el correo de confirmación incluye tu número de pedido.',
    'checkoutSuccess.sessionRef': 'Ref.: {sessionId}',
    'checkoutSuccess.bankTransferNote':
      'Si ibas a pagar por transferencia bancaria, vuelve al pago o revisa tu correo para los datos bancarios.',
    'checkoutSuccess.trackOrder': 'Seguir un pedido',
    'checkoutSuccess.supportTelegram': 'Soporte en Telegram',
    'checkoutSuccess.continueShopping': 'Seguir comprando',
    'checkoutSuccess.researchDisclaimer':
      'Solo para uso en investigación. No apto para consumo humano.',

    // CheckoutCancel
    'checkoutCancel.documentTitle': 'Pago cancelado | PRIMEPEP',
    'checkoutCancel.heading': 'Pago cancelado',
    'checkoutCancel.description':
      'No se ha realizado ningún cargo. Tu carrito no ha cambiado — puedes completar el pago cuando quieras.',
    'checkoutCancel.referenceOrder': 'El pedido de referencia {order} no se completó.',
    'checkoutCancel.returnToCheckout': 'Volver al pago',
    'checkoutCancel.backToShop': 'Volver a la tienda',

    // FAQ
    'faq.seoTitle': 'Preguntas frecuentes | PRIMEPEP - Preguntas habituales',
    'faq.seoDescription':
      'Encuentra respuestas a preguntas habituales sobre pedidos, envíos, productos y más.',
    'faq.eyebrow': 'SOPORTE',
    'faq.titleBefore': 'Preguntas ',
    'faq.titleHighlight': 'frecuentes',
    'faq.subtitle':
      'Encuentra respuestas a preguntas habituales sobre pedidos, envíos, productos y más.',
    'faq.searchPlaceholder': 'Buscar respuestas...',
    'faq.categoryAll': 'Todas',
    'faq.emptyState': 'No se encontraron preguntas. Prueba con otra búsqueda.',
    'faq.ctaHeading': '¿Sigues con dudas?',
    'faq.ctaDescription':
      '¿No encuentras la respuesta que buscas? Contacta con nuestro equipo de soporte.',
    'faq.ctaButton': 'Contactar soporte',

    // TrackOrder
    'trackOrder.documentTitle': 'Seguir pedido | PRIMEPEP',
    'trackOrder.backToShop': 'Volver a la tienda',
    'trackOrder.eyebrow': 'SEGUIMIENTO DE PEDIDO',
    'trackOrder.titleBefore': 'Sigue tu ',
    'trackOrder.titleHighlight': 'pedido',
    'trackOrder.subtitle':
      'Introduce tu número de pedido y el correo que usaste al pagar.',
    'trackOrder.orderNumberLabel': 'Número de pedido',
    'trackOrder.orderNumberPlaceholder': 'p. ej. ABCD1234',
    'trackOrder.emailLabel': 'Correo usado al pagar',
    'trackOrder.emailPlaceholder': 'tu@ejemplo.com',
    'trackOrder.submitting': 'Buscando…',
    'trackOrder.submit': 'Seguir pedido',
    'trackOrder.privacyNote':
      'Solo mostramos el estado del pedido — sin datos de facturación ni información personal.',
    'trackOrder.resultOrderNumber': 'Número de pedido',
    'trackOrder.copyOrderNumber': 'Copiar número de pedido',
    'trackOrder.placedAt': 'Realizado el {date}',
    'trackOrder.cancelledHeading': 'Este pedido ha sido cancelado.',
    'trackOrder.cancelledDescription':
      'Si no era lo esperado, contacta con nuestro equipo de soporte y lo resolveremos de inmediato.',
    'trackOrder.trackingNumberLabel': 'Número de seguimiento',
    'trackOrder.shippingVia': 'Envío mediante {method}',
    'trackOrder.itemsCount': 'Artículos ({count})',
    'trackOrder.itemFree': 'Gratis',
    'trackOrder.itemQuantity': '× {quantity}',
    'trackOrder.subtotal': 'Subtotal',
    'trackOrder.shipping': 'Envío',
    'trackOrder.total': 'Total',
    'trackOrder.helpHint':
      '¿No encuentras tu número de pedido? Revisa el correo de confirmación que enviamos al hacer el pedido — el número aparece cerca del inicio.',
    'trackOrder.timelineCurrent': 'Actual',

    // TrackOrder — status badges
    'trackOrder.status.unknown': 'Desconocido',
    'trackOrder.status.cancelled': 'Cancelado',
    'trackOrder.status.delivered': 'Entregado',
    'trackOrder.status.shipped': 'Enviado',
    'trackOrder.status.processing': 'En preparación',
    'trackOrder.status.pendingPayment': 'Pendiente de pago',

    // TrackOrder — timeline stages
    'trackOrder.stage.placed.label': 'Pedido realizado',
    'trackOrder.stage.placed.description': 'Hemos recibido tu pedido.',
    'trackOrder.stage.paid.label': 'Pago recibido',
    'trackOrder.stage.paid.description': 'Fondos confirmados — preparando tus artículos.',
    'trackOrder.stage.processing.label': 'En preparación',
    'trackOrder.stage.processing.description': 'Estamos empaquetando tu pedido para el envío.',
    'trackOrder.stage.shipped.label': 'Enviado',
    'trackOrder.stage.shipped.description': 'En camino a su destino.',
    'trackOrder.stage.delivered.label': 'Entregado',
    'trackOrder.stage.delivered.description': 'Tu pedido ha llegado.',

    // TrackOrder — email status strip
    'trackOrder.email.sending': 'Enviando una copia de esta actualización a {email}…',
    'trackOrder.email.sent':
      'Hemos enviado esta actualización a {email}. Revisa tu bandeja de entrada (y la carpeta de spam, por si acaso).',
    'trackOrder.email.cooldown':
      'Ya enviamos este estado a {email} hace un momento — no lo volveremos a enviar de inmediato.',
    'trackOrder.email.failed':
      'No pudimos enviar el correo de estado a {email} en este momento — el estado mostrado arriba sigue siendo correcto.',

    // TrackOrder — errors
    'trackOrder.error.enterOrderNumber': 'Introduce un número de pedido.',
    'trackOrder.error.enterEmail': 'Introduce el correo que usaste al pagar.',
    'trackOrder.error.invalidEmail': 'Esa dirección de correo no parece válida.',
    'trackOrder.error.serverUnreachable':
      'No pudimos conectar con nuestros servidores. Inténtalo de nuevo en un momento.',
    'trackOrder.error.notFound':
      'No encontramos un pedido con ese número y correo. Comprueba ambos e inténtalo de nuevo.',
    'trackOrder.error.generic': 'Algo salió mal. Inténtalo de nuevo.',
  },
};
