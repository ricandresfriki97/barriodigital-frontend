// PRODUCCIÓN (ng build → Azure Static Web Apps). Reemplaza los XXXX con los datos de tu tenant de Entra
// y de tu Azure API Management. No son secretos: el SPA usa Authorization Code + PKCE (sin client secret).
export const environment = {
  production: true,
  // false = login real con Microsoft Entra ID (lo que pide la evaluación). true = elegir rol sin login (solo pruebas).
  demoMode: false,
  // URL de Azure API Management (API Manager), sin "/" al final. El frontend NUNCA llama directo a la VM.
  apiBaseUrl: 'https://barriodigital-apim-11317.azure-api.net/bd',
  auth: {
    // Authority del tenant externo de Entra: https://<subdominio>.ciamlogin.com/<tenant-id>/v2.0
    authority: 'https://barriodigitalricardo.ciamlogin.com/ddc578f3-3910-4e10-9e5a-c8f32012c99f/v2.0',
    // Application (client) ID de la app registrada "barriodigital"
    clientId: 'f9ba9a15-b4c2-47fd-88a9-76cb189bd279',
    // Scope de la API expuesta por la misma app: api://<client-id>/BarrioDigital.Access
    scope: 'openid profile offline_access api://f9ba9a15-b4c2-47fd-88a9-76cb189bd279/BarrioDigital.Access',
    // Solo para Amazon Cognito; con Entra ID se deja vacío.
    cognitoDomain: '',
  },
};
