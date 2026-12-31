> [!definicao]
>
> **Cache Reserve** é um **depósito permanente** atrás do cache comum. As cópias ficam nele mesmo sem visitas, e a borda busca lá antes de incomodar a sua origem.

> [!analogia] O guarda-roupa e o depósito alugado
>
> No guarda-roupa cabe o que você usa. Quando enche, algo sai. As roupas de frio vão para um **depósito alugado**: custa um pouco por mês, mas em junho você **não compra casaco de novo**.

```animacao
deposito-alugado-cloudflare
```

## Por que o cache comum esquece

A guarda de cada cidade é dividida entre todos os clientes. Quando falta espaço, sai o que está parado há mais tempo. O prazo de um ano no `Cache-Control` é um **máximo**, e não uma promessa.

Para o logo do site isso não importa. Para um acervo com um milhão de fotos, em que cada uma recebe três visitas por mês, quase todo pedido acaba voltando à origem.

## Como ele entra no caminho

**A ordem da procura**

```fluxo
A cidade do visitante não tem a cópia
A cidade central também não
O Cache Reserve tem
A cópia volta para as duas cidades e para o visitante
A origem só é chamada se o depósito também não tiver
```

O depósito é construído sobre o [R2](/conceitos/r2-da-cloudflare), o armazenamento de arquivos da Cloudflare. Você não vê um bucket: ele cuida de tudo sozinho.

## O que pode entrar

A documentação pede, de cada arquivo:

- ser candidato ao cache pelas regras normais;
- ter prazo de pelo menos **10 horas**, venha ele da origem ou de uma regra;
- trazer o cabeçalho **Content-Length**, que informa o tamanho.

Um arquivo que passa **30 dias** sem ser pedido sai do depósito. Cada pedido recomeça a contagem.

## Quanto custa

Preços da documentação em dezembro de 2026, em dólar:

| Item | Preço |
| --- | --- |
| Espaço | 0,015 por GB por mês |
| Gravação (*Class A*) | 4,50 por milhão |
| Leitura (*Class B*) | 0,36 por milhão |

As operações são arredondadas **para cima, até o próximo milhão**. E há um aumento anunciado: o espaço passa a **0,0185 por GB** a partir de 1º de janeiro de 2027 para quem assinar dali em diante, e em 15 de março de 2027 para quem já assinava.

Esta conta olha um mês comum de um acervo de 2.000 GB, em que chegam 50 mil fotos novas. O preço da saída de dados é um exemplo; troque pelo do seu provedor:

```js conta.mjs
const milhoes = (n) => Math.ceil(n / 1e6);
const mb = 2;              // tamanho médio de cada foto
const saidaPorGB = 0.09;   // exemplo de preço de uma nuvem pública
const saida = (pedidos) => (pedidos * mb / 1000) * saidaPorGB;

const mes = { gb: 2000, novas: 50_000, pedidos: 3_000_000 };

function comReserva(porGB) {
  const operacoes = milhoes(mes.novas) * 4.5 + milhoes(mes.pedidos) * 0.36;
  return mes.gb * porGB + operacoes + saida(mes.novas); // cada foto nova sai uma vez da origem
}

console.log("origem mandando tudo:  US$", saida(mes.pedidos).toFixed(2));
console.log("Cache Reserve hoje:    US$", comReserva(0.015).toFixed(2));
console.log("Cache Reserve em 2027: US$", comReserva(0.0185).toFixed(2));
```

O resultado:

```text saída
origem mandando tudo:  US$ 540.00
Cache Reserve hoje:    US$ 44.58
Cache Reserve em 2027: US$ 51.58
```

O ganho vem da saída de dados que deixou de ser paga. No primeiro mês ele é menor, porque o acervo inteiro precisa sair da origem uma vez. Se a sua origem não cobra saída, a conta muda de lado.

## Vale para você?

```ramos
Cache Reserve compensa?
Como é o seu site?
Acervo grande, poucas visitas por arquivo -> sim, é o caso ideal
Origem em nuvem que cobra saída -> provavelmente sim, faça a conta
Site pequeno e visitado -> não, o cache comum resolve
Conteúdo que muda de hora em hora -> não, nem entra, por causa das 10 horas
Os arquivos já moram no R2 -> não, a saída do R2 já não é cobrada
```

## Ligando

No painel, em **Caching > Cache Reserve**, clique em **Enable storage sync**. Ligue o [Tiered Cache](/conceitos/tiered-cache) antes: sem ele, várias cidades gravam a mesma cópia e as operações sobem. Dá para restringir por [Cache Rule](/conceitos/cache-rules), por exemplo aceitando só arquivos acima de certo tamanho.

O recurso também faz parte do pacote [Smart Shield](/conceitos/smart-shield).

> [!nao] Limpar não apaga o depósito na hora
>
> Limpar por URL remove a cópia. Por etiqueta, prefixo, nome ou tudo, a cópia deixa de ser usada, mas **continua ocupando espaço e sendo cobrada** até ser trocada ou vencer. Para esvaziar, há um botão próprio na página do Cache Reserve.

> [!atencao] Invalidar poupa gravações
>
> Se só alguns arquivos de um grupo mudaram, use [invalidar](/conceitos/limpar-o-cache-da-cloudflare) no lugar de limpar. O que não mudou é reaproveitado, sem descer inteiro da origem de novo.
