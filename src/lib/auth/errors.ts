type AuthLikeError = { code?: string; message?: string; status?: number };

/** Traduce los errores de Supabase Auth a mensajes en español para la interfaz. */
export function authErrorMessage(error: AuthLikeError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Correo o contraseña incorrectos.";
    case "email_not_confirmed":
      return "Aún no confirmas tu correo. Revisa tu bandeja de entrada (y la de spam).";
    case "user_already_exists":
    case "email_exists":
      return "Ya existe una cuenta con ese correo. Inicia sesión.";
    case "weak_password":
      return "La contraseña es muy débil: usa al menos 8 caracteres con letras y números.";
    case "same_password":
      return "La nueva contraseña debe ser distinta de la anterior.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Hiciste demasiados intentos. Espera un minuto e inténtalo de nuevo.";
    case "email_address_not_authorized":
      return "No pudimos enviar el correo de confirmación a esa dirección. Inténtalo más tarde o avisa a los administradores.";
    case "email_address_invalid":
      return "Ese correo no es válido.";
    case "signup_disabled":
      return "El registro está cerrado por ahora.";
    case "otp_expired":
      return "El enlace venció o ya se usó. Pide uno nuevo.";
    case "session_not_found":
    case "session_expired":
      return "Tu sesión venció. Vuelve a iniciar sesión.";
  }
  // El trigger de la base rechaza dominios no institucionales o datos incompletos.
  if (error.message?.toLowerCase().includes("database error saving new user")) {
    return "No pudimos crear tu cuenta. Verifica que usas tu correo institucional y completaste todos los datos.";
  }
  if (error.status === 0 || error.message?.toLowerCase().includes("fetch")) {
    return "No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.";
  }
  return "Ocurrió un error inesperado. Inténtalo de nuevo.";
}
