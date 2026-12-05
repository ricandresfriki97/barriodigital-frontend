// DESARROLLO (ng serve). apiBaseUrl vacío = ng serve reenvía /api a http://localhost:8090 (proxy.conf.json).
// Reemplaza los XXXX con los datos de tu tenant de Entra
// y de tu Azure API Management. No son secretos: el SPA usa Authorization Code + PKCE (sin client secret).
export const environment = {
  production: false,
  // false = login real con Microsoft Entra ID (lo que pide la evaluación). true = elegir rol sin login (solo pruebas).
  demoMode: true,
  // URL de Azure API Management (API Manager), sin "/" al final. El frontend NUNCA llama directo a la VM.
  apiBaseUrl: '',
  auth: {
    // Authority del tenant externo de Entra: https://<subdominio>.ciamlogin.com/<tenant-id>/v2.0
    authority: 'https://XXXX.ciamlogin.com/XXXX/v2.0',
    // Application (client) ID de la app registrada "barriodigital"
    clientId: 'XXXX',
    // Scope de la API expuesta por la misma app: api://<client-id>/BarrioDigital.Access
    scope: 'openid profile offline_access api://XXXX/BarrioDigital.Access',
    // Solo para Amazon Cognito; con Entra ID se deja vacío.
    cognitoDomain: '',
  },
};
