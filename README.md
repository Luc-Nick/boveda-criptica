# La Bóveda de los 9 Sellos

Aplicación web interactiva tipo calendario de adviento / cumpleaños (del **25 de diciembre de 2026** al **2 de enero de 2027**, hora oficial de Argentina `UTC-3`), con estética de portal místico inspirada en *No Man's Sky*, persistencia real en base de datos y panel de revelación final con combinación de 3 dígitos para candado físico.

---

## Estructura del proyecto

```text
├── database/
│   └── schema.sql                       # Esquema SQL de referencia para MySQL / XAMPP
├── scripts/
│   └── seed.mjs                         # Script de carga inicial / actualización de los 9 sellos
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── seals/
│   │   │   │   ├── route.js             # GET /api/seals (estado sanitizado + hora servidor)
│   │   │   │   └── [id]/unlock/route.js # POST /api/seals/:id/unlock (validación exclusiva backend)
│   │   │   └── admin/reset/route.js     # POST /api/admin/reset (solo en modo prueba)
│   │   ├── globals.css                  # Tema dark obsidian + estilos <dialog> nativo
│   │   ├── layout.js                    # Fuentes (Exo 2, Space Grotesk, JetBrains Mono) y metadata
│   │   └── page.js                      # Server Component principal
│   ├── components/
│   │   ├── VaultClient.js               # Orquestador interactivo + contador sincronizado al servidor
│   │   ├── PortalEmblem.js              # Anillo energético de 9 nodos estilo portal NMS
│   │   ├── SealCard.js                  # Celda de la grilla 3x3 (Bloqueado / Disponible / Resuelto)
│   │   ├── SealGlyph.js                 # 9 glifos geométricos SVG únicos
│   │   ├── SealModal.js                 # Modal nativo <dialog> con pista general y explicación post-resolución
│   │   └── FinalVaultPanel.js           # Revelación final: combinación de 3 dígitos + mensaje
│   └── lib/
│       ├── db.js                        # Capa de acceso a MySQL (y opción SQLite)
│       ├── normalize.js                 # Normalización de respuestas (sin tildes, espacios ni mayúsculas)
│       ├── seals-data.js                # Datos seed editables de los 9 sellos
│       ├── time.js                      # Validación estricta UTC-3 (Argentina) y secretos de bóveda
│       └── vault-service.js             # Serializador seguro (nunca filtra respuestas ni secretos)
└── .env.example                         # Variables de entorno de ejemplo
```

---

## 1. Configuración inicial local (con XAMPP / MySQL)

1. **Iniciá MySQL** desde el panel de control de **XAMPP**.
2. **Creá el archivo `.env`** copiando `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
   Editá `.env` con:
   - Tus credenciales de MySQL (`MYSQL_USER`, `MYSQL_PASSWORD`, etc. En XAMPP por defecto es `root` sin contraseña).
   - Tu combinación real de 3 dígitos en `VAULT_COMBINATION`.
   - Tu mensaje personal en `VAULT_MESSAGE`.
3. **Instalá dependencias y ejecutá el seed** (crea automáticamente la base `boveda_criptica`, la tabla `seals` y los 9 registros):
   ```powershell
   npm install
   npm run seed
   ```
   > Si en algún momento querés reiniciar el progreso desde consola, corré `npm run seed:reset`.
   > Alternativamente, si no querés levantar XAMPP, podés cambiar `DB_DRIVER=sqlite` en `.env` (requiere Node 22.5+) y correr `npm run seed`.

4. **Levantá la app en modo desarrollo**:
   ```powershell
   npm run dev
   ```
   Abrí `http://localhost:3000`.

---

## 2. Cómo editar los acertijos crípticos, respuestas y explicaciones

