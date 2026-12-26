# Configuración de Supabase para ciaohome

El catálogo público lee `public.properties` y muestra las reseñas aprobadas de `public.customer_reviews`. El panel `admin.html` requiere una sesión de Supabase Auth cuyo `app_metadata.role` sea `admin`; Row Level Security aplica los mismos permisos en la base y en las imágenes y protege la moderación de reseñas.

1. Creá un proyecto en Supabase y ejecutá `supabase-schema.sql` en el SQL Editor. Si ya tenías ciaohome conectado a Supabase, volvé a ejecutar el archivo para crear la tabla y permisos de reseñas.
2. En **Project Settings → API**, copiá la Project URL y la clave pública `anon`/publishable en `supabase-config.js`. Esa clave es pública y está limitada por las políticas RLS; nunca uses la `service_role` en este sitio.
3. En **Authentication → Users**, creá el usuario asesor. Desde los detalles del usuario, asignale `app_metadata` con `"role": "admin"` (no `user_metadata`). Cerrá y volvé a iniciar sesión para renovar el token con ese permiso.
4. Publicá el sitio. Entrá a `admin.html` para iniciar sesión, cargar propiedades, administrar imágenes y aprobar o rechazar reseñas; el catálogo público se actualiza al consultar Supabase.

Las siete tarjetas de ejemplo de opiniones solo muestran el diseño y no representan clientes reales. Al conectar Supabase, se sustituyen por reseñas reales aprobadas. El archivo de configuración se sirve públicamente porque el sitio es estático. La protección real depende de RLS y de `app_metadata`; no compartas credenciales `service_role`. Sin URL y clave configuradas, el sitio público conserva su catálogo de muestra y las opiniones no se pueden enviar.
