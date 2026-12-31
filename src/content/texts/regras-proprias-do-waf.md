> [!definicao]
>
> Uma **regra própria** (*custom rule*) junta uma **condição**, escrita por você, e uma **ação**. "Se o pedido é para `/admin` **e** não vem do escritório, **bloqueie**." Elas são a primeira camada do WAF e substituem as antigas *Firewall Rules*.

> [!analogia] As regras do síndico
>
> O condomínio já tem trava, câmera e alarme. O síndico acrescenta o que só **aquele prédio** precisa: "mudança só de manhã", "a cobertura só com crachá". Quem escreve conhece a casa, e por isso a regra é curta.

```animacao
regras-do-sindico-cloudflare
```

## As ações

| Ação | O que acontece | Encerra? |
| --- | --- | --- |
| **Block** | Página de erro 403 | Sim |
| **Managed Challenge** | A Cloudflare confere se é gente, quase sempre sem clique | Sim, se não passar |
| **Non-Interactive Challenge** | O navegador faz uma conta em silêncio | Sim, se não passar |
| **Interactive Challenge** | A pessoa precisa clicar | Sim, se não passar |
| **Skip** | Pula o que você escolher | Não |
| **Log** | Só anota (Enterprise) | Não |

## Cinco regras que valem ouro no Free

Em dezembro de 2026, o plano Free tem **5** regras. Estas cabem na maioria dos sites:

| Nome | Condição | Ação |
| --- | --- | --- |
| Arquivos secretos | `ends_with(http.request.uri.path, "/.env") or starts_with(http.request.uri.path, "/.git")` | Block |
| Painel só do escritório | `starts_with(http.request.uri.path, "/admin") and not ip.src in $escritorio` | Block |
| Login com conferência | `http.request.uri.path eq "/entrar" and http.request.method eq "POST"` | Managed Challenge |
| Método que não uso | `not http.request.method in {"GET" "HEAD" "POST" "OPTIONS"}` | Block |
| Parceiro que integra | `ip.src in $parceiros and starts_with(http.request.uri.path, "/api/")` | Skip |

`$escritorio` e `$parceiros` são [listas de IP](/conceitos/listas-de-ip-na-cloudflare). O modo de escrever a condição está em [expressões](/conceitos/expressoes-de-regras-da-cloudflare).

Cuidado com a terceira: se o login é enviado por JavaScript, um desafio no meio do envio quebra a tela. O artigo sobre [desafios](/conceitos/desafios-da-cloudflare) mostra a saída.

## A ordem muda o resultado

As regras são lidas **de cima para baixo**. A do parceiro está em último na tabela, e isso é um erro. Veja numa imitação:

```js ordem.mjs
const parceiro = { nome: "libera parceiro", acao: "skip", se: (p) => p.ip === "203.0.113.7" };
const metodo = { nome: "método proibido", acao: "block", se: (p) => p.metodo === "PUT" };
const pedido = { ip: "203.0.113.7", metodo: "PUT", caminho: "/api/estoque" };

function avaliar(regras) {
  for (const r of regras) {
    if (!r.se(pedido)) continue;
    if (r.acao === "block") return `bloqueado por "${r.nome}"`;
    if (r.acao === "skip") return `liberado por "${r.nome}"`;
  }
  return "nenhuma regra combinou";
}
console.log("parceiro no fim:   ", avaliar([metodo, parceiro]));
console.log("parceiro no começo:", avaliar([parceiro, metodo]));
```

O resultado:

```text saída
parceiro no fim:    bloqueado por "método proibido"
parceiro no começo: liberado por "libera parceiro"
```

O **Skip** pode pular as regras próprias que faltam, o limite de pedidos, o Super Bot Fight Mode e as regras gerenciadas. O **Bot Fight Mode** do plano Free fica de fora: ele roda à parte e não pode ser pulado.

## Escrevendo a primeira

**Do rascunho à regra ligada**

```fluxo
Abra Security > Security rules e crie uma regra própria
Escreva a condição mais estreita que resolve
Escolha Managed Challenge, e não Block
Veja os eventos no dia seguinte
Troque para Block se só caiu quem devia
```

A resposta do bloqueio é uma página da Cloudflare com o **Ray ID**, um número que ajuda a achar o evento. Do plano Pro em diante, a página do bloqueio pode ser trocada por uma sua.

> [!nao] Bloquear por país é uma rede furada
>
> Quem quer entrar usa um servidor em outro país. E o cliente viajando fica de fora. Serve para cortar barulho em área administrativa, e não como proteção principal.

> [!atencao] Não se tranque do lado de fora
>
> Uma regra sobre o seu próprio IP para de funcionar quando a operadora troca o número. A saída é sempre o painel da Cloudflare, que não passa pelas regras do seu domínio: entre lá e desligue a regra.