Tenés dos caminos igual de simples:
- **Opción A (recomendada, versionable):** editá el array `INITIAL_SEALS` en `src/lib/seals-data.js` y corré `npm run seed`. Esto actualiza textos, respuestas y explicaciones sin borrar el progreso (`is_solved`).
  - *Tip:* podés aceptar respuestas alternativas separándolas con `|`, por ejemplo: `"truco|el truco"`.
- **Opción B (visual):** abrí **phpMyAdmin** en XAMPP (`http://localhost/phpmyadmin`), entrá a `boveda_criptica` → tabla `seals` y editá las filas directamente.

---

## 3. Cómo probar todo antes del viaje (Modo Prueba)

1. Asegurate de tener `ENABLE_TEST_MODE=true` en `.env`.
2. Entrá a **`http://localhost:3000/?test=1`**.
3. Verás una barra superior **"MODO PRUEBA"** que saltea el bloqueo de fechas e incluye:
   - **Simular 8/9:** resuelve los primeros 8 sellos para que puedas probar el Sello #9 y la animación de la Bóveda Final en segundos.
   - **Reiniciar DB:** deja los 9 sellos en `0 / 9` listos para el 25 de diciembre.
4. **ANTES DE IRTE DE VIAJE (paso crítico):**
   - Reiniciá el progreso a `0 / 9` (`npm run seed:reset` o botón **Reiniciar DB**).
   - Cambiá en `.env`:
     ```env
     ENABLE_TEST_MODE=false
     FORCE_TEST_MODE=false
     ```
   - Reiniciá el servidor. Con esto `?test=1` y `/api/admin/reset` quedan completamente bloqueados.

---

## 4. Despliegue en producción en notebook local + Cloudflare Tunnel

### Paso A: Compilar y dejar Next.js corriendo en segundo plano

En la notebook vieja:

```powershell
npm run build
```

Para que Next.js quede corriendo en segundo plano y se reinicie automáticamente ante cualquier cierre, usá **PM2** (o NSSM / Tarea programada de Windows):

```powershell
npm install -g pm2
pm2 start npm --name "boveda-9-sellos" -- run start -- -p 3000
pm2 save
```

> Verificá localmente que responde en `http://localhost:3000`.
> También recordá configurar el plan de energía de la notebook vieja para que **no entre en suspensión** al cerrar la tapa ni por inactividad, y dejá **MySQL (XAMPP)** iniciado como servicio de Windows.

### Paso B: Exponer a internet con Cloudflare Tunnel (`cloudflared`)

> **Importante para el código QR:** Usá un **Named Tunnel** (túnel con nombre y dominio propio, o un subdominio en Cloudflare) para que la URL del QR sea **fija y permanente**. Los Quick Tunnels (`--url`) cambian de URL si se reinicia la notebook.

1. **Instalá `cloudflared`** en Windows:
   ```powershell
   winget install --id Cloudflare.cloudflared
   ```
2. **Creá un túnel permanente desde el panel de Cloudflare Zero Trust** (es la forma más simple y queda como servicio de Windows):
   - Entrá a **Cloudflare Dashboard → Zero Trust → Networks → Tunnels → Create a tunnel**.
   - Elegí **Cloudflared**, ponele nombre (ej. `boveda-cumple`).
   - Copiá el comando de instalación de servicio Windows con tu token y ejecutalo en PowerShell como Administrador:
     ```powershell
     cloudflared service install <TU_TOKEN_DE_CLOUDFLARE>
     ```
   - En la pestaña **Public Hostname** del túnel, agregá una ruta:
     - **Subdomain / Domain:** ej. `boveda.tudominio.com`
     - **Type:** `HTTP`
     - **URL:** `localhost:3000`
3. **Generá el QR** apuntando a `https://boveda.tudominio.com` y probalo desde tu celular usando datos móviles (sin Wi-Fi) antes del viaje.

*(Solo para pruebas rápidas sin dominio, podés correr temporalmente `cloudflared tunnel --url http://localhost:3000`, pero esa URL expira al cerrar el proceso.)*
