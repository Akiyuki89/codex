> [!definicao]
>
> **Publicar** é entregar o pacote à loja, com textos, imagens e declarações, e esperar uma **revisão**. Nela, a loja confere se o aplicativo abre, se faz o que promete e se respeita as regras. Só depois ele aparece na busca.

> [!analogia] A vistoria para abrir o restaurante
>
> A cozinha está pronta e a comida é ótima. Mesmo assim, a porta fica fechada até a **vistoria**. O fiscal quer ver a saída de emergência, o prazo dos alimentos, a licença na parede. Ele não prova o tempero. Se a despensa estiver trancada e ninguém tiver a chave, ele anota “não foi possível verificar” e vai embora. Você perde a semana por uma chave.

```animacao
vistoria-rn
```

## Antes de tudo, as contas

| | Google Play | App Store |
| --- | --- | --- |
| Preço | 25 dólares, uma vez | 99 dólares por ano |
| Painel | Play Console | App Store Connect |
| Pacote | AAB | IPA |
| Primeiro obstáculo | Teste fechado, em conta pessoal nova | Nenhum teste obrigatório |

As duas conferem a identidade de quem abre a conta, e esse tempo não depende de você. Comece **antes** de o aplicativo ficar pronto. Preços lidos em 28/12/2026.

## A ficha

| Item | Google Play | App Store |
| --- | --- | --- |
| Nome | Até 30 letras | Até 30 letras |
| Frase curta | 80 letras | Subtítulo |
| Ícone | Imagem à parte, de 512 pontos | Vai dentro do pacote |
| Capturas do celular | De 2 a 8 | De 1 a 10 |
| Imagem de destaque | 1024 × 500 | Não há |

As lojas não aceitam captura de tela que mostre outra coisa. A foto tem de ser do aplicativo que a pessoa vai baixar.

## Os formulários

**Dados que você coleta.** No Google se chama *Segurança dos dados*; na Apple, *Privacidade do app*. Você declara o que recolhe, para quê, e se vende. As bibliotecas contam: se o relatório de falhas envia o modelo do celular, isso entra. Compare com o que está em [privacidade no aplicativo](/conceitos/privacidade-e-lgpd-no-aplicativo-no-react-native).

**Política de privacidade.** Um endereço na internet, aberto, exigido nas duas.

**Classificação por idade.** Um questionário sobre violência, apostas, conversa entre pessoas.

**Acesso ao aplicativo.** Usuário e senha de teste. O Google pede que funcionem sempre, de qualquer país, sem código por SMS, com as instruções em inglês.

**Criptografia, na Apple.** Todo pacote pergunta se você usa criptografia fora do comum. Quem só usa HTTPS costuma responder que não. Dá para deixar respondido em `ios.config.usesNonExemptEncryption`, no `app.json`. Confirme o seu caso na página da Apple.

## Regras que pegam quem vem da web

- **Pagamento.** Produto físico e serviço fora do celular **não** podem usar a compra da Apple: a regra 3.1.3(e) manda cobrar por cartão ou Apple Pay. É o caso da Feirinha. Já conteúdo digital, como uma aula em vídeo, vai pela [compra da loja](/conceitos/compras-no-aplicativo-no-react-native), com exceções por país.
- **Apagar a conta.** Se dá para criar conta no aplicativo, precisa dar para apagar **ali dentro**. As duas lojas exigem. O Google pede também um endereço na web.
- **Nível do Android.** Desde 31 de agosto de 2026, aplicativo novo e atualização precisam mirar o Android 16, a API 36. O Expo SDK 58 já faz isso.
- **Ferramentas da Apple.** Desde 28 de abril de 2026, o pacote precisa ser montado com o Xcode 26 ou mais novo. A EAS cuida disso pela imagem do servidor.

## A revisão

**Do envio à loja**

```fluxo
> Você | Envia o pacote e a ficha
> Processamento | A loja lê o pacote e confere a assinatura e a versão
> Revisão | Abrem o aplicativo e seguem as suas instruções
> Aprovado | Você escolhe a hora de liberar
```

A Apple diz que revisa pelo menos metade dos envios em menos de 24 horas e 90% em menos de 48. O Google avisa que algumas contas esperam sete dias ou mais. Não marque a festa de lançamento para o dia do envio.

Segundo a Apple, mais de 40% dos problemas sem solução são de uma regra só, a **2.1, aplicativo incompleto**: trava ao abrir, texto de enchimento, link quebrado, conta de teste que não entra.

## Se recusarem

1. Leia o número da regra e a captura de tela que vem junto.
2. Tente repetir no mesmo aparelho e na mesma versão do sistema.
3. Se o erro é seu, conserte e mande de novo.
4. Se eles não entenderam, **responda** ali mesmo, com um vídeo curto.
5. Se discordar da regra, as duas lojas aceitam recurso.

Quem revisa testa com o seu servidor de verdade. Se a Zuleide só vende aos sábados e a revisão acontece na terça, a tela aparece deserta. Deixe uma banca de teste sempre aberta para a conta da loja.

> [!sim] Escreva para quem revisa
>
> No campo de observações, explique em cinco linhas o que o aplicativo faz, com que conta entrar e onde fica o que é difícil de achar. Diga por que pede a localização.

> [!nao] Esconder uma função da revisão
>
> Ligar pelo servidor, depois da aprovação, uma tela que você sabia proibida. As duas lojas tratam como enganação, e a punição atinge a conta inteira.

> [!atencao] Regras de loja têm prazo de validade
>
> Taxas, medidas de imagem e níveis de API mudam todo ano. Use as datas daqui como ponto de partida e confira a página oficial antes de enviar.
