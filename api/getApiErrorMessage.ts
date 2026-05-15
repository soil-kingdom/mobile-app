import { isAxiosError } from 'axios';

function detailToString(detail: unknown): string {
   if (detail == null) return '';
   if (typeof detail === 'string') return detail;
   if (Array.isArray(detail)) {
      return detail
         .map(entry => {
            if (entry && typeof entry === 'object' && 'msg' in entry) {
               return String((entry as { msg: unknown }).msg);
            }
            return '';
         })
         .filter(Boolean)
         .join(' · ');
   }
   return '';
}

/**
 * Message utilisateur à partir d’une erreur Axios / réseau (écran historique, etc.).
 */
export function getApiErrorMessage(err: unknown): string {
   if (isAxiosError(err)) {
      if (err.code === 'ECONNABORTED') {
         return 'La requête a expiré. Vérifiez le réseau ou réessayez.';
      }
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
         return 'Impossible de joindre le serveur. Vérifiez la connexion ou l’URL de l’API.';
      }

      const status = err.response?.status;
      const data = err.response?.data as { detail?: unknown } | undefined;
      const detail = detailToString(data?.detail);

      if (status === 401) {
         return 'Session expirée ou non valide. Déconnectez-vous puis reconnectez-vous.';
      }

      if (status === 422) {
         return (
            detail ||
            'Paramètres de requête invalides (dates, identifiants, etc.).'
         );
      }

      if (status != null && status >= 500) {
         return detail || 'Erreur serveur. Réessayez plus tard.';
      }

      if (status != null && detail) {
         return detail;
      }

      if (status != null) {
         return `Erreur ${status}. ${detail}`.trim();
      }

      return 'Réponse serveur inattendue.';
   }

   return 'Impossible de charger les données. Réessayez.';
}
