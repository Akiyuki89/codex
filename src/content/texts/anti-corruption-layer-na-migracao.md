> [!definicao]
>
> ***Anti-Corruption Layer***, a **camada anticorrupção**, é o tradutor entre dois sistemas. O novo pede com as palavras dele; o tradutor converte, fala com o antigo e devolve tudo limpo.

> [!analogia] O intérprete
>
> Uma reunião com alguém de outro país. Sem **intérprete**, sua equipe começa a falar uma mistura das duas línguas, e em um mês ninguém entende os próprios papéis. Com ele, cada lado fala a sua. Se o parceiro mudar, troca-se o intérprete, e não a equipe.

```animacao
interprete-na-mesa-arq
```

## O que chega do antigo

```js traduz.mjs
// é assim que o sistema de dez anos responde
const doAntigo = { CD_CLI: "000123", NM_CLI: "ANA   ", ST: "A", DT_NASC: "19900512", VL_CRED: "0000015050", FL_BLQ: "N" };

const SITUACAO = { A: "ativo", I: "inativo", X: "ativo" }; // X: "ativo, veio da compra da loja 2". Descoberto em 2019.

export function paraCliente(r) {
  const situacao = SITUACAO[r.ST];
  if (!situacao) throw new Error(`situação desconhecida no antigo: ${r.ST}`); // não invente
  return {
    id: Number(r.CD_CLI),
    nome: r.NM_CLI.trim().toLowerCase().replace(/(^|\s)\p{L}/gu, (l) => l.toUpperCase()),
    situacao,
    nascimento: `${r.DT_NASC.slice(0, 4)}-${r.DT_NASC.slice(4, 6)}-${r.DT_NASC.slice(6)}`,
    creditoEmCentavos: Number(r.VL_CRED),
    bloqueado: r.FL_BLQ === "S",
  };
}
console.log(paraCliente(doAntigo));
try { paraCliente({ ...doAntigo, ST: "Z" }); } catch (e) { console.log(e.message); }
```

O resultado:

```text saída
{
  id: 123,
  nome: 'Ana',
  situacao: 'ativo',
  nascimento: '1990-05-12',
  creditoEmCentavos: 15050,
  bloqueado: false
}
situação desconhecida no antigo: Z
```

O resto do sistema novo só conhece `cliente.bloqueado`. Ele nunca verá um `FL_BLQ`, nem saberá que existiu um `X`.

## Sem o tradutor

| Um dia... | Sem | Com |
| --- | --- | --- |
| Aparece a situação `P` | Mudar em 14 arquivos | Mudar em um |
| O antigo é desligado | `FL_BLQ` fica para sempre no código | Apaga-se o tradutor |
| Chega gente nova na equipe | "O que é ST igual a X?" | Lê `situacao: "ativo"` |

## Traduzir também os erros

O antigo costuma falhar de um jeito próprio: responde **200** com um texto de erro dentro.

```js erros.mjs
class ClienteNaoExiste extends Error {}
class AntigoForaDoAr extends Error { passageiro = true; }

function abre(resposta) {
  if (resposta.includes("ERR-0042")) throw new ClienteNaoExiste("cliente não existe");
  if (resposta.startsWith("<html")) throw new AntigoForaDoAr("o antigo devolveu uma página de erro");
  return JSON.parse(resposta);
}
for (const r of ['{"CD_CLI":"7"}', "OK|ERR-0042|REG NAO ENC", "<html>Manutenção</html>"]) {
  try { console.log("veio:", abre(r)); } catch (e) { console.log(`${e.constructor.name}: ${e.message}${e.passageiro ? " (vale tentar de novo)" : ""}`); }
}
```

O resultado:

```text saída
veio: { CD_CLI: '7' }
ClienteNaoExiste: cliente não existe
AntigoForaDoAr: o antigo devolveu uma página de erro (vale tentar de novo)
```

Agora o [retry](/conceitos/retry-com-backoff) sabe quando insistir, e a tela sabe o que dizer.

## Onde ele fica

```ramos
Quem carrega o tradutor?
O novo chama o antigo -> Dentro do novo, em uma pasta só dele
Vários novos chamam o mesmo antigo -> Um pequeno serviço tradutor na frente do antigo
O antigo chama o novo -> Uma rota de entrada que aceita o formato velho
```

> [!sim] Teste com respostas reais
>
> Guarde vinte respostas de verdade do antigo, trocando os dados pessoais por inventados, e rode o tradutor em todas a cada mudança.

> [!nao] Regra de negócio no tradutor
>
> "Se for cliente antigo, dá 10% de desconto" não é tradução. O tradutor troca palavras; quem decide é o sistema novo.

> [!atencao] Vale fora da migração
>
> Sistema do governo, do banco ou do parceiro: qualquer um cuja língua você não controla merece um tradutor. Veja [Anti-corruption layer](/conceitos/anti-corruption-layer).
