// Configuração de pagamento da loja.
//
// PIX: preencha os três campos abaixo com os dados reais da conta que vai
// receber. Enquanto estiverem vazios, a página do pedido avisa que a chave
// Pix ainda não foi configurada e nenhum QR Code é gerado.
//   pixKey       — chave Pix (CPF/CNPJ, e-mail, telefone ou chave aleatória)
//   receiverName — nome do recebedor como consta na conta (máx. 25 caracteres no BR Code)
//   receiverCity — cidade do recebedor (máx. 15 caracteres no BR Code)
export const paymentConfig = {
  pixKey: "",
  receiverName: "",
  receiverCity: "",
  /** Validade do QR Code Pix exibida na página do pedido, em minutos. */
  pixExpirationMinutes: 30,
};
