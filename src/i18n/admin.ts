import type { TranslationBundle } from './merge';

export const adminTranslations: TranslationBundle = {
  en: {
    // AdminLogin
    'adminLogin.seoTitle': 'Admin Login | PRIMEPEP',
    'adminLogin.seoDescription': 'Sign in to the PRIMEPEP admin portal. Authorized personnel only.',
    'adminLogin.backToUserLogin': 'Back to User Login',
    'adminLogin.badge': 'Admin Portal',
    'adminLogin.title': 'Admin Login',
    'adminLogin.subtitle': 'Sign in to access the admin dashboard',
    'adminLogin.subtitle2fa': 'Enter 2FA code to continue',
    'adminLogin.errorInvalidCredentials': 'Invalid username or password',
    'adminLogin.errorInvalid2fa': 'Invalid 2FA code',
    'adminLogin.labelUsername': 'Username',
    'adminLogin.placeholderUsername': 'Enter admin username',
    'adminLogin.labelPassword': 'Password',
    'adminLogin.placeholderPassword': 'Enter password',
    'adminLogin.label2fa': '2FA Code',
    'adminLogin.placeholder2fa': '000000',
    'adminLogin.hint2fa': 'Enter the 6-digit code from your authenticator app',
    'adminLogin.submitVerifying': 'Verifying...',
    'adminLogin.submitVerifyLogin': 'Verify & Login',
    'adminLogin.submitLogin': 'Login as Admin',
    'adminLogin.demoTitle': 'Demo Credentials:',
    'adminLogin.demoUsername': 'Username:',
    'adminLogin.demoPassword': 'Password:',
    'adminLogin.footer': '© 2026 PRIMEPEP Admin Portal. Authorized personnel only.',

    // Admin dashboard — tabs
    'admin.tab.dashboard': 'Dashboard',
    'admin.tab.orders': 'Orders',
    'admin.tab.products': 'Products',
    'admin.tab.users': 'Users',
    'admin.tab.reviews': 'Reviews',
    'admin.tab.settings': 'Settings',
    'admin.tab.promoters': 'Promoters',
    'admin.tab.faq': 'FAQ',
    'admin.tab.content': 'Content',
    'admin.tab.overview': 'Overview',
    'admin.tab.influencers': 'Influencers',

    // Common actions
    'admin.logout': 'Logout',
    'admin.save': 'Save',
    'admin.cancel': 'Cancel',
    'admin.delete': 'Delete',
    'admin.edit': 'Edit',
    'admin.update': 'Update',
    'admin.confirm': 'Confirm',
    'admin.confirmDelete': 'Confirm Delete',

    // Search placeholders
    'admin.search.orders': 'Search by order #, email, or customer name...',
    'admin.search.users': 'Search users...',
    'admin.search.products': 'Search products...',
    'admin.search.reviews': 'Search reviews...',
    'admin.search.promoters': 'Search promoters...',

    // Order status labels
    'admin.status.awaitingPayment': 'Awaiting Payment',
    'admin.status.processing': 'Processing',
    'admin.status.shipped': 'Shipped',
    'admin.status.delivered': 'Delivered',
    'admin.status.cancelled': 'Cancelled',
    'admin.status.pendingPayment': 'Awaiting Payment',

    // Stats & lists
    'admin.stat.totalOrders': 'Total Orders',
    'admin.stat.allOrders': 'All Orders',
    'admin.stat.recentOrders': 'Recent Orders',
    'admin.noResults': 'No results',
    'admin.loading': 'Loading...',
    'admin.deleting': 'Deleting...',
    'admin.processing': 'Processing...',
    'admin.saving': 'Saving...',

    // Confirm dialogs
    'admin.confirm.deleteOrder':
      'Are you sure? This will permanently delete order #{orderNumber} and revoke any awarded points. This cannot be undone.',
    'admin.confirm.deleteProduct': 'Delete product?',
    'admin.confirm.deleteProductMessage':
      'This will permanently remove "{name}" and all its dosages. This cannot be undone.',
    'admin.confirm.deleteUser': 'Delete user?',
    'admin.confirm.deleteUserMessage':
      'This will permanently delete {email} and all associated data. This cannot be undone.',
    'admin.confirm.deleteReview': 'Delete review?',
    'admin.confirm.deleteReviewMessage':
      'This will permanently remove this review. This cannot be undone.',
    'admin.confirm.deletePromoter':
      'Delete this influencer? This cannot be undone.',
    'admin.confirm.cancelOrder': 'Cancel this order?',
  },
  es: {
    // AdminLogin
    'adminLogin.seoTitle': 'Inicio de sesión de administrador | PRIMEPEP',
    'adminLogin.seoDescription':
      'Inicia sesión en el portal de administración de PRIMEPEP. Solo personal autorizado.',
    'adminLogin.backToUserLogin': 'Volver al inicio de sesión de usuario',
    'adminLogin.badge': 'Portal de administración',
    'adminLogin.title': 'Inicio de sesión de administrador',
    'adminLogin.subtitle': 'Inicia sesión para acceder al panel de administración',
    'adminLogin.subtitle2fa': 'Introduce el código 2FA para continuar',
    'adminLogin.errorInvalidCredentials': 'Usuario o contraseña incorrectos',
    'adminLogin.errorInvalid2fa': 'Código 2FA no válido',
    'adminLogin.labelUsername': 'Usuario',
    'adminLogin.placeholderUsername': 'Introduce el usuario de administrador',
    'adminLogin.labelPassword': 'Contraseña',
    'adminLogin.placeholderPassword': 'Introduce la contraseña',
    'adminLogin.label2fa': 'Código 2FA',
    'adminLogin.placeholder2fa': '000000',
    'adminLogin.hint2fa': 'Introduce el código de 6 dígitos de tu aplicación de autenticación',
    'adminLogin.submitVerifying': 'Verificando...',
    'adminLogin.submitVerifyLogin': 'Verificar e iniciar sesión',
    'adminLogin.submitLogin': 'Iniciar sesión como administrador',
    'adminLogin.demoTitle': 'Credenciales de demostración:',
    'adminLogin.demoUsername': 'Usuario:',
    'adminLogin.demoPassword': 'Contraseña:',
    'adminLogin.footer': '© 2026 Portal de administración PRIMEPEP. Solo personal autorizado.',

    // Admin dashboard — tabs
    'admin.tab.dashboard': 'Panel',
    'admin.tab.orders': 'Pedidos',
    'admin.tab.products': 'Productos',
    'admin.tab.users': 'Usuarios',
    'admin.tab.reviews': 'Reseñas',
    'admin.tab.settings': 'Configuración',
    'admin.tab.promoters': 'Promotores',
    'admin.tab.faq': 'FAQ',
    'admin.tab.content': 'Contenido',
    'admin.tab.overview': 'Resumen',
    'admin.tab.influencers': 'Influencers',

    // Common actions
    'admin.logout': 'Cerrar sesión',
    'admin.save': 'Guardar',
    'admin.cancel': 'Cancelar',
    'admin.delete': 'Eliminar',
    'admin.edit': 'Editar',
    'admin.update': 'Actualizar',
    'admin.confirm': 'Confirmar',
    'admin.confirmDelete': 'Confirmar eliminación',

    // Search placeholders
    'admin.search.orders': 'Buscar por n.º de pedido, correo o nombre del cliente...',
    'admin.search.users': 'Buscar usuarios...',
    'admin.search.products': 'Buscar productos...',
    'admin.search.reviews': 'Buscar reseñas...',
    'admin.search.promoters': 'Buscar promotores...',

    // Order status labels
    'admin.status.awaitingPayment': 'Pago pendiente',
    'admin.status.processing': 'En proceso',
    'admin.status.shipped': 'Enviado',
    'admin.status.delivered': 'Entregado',
    'admin.status.cancelled': 'Cancelado',
    'admin.status.pendingPayment': 'Pago pendiente',

    // Stats & lists
    'admin.stat.totalOrders': 'Pedidos totales',
    'admin.stat.allOrders': 'Todos los pedidos',
    'admin.stat.recentOrders': 'Pedidos recientes',
    'admin.noResults': 'Sin resultados',
    'admin.loading': 'Cargando...',
    'admin.deleting': 'Eliminando...',
    'admin.processing': 'Procesando...',
    'admin.saving': 'Guardando...',

    // Confirm dialogs
    'admin.confirm.deleteOrder':
      '¿Estás seguro? Esto eliminará permanentemente el pedido #{orderNumber} y revocará los puntos otorgados. Esta acción no se puede deshacer.',
    'admin.confirm.deleteProduct': '¿Eliminar producto?',
    'admin.confirm.deleteProductMessage':
      'Esto eliminará permanentemente "{name}" y todas sus dosis. Esta acción no se puede deshacer.',
    'admin.confirm.deleteUser': '¿Eliminar usuario?',
    'admin.confirm.deleteUserMessage':
      'Esto eliminará permanentemente {email} y todos los datos asociados. Esta acción no se puede deshacer.',
    'admin.confirm.deleteReview': '¿Eliminar reseña?',
    'admin.confirm.deleteReviewMessage':
      'Esto eliminará permanentemente esta reseña. Esta acción no se puede deshacer.',
    'admin.confirm.deletePromoter':
      '¿Eliminar este influencer? Esta acción no se puede deshacer.',
    'admin.confirm.cancelOrder': '¿Cancelar este pedido?',
  },
};
