# BarrioDigital — Frontend Angular · Examen Final DSY1107

SPA en **Angular 21** (componentes standalone, signals, zoneless) publicada en **AWS Amplify**.

- **Login con IDaaS (Amazon Cognito)** usando OAuth 2.0 / OpenID Connect: Authorization Code + PKCE (`oidc-client-ts`).
- Cada llamada al backend lleva `Authorization: Bearer <JWT>` y pasa por **AWS API Gateway** (API Manager), que valida el JWT.
- Vistas por rol (grupos de Cognito): **Vecino** (crear y ver sus trámites), **Funcionario** (gestionar trámites, reportes Kafka), **Administrador** (todo + catálogo y auditoría Kafka).

## Dónde está cada cosa
| Archivo | Qué hace |
|---|---|
| `src/app/auth/auth.service.ts` | Login/logout con Cognito, obtiene el JWT |
| `src/app/auth/auth.interceptor.ts` | Agrega el Bearer JWT a las llamadas al API Gateway |
| `src/app/auth/guards.ts` | Exige sesión, carga roles desde el BFF (`/api/me`), restringe rutas por rol |
| `src/app/pages/callback/` | Vuelta desde Cognito: canjea el `code` por el token |
| `src/app/core/api.service.ts` | Todas las llamadas al backend |
| `src/environments/environment.ts` | URL de API Gateway y datos de Cognito (no son secretos) |

## Configurar
En `src/environments/environment.ts` reemplaza los `XXXX` (los imprime `deploy/aws/frontend-config.sh` del backend).

## Correr y publicar
```powershell
npx -y npm@11.19.1 install
npx ng serve            # http://localhost:4200
npx ng build            # salida: dist/frontend-barriodigital/browser
Compress-Archive -Path dist\frontend-barriodigital\browser\* -DestinationPath frontend-aws.zip -Force
```
Amplify → tu app → **Deploy updates** → arrastrar `frontend-aws.zip`.

Modo demo (sin Cognito, solo pruebas locales): `demoMode: true` en `environment.development.ts`.
