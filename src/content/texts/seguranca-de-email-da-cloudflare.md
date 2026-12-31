> [!definicao]
>
> O **Email Security** da Cloudflare lê as mensagens que chegam à empresa e **separa os golpes**: páginas falsas, vírus e o pedido urgente de um chefe que não é o chefe. O produto se chamava **Area 1**.

> [!analogia] O bilhete com a letra do pai
>
> A professora recebe um papel: "o Pedro pode sair com o tio às 15h". A assinatura parece a do pai. Ela repara que o **papel é outro**, que o pai nunca escreve bilhete e que o pedido tem **pressa**. Ela liga para casa antes de abrir o portão.

```animacao
bilhete-do-pai-cloudflare
```

## Os quatro golpes mais comuns

| Golpe | Como chega | Sinal |
| --- | --- | --- |
| **Phishing** | "Sua conta será bloqueada" e um link | O link leva a outro endereço |
| **Falso chefe** (BEC) | "Estou em reunião, faça este Pix" | Pressa e segredo |
| **Falso fornecedor** | "Mudamos de banco, novo boleto em anexo" | Só a conta mudou |
| **Anexo com vírus** | "Segue a nota fiscal" | Arquivo de tipo estranho |

O segundo e o terceiro não têm link nem vírus. São **só texto**, e por isso escapam dos filtros antigos.

## O endereço quase igual

O golpista registra um nome parecido e conta com a sua pressa. Dá para medir a semelhança: quantas letras é preciso mudar para um nome virar o outro?

```js parecido.mjs
function mudancas(a, b) {                          // distância de Levenshtein
  let linha = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const nova = [i];
    for (let j = 1; j <= b.length; j++)
      nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    linha = nova;
  }
  return linha[b.length];
}
const trocas = { "0": "o", "1": "l", "3": "e", "5": "s" };
const achatar = (d) => d.replace(/rn/g, "m").replace(/[0135]/g, (c) => trocas[c]);

const nosso = "metalurgica.exemplo";
export function avaliar({ de, nome, texto }) {
  const dominio = de.split("@")[1], sinais = [];
  if (dominio !== nosso && mudancas(achatar(dominio), nosso) <= 2) sinais.push("domínio quase igual ao nosso");
  if (dominio !== nosso && nome === "Carla Diretora") sinais.push("nome da diretora, endereço de fora");
  if (/urgente|agora|sigilo/i.test(texto) && /pix|transfer/i.test(texto)) sinais.push("pressa e dinheiro juntos");
  return sinais;
}
const caixa = [
  { de: "carla@metalurgica.exemplo", nome: "Carla Diretora", texto: "Reunião às 10h" },
  { de: "carla@metalurg1ca.exemplo", nome: "Carla Diretora", texto: "Preciso de um Pix agora, com sigilo" },
  { de: "contato@rnetalurgica.exemplo", nome: "Financeiro", texto: "Segue o boleto" },
  { de: "jornal@noticias.exemplo", nome: "Jornal", texto: "As notícias do dia" },
];
for (const m of caixa) {
  const s = avaliar(m);
  console.log((s.length > 1 ? "SEGURA" : s.length ? "AVISA " : "passa "), m.de, s.length ? "- " + s.join("; ") : "");
}
```

```text quatro mensagens
passa  carla@metalurgica.exemplo 
SEGURA carla@metalurg1ca.exemplo - domínio quase igual ao nosso; nome da diretora, endereço de fora; pressa e dinheiro juntos
AVISA  contato@rnetalurgica.exemplo - domínio quase igual ao nosso
passa  jornal@noticias.exemplo 
```

Leia de novo o terceiro endereço: `rnetalurgica`. Com letra pequena, **r e n juntos parecem um m**.

O produto real usa muito mais sinais: a reputação do remetente, o histórico de conversas, o destino dos links e modelos de linguagem. O exemplo mostra só a lógica.

## Antes ou depois da entrega

| | Depois da entrega | Antes da entrega |
| --- | --- | --- |
| Como liga | API do Microsoft 365 ou cópia das mensagens | O **MX** do domínio aponta para a Cloudflare |
| Muda o DNS | Não | Sim |
| O golpe chega a aparecer | Por instantes, e é movido | Não |
| Se algo der errado | O e-mail continua chegando | O e-mail da empresa **para** |
| Bom para | Começar | Proteção mais forte |

## As etiquetas

Pela documentação de dezembro de 2026, cada mensagem recebe uma avaliação: **Malicious** (golpe), **Suspicious** (suspeita), **Spoof** (remetente falsificado), **Spam**, **Bulk** (lista de envio) ou nenhuma. Você escolhe o que fazer com cada uma: mover para o lixo, pôr em quarentena ou só marcar com um aviso.

Existe ainda o **registro de personificação**: uma lista das pessoas mais imitadas, como a diretora e o financeiro. Mensagens com esses nomes, vindas de fora, recebem mais atenção.

## Quem pode usar

O Email Security **não vem** nos planos Free e Pay-as-you-go do Zero Trust. Para quem tem Microsoft 365, há um teste grátis chamado **Retro Scan**, que examina até **14 dias** de mensagens já recebidas e mostra o que passou.

```ramos
Tenho uma empresa pequena, sem esse produto
Faça primeiro o que não custa nada
Meu domínio pode ser imitado -> configure SPF, DKIM e DMARC
Alguém pede dinheiro por e-mail -> confirme por telefone, no número que você já tem
Alguém clica em tudo -> ligue passkeys e treine com exemplos
Quero filtrar os links -> filtro de DNS do Gateway, no plano Free
```

A autenticação do domínio está explicada em [SPF, DKIM e DMARC](/conceitos/spf-dkim-e-dmarc).

> [!nao] Não confunda os nomes
>
> O [Email Routing](/conceitos/email-service-da-cloudflare) encaminha o que chega ao seu domínio para outra caixa. O **Email Security** analisa e barra golpes. Um não faz o trabalho do outro.

> [!atencao] A regra que salva é humana
>
> Nenhuma ferramenta acerta sempre. Combine com a equipe: **mudança de conta bancária e pedido urgente de dinheiro só valem depois de uma ligação**, feita para o número que já estava na agenda, e nunca para o que veio na mensagem.
