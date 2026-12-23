const MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Confirme seu e-mail pelo link que enviamos antes de entrar.",
  email_address_invalid: "Esse e-mail não parece válido. Confira o endereço.",
  validation_failed: "Confira o e-mail e a senha.",
  user_already_exists: "Já existe uma conta com esse e-mail. Tente entrar.",
  email_exists: "Já existe uma conta com esse e-mail. Tente entrar.",
  weak_password: "Senha fraca. Use pelo menos 6 caracteres.",
  signup_disabled: "Novos cadastros estão desativados no momento.",
  over_email_send_rate_limit: "Muitos e-mails enviados. Espere alguns minutos e tente de novo.",
  over_request_rate_limit: "Muitas tentativas. Espere alguns minutos e tente de novo.",
};

export function authErrorMessage(error: { code?: string; name?: string }) {
  if (error.name === "AuthRetryableFetchError") return "Sem conexão com o servidor. Verifique sua internet.";
  return MESSAGES[error.code ?? ""] ?? "Não foi possível concluir. Tente de novo em instantes.";
}
