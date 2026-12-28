> [!definicao]
>
> Um **modelo de ameaças** é uma conversa com registro. A equipe desenha o sistema, marca onde entra coisa de fora, e pergunta o que alguém mal-intencionado tentaria em cada ponto. Cabe numa folha e muda quando o sistema muda.

> [!analogia] A excursão da escola
>
> Antes do passeio, a professora faz a lista: criança que some, alergia, chuva, ônibus que quebra. Para cada uma, decide: crachá, remédio na bolsa, capa, telefone da empresa. Terremoto ela **escreve e aceita**. A lista não assusta. Ela deixa dormir na véspera.

```animacao
lista-da-excursao-devsecops
```

## 1. O que temos

**Do visitante ao banco**

```fluxo
visitante: manda qualquer coisa
fronteira: daqui para dentro, só o que foi conferido
loja.ts: confere, pergunta quem é
nucleo.ts: decide preço e dono
banco: guarda pessoas e pedidos
```

O que vale a pena roubar ou estragar: as contas das pessoas, os pedidos, o preço, e **a chave que assina as sessões**.

## 2. O que pode dar errado

As seis letras do STRIDE ajudam a não esquecer nenhum tipo:

| Tipo | Na nossa loja | Defesa | Prova |
| --- | --- | --- | --- |
| Fingir ser outro | Insistir na senha; assinar sessão falsa | Freio, senha lenta, chave trocável | Teste e simulado |
| Mexer nos dados | Preço vindo do navegador | Total calculado do catálogo | Teste |
| Negar que fez | “Não fui eu que olhei as vendas” | Diário com o número da sessão | Simulado |
| Ver o que não pode | Pedido alheio, arquivo do servidor, pilha do erro | Conferir dono, lista de nomes, erro curto | Testes |
| Derrubar | Corpo gigante, memória sem teto | Limite de 10 mil letras e de memória | Só o limite, sem teste de carga |
| Ganhar poder | Cliente na página da gerência | Papel conferido no servidor | Teste |

## 3. O que faremos

Começamos pelo que é **fácil de explorar e caro de sofrer**: pedido alheio e busca. Derrubar a loja por excesso de acessos fica com o provedor, e isso está escrito aqui, com data para rever.

## 4. Funcionou?

É o resto do projeto. Uma defesa sem prova é uma esperança.

## O código segue o desenho

O núcleo é onde mora o dinheiro, e não conhece rede nem banco:

```ts src/nucleo.ts
export type Item = { produto: number; quantidade: number }
export type Pessoa = { id: number; papel: 'cliente' | 'gerente' }
export type Pedido = { id: number; dono: number; total: number }

/** O preço vem do catálogo. O que o navegador disser sobre preço é ignorado. */
export function totalizar(itens: Item[], precoDe: (produto: number) => number | undefined): number | null {
  if (!Array.isArray(itens) || itens.length === 0 || itens.length > 50) return null
  let total = 0
  for (const { produto, quantidade } of itens) {
    const preco = precoDe(produto)
    if (preco === undefined || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100) return null
    total += preco * quantidade
  }
  return total
}
export const podeVer = (pedido: Pedido, quem: Pessoa) => pedido.dono === quem.id || quem.papel === 'gerente'
```

`totalizar` recebe a **função que sabe o preço**, e ignora o que o pedido disser sobre isso. `podeVer` é uma linha, com nome, num lugar só. Regra de acesso espalhada em dez arquivos sempre esquece um.

## Quem junta as peças

```ts src/main.ts
import { readFileSync } from 'node:fs'
import { abrir, embaralhar } from './banco.ts'
import { criarLoja } from './loja.ts'

const banco = abrir(process.env.BANCO ?? '/dados/loja.db')
if (process.env.TREINO === 'sim' && !banco.preco(1)) {
  banco.db.exec("INSERT INTO produtos VALUES (1, 'Camiseta azul', 5000, 1), (2, 'Coleção de verão', 9000, 0)")
  banco.db.prepare('INSERT INTO pessoas VALUES (?, ?, ?, ?)').run(1, 'ana@exemplo.com', embaralhar('senha-de-ana'), 'cliente')
  banco.db.prepare('INSERT INTO pessoas VALUES (?, ?, ?, ?)').run(3, 'gil@exemplo.com', embaralhar('senha-de-gil'), 'gerente')
}
const loja = criarLoja({
  banco,
  chaves: readFileSync(process.env.CHAVES ?? '/run/secrets/chaves', 'utf8').trim(), // arquivo, e não variável de ambiente
  origem: process.env.ORIGEM ?? 'http://127.0.0.1:8080',
  fotos: new URL('../fotos', import.meta.url).pathname,
}).listen(3000)
process.once('SIGTERM', () => loja.close(() => process.exit(0)))
```

A chave vem de um **arquivo**. Variável de ambiente aparece em listagem de processos, em relatório de erro e no `docker inspect`.

> [!nao] Começar pela ferramenta
>
> Comprar o detector antes da conversa enche a tela de avisos sobre o que não importa. E nenhum detector sabe que, na sua loja, um cliente não pode ver o pedido do outro. **Só vocês sabem essa regra.**

> [!atencao] Quando refazer
>
> A cada porta nova: um envio de arquivo, um pagamento, um parceiro com acesso. Quinze minutos com a folha antiga na mão, e a pergunta “o que entra agora que não entrava?”.
