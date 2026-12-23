## microsoft-entra-id
- É o serviço de identidade da Microsoft, o antigo Azure Active Directory.
- Onde houver identidade gerenciada, use-a no lugar de um segredo.
- Ele autentica. O que cada pessoa pode fazer continua sendo decisão da sua aplicação.

## azure-app-service
- Você entrega o código ou um contêiner, e o Azure cuida das máquinas.
- Não guarde uploads no disco da aplicação: use um serviço de armazenamento.
- O plano é cobrado mesmo sem tráfego, e as aplicações nele dividem CPU e memória.
