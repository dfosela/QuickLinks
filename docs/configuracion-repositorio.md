# Configuracion del repositorio — Geniova Link

## 1. Obtener la service account de Firebase

1. Ir a [Firebase Console](https://console.firebase.google.com/) > Proyecto **geniova-link**
2. **Configuracion del proyecto** (icono de engranaje) > **Cuentas de servicio**
3. Clic en **Generar nueva clave privada**
4. Se descargara un archivo JSON. Su contenido completo es el valor del secret `FIREBASE_SERVICE_ACCOUNT_GENIOVA_LINK`

## 2. Configurar los GitHub Secrets

En el repositorio de GitHub: **Settings > Secrets and variables > Actions > New repository secret**.

| Secret | Valor | Donde obtenerlo |
|---|---|---|
| `FIREBASE_SERVICE_ACCOUNT_GENIOVA_LINK` | Contenido completo del JSON de service account | Firebase Console > Cuentas de servicio (paso anterior) |
| `PUBLIC_FIREBASE_API_KEY` | `apiKey` del config de Firebase | Firebase Console > Configuracion del proyecto > General > Tu app web |
| `PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` | Mismo lugar |
| `PUBLIC_FIREBASE_DATABASE_URL` | `databaseURL` | Mismo lugar |
| `PUBLIC_FIREBASE_PROJECT_ID` | `projectId` | Mismo lugar |
| `PUBLIC_FIREBASE_STORAGE_BUCKET` | `storageBucket` | Mismo lugar |
| `PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` | Mismo lugar |
| `PUBLIC_FIREBASE_APP_ID` | `appId` | Mismo lugar |

> Los valores de `PUBLIC_FIREBASE_*` son los mismos que se usan en el archivo `.env` local.

## 3. Crear la rama `prod`

```bash
git checkout main
git pull origin main
git checkout -b prod
git push -u origin prod
```

A partir de aqui, cualquier push a `prod` lanzara el deploy automaticamente.

## 4. Flujo de despliegue

```
push a prod → GitHub Actions → npm ci → npm run build → deploy a Firebase Hosting
```

1. Se hace merge de `main` a `prod` (o push directo a `prod`)
2. GitHub Actions detecta el push y ejecuta el workflow `deploy-prod.yml`
3. Se instalan dependencias (`npm ci`), se construye el proyecto (`npm run build`) con las variables de entorno inyectadas desde los secrets
4. Se despliega a Firebase Hosting en el canal `live` (produccion)

El estado del deploy se puede consultar en la pestana **Actions** del repositorio en GitHub.
