> [!definicao]
>
> Um **público personalizado** é feito de pessoas que **já conhecem você**. Um **semelhante** (*lookalike*) é feito de pessoas **novas**, parecidas com as primeiras.

> [!analogia] As sementes da horta
>
> A vizinha separa as sementes do tomate mais doce, do pé que **aguentou a seca**. No ano seguinte, a horta inteira é boa. O marido, com pressa, plantou sementes de **todos** os tomates, inclusive os azedos. Nasceu muita coisa. Quase toda azeda. A muda repete a semente que você deu.

```animacao
sementes-da-horta-trafego
```

## De onde vem cada um

| Origem | Exemplo | Atenção |
| --- | --- | --- |
| **Site ou app** | Viu o kit em 30 dias | Só quem permitiu |
| **Lista de clientes** | E-mail ou telefone, com *hash* | Permissão e atualização |
| **Interação na rede** | Assistiu a metade do vídeo | Interesse fraco |

A lista de clientes tem nomes diferentes: *Custom Audience* na Meta, **segmentação por lista de clientes** (*Customer Match*) no Google.

## Tamanhos mínimos

| Plataforma | Mínimo |
| --- | --- |
| **Google Ads** | 100 usuários **ativos** nos últimos 30 dias, em Pesquisa, Display e YouTube |
| **Google**, lista de clientes | Os membros valem por até 540 dias. Depois saem, se você não atualizar |
| **Meta**, semelhante | Semente com pelo menos 100 pessoas de um país |

Conferido em 27/12/2026. O mínimo liga o recurso. Para **funcionar bem**, conte com milhares, porque só uma parte da lista é reconhecida.

## Escolher a semente

| Semente | O sistema imita |
| --- | --- |
| Todos os visitantes | Curiosos |
| Todos os compradores | Inclusive quem devolveu |
| **Clientes fiéis, com boa margem** | Quem você quer |
| Quem só compra com cupom | Caçadores de desconto |

Os fiéis saem direto da [análise RFM](/conceitos/segmentacao-rfm).

## Montar as listas sem misturar

```js listas.mjs
const clientes = [
  { id: 'c1', permite: true, pedidos: 4, devolucoes: 0 },
  { id: 'c2', permite: true, pedidos: 1, devolucoes: 1 },
  { id: 'c3', permite: false, pedidos: 6, devolucoes: 0 },
  { id: 'c4', permite: true, pedidos: 3, devolucoes: 0 },
]
const visitantes = new Set(['v1', 'v2', 'c1', 'c4'])

const podemSair = clientes.filter((c) => c.permite)
const compradores = new Set(podemSair.map((c) => c.id))
const semente = podemSair.filter((c) => c.pedidos >= 3 && c.devolucoes === 0).map((c) => c.id)

console.log('semente:', semente.join(', '))
console.log('primeira compra:', [...visitantes.difference(compradores)].join(', '))
console.log('fora da lista por escolha:', clientes.filter((c) => !c.permite).length)
```

```bash
node listas.mjs
```

```text
semente: c1, c4
primeira compra: v1, v2
fora da lista por escolha: 1
```

`c3` é a melhor cliente da loja e **não** entra: ela não permitiu. `c1` e `c4` visitaram o site e ficam fora da campanha de primeira compra, porque já são clientes.

## A lista envelhece

- Quem **pediu para sair** precisa sair **também** das plataformas. Automatize.
- Quem comprou hoje precisa entrar na exclusão hoje.
- Trocou de e-mail? A correspondência cai aos poucos. Atualize toda semana.

O *hash* de e-mail e telefone segue regras de formato, explicadas em [conversões no Google Ads](/conceitos/conversoes-no-google-ads). Ele protege no caminho, e **não** dispensa a permissão.

## Semelhante ainda vale?

Na Meta, a automação já procura gente parecida sem você pedir, e um público semelhante pode servir só como **sugestão**. No Google Ads, os “segmentos semelhantes” antigos acabaram em 2023. A Geração de demanda tem os seus, e desde março de 2026 eles também são sugestão, salvo se você pedir o limite rígido.

> [!sim] Teste quando a semente é muito boa
>
> Compare com o público amplo, na mesma verba.

> [!nao] Dez semelhantes quase iguais
>
> 1%, 2% e 3% da mesma lista disputam as mesmas pessoas.

## O erro mais comum

Subir uma **lista comprada**. Além de ilegal, a semente é de desconhecidos. Você pagou para ensinar ao sistema o cliente de **outra** empresa.

> [!atencao] Exclusão primeiro
>
> Se só puder fazer uma lista, faça a de **quem já comprou** e use para excluir. Ela economiza verba no primeiro dia.
