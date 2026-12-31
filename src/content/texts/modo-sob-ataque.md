> [!definicao]
>
> O **modo sob ataque** (*Under Attack mode*) faz **todo visitante** passar por uma página de conferência antes de ver o site. É um remédio forte para uma hora ruim: segura a enxurrada de pedidos falsos e incomoda um pouco quem é de verdade.

> [!analogia] A porta giratória do banco
>
> Em dia normal, a agência fica de porta aberta. Depois de um aviso de assalto, todo mundo passa pela **porta giratória**, um por um. A fila anda devagar e ninguém gosta, mas o banco **continua atendendo**. Passou o perigo, a porta volta a abrir.

```animacao
porta-giratoria-cloudflare
```

## Preciso ligar?

```ramos
O site está lento ou fora. É ataque?
Olhe Security Analytics antes de apertar o botão
Muitos pedidos, sem imagens e na mesma página -> parece ataque; pode ligar
Muitos pedidos, com navegação normal -> é sucesso; pense em cache e sala de espera
Poucos pedidos e erro 5xx -> o problema é o servidor; o botão não ajuda
Só uma rota sofrendo -> ligue só nela
```

A própria documentação chama este modo de **um dos últimos recursos**.

## Ligando no site todo

Na página inicial do domínio (**Overview**), há o interruptor **Under Attack Mode**, na coluna de ações rápidas. Em dezembro de 2026, existe em todos os planos e vale em segundos.

O que acontece com quem chega:

**A visita durante o ataque**

```fluxo
O visitante pede a página
Aparece uma tela de espera de alguns segundos
O navegador resolve o teste em silêncio
Ele ganha o cookie cf_clearance e entra
As próximas páginas abrem sem espera
```

O robô mais barato não roda o teste, e para ali.

## Ligando só onde dói

Se o alvo é o login, não castigue a loja toda. Crie uma [Configuration Rule](/conceitos/configuration-rules):

| Campo | Valor |
| --- | --- |
| Condição | `starts_with(http.request.uri.path, "/entrar")` |
| Ajuste | **I'm Under Attack**, ligado |

## O que ele quebra

Quem não é navegador **não passa no teste**. Esta conta mostra o efeito num dia comum de uma loja imaginária:

```js quem-sofre.mjs
const trafego = [
  { quem: "pessoas no navegador", n: 8000, passa: true },
  { quem: "aplicativo de celular", n: 3000, passa: false },
  { quem: "aviso de pagamento", n: 120, passa: false },
  { quem: "monitor de disponibilidade", n: 288, passa: false },
  { quem: "ataque", n: 400000, passa: false },
];
for (const t of trafego) console.log(t.passa ? "entra " : "barra ", t.quem, `(${t.n})`);
const bons = trafego.filter((t) => t.quem !== "ataque");
const perdidos = bons.filter((t) => !t.passa).reduce((s, t) => s + t.n, 0);
console.log("pedidos honestos barrados:", perdidos, "de", bons.reduce((s, t) => s + t.n, 0));
```

O resultado:

```text saída
entra  pessoas no navegador (8000)
barra  aplicativo de celular (3000)
barra  aviso de pagamento (120)
barra  monitor de disponibilidade (288)
barra  ataque (400000)
pedidos honestos barrados: 3408 de 11408
```

O **aviso de pagamento** é o caso mais caro: o cliente pagou, e a sua loja não ficou sabendo. Deixe pronta, antes da emergência, uma Configuration Rule que **desliga** este modo em `/api/` e nos endereços de aviso, protegidos de outra forma (chave, assinatura, lista de IP).

## O plano da emergência, por escrito

1. Confirmar nos painéis que é ataque.
2. Ligar o modo, no site ou na rota.
3. Achar o padrão nos eventos: um caminho, um navegador, uma rede.
4. Criar uma [regra própria](/conceitos/regras-proprias-do-waf) ou um [limite](/conceitos/limite-de-pedidos-na-cloudflare) para esse padrão.
5. **Desligar o modo** e observar.
6. Anotar a hora de cada passo.

> [!nao] Existe um meio-termo antigo
>
> O **Security Level** era um controle com vários níveis. Hoje ele fica fixo em *Always protected*, e o que sobra para você é ligar ou não o modo sob ataque. No painel novo de segurança, esse é o próprio controle que liga o modo.

> [!atencao] O botão não conserta IP exposto
>
> Se o ataque vai direto ao IP do servidor, ligar o modo não muda nada: aquele tráfego não passa pela Cloudflare. O sinal é o servidor cheio com o painel da Cloudflare **calmo**. O caminho está em [esconder o IP da origem](/conceitos/esconder-o-ip-da-origem).
