> [!definicao]
>
> Nenhuma regra da linguagem diz onde pôr os arquivos. Uma boa organização responde rápido a duas perguntas: "**onde está isso?**" e "**o que quebra se eu mexer aqui?**".

> [!analogia] Arrumar a cozinha
>
> Há quem guarde por **tipo**: todas as tampas em uma gaveta, todos os potes em outra. Para fazer café você abre cinco portas. E há quem guarde por **tarefa**: o canto do café tem pó, filtro, xícara e colher. A segunda cozinha é mais rápida, porque as coisas **usadas juntas** moram juntas.

```animacao
canto-do-cafe-js
```

## Pequeno: tudo plano

```arvore
src/
├── main.js # liga as peças
├── cardapio.js # os sabores e preços
├── pedido.js # as contas do pedido
└── tela.js # mostra na página
```

Até uns dez arquivos, pastas só atrapalham.

## Cresceu: por assunto

```arvore
src/
├── main.js
├── pedidos/
│   ├── calcular-total.js
│   ├── calcular-total.test.js
│   └── tela-do-pedido.js
├── clientes/
│   ├── buscar-cliente.js
│   └── ficha-do-cliente.js
└── comum/
    └── formatar-dinheiro.js
```

Mudou algo em pedidos? Está **tudo ali**, até o teste. Compare com a divisão por tipo:

| Mudar o pedido | Por tipo | Por assunto |
| --- | --- | --- |
| Pastas abertas | `components`, `services`, `utils`, `tests` | `pedidos` |
| Apagar a funcionalidade | Caçar em quatro lugares | Apagar a pasta |
| Ver do que o sistema trata | Não aparece | Lê-se nos nomes |

## O miolo não conhece a casca

As **regras** (quanto custa, quem pode) ficam em funções que não sabem de tela, rede nem banco:

```js calcular-total.js
export function calcularTotal(itens, cupom) {
  const soma = itens.reduce((s, i) => s + i.preco * i.quantidade, 0)
  return cupom ? Math.round(soma * (1 - cupom.desconto)) : soma
}
```

```js usar.js
import { calcularTotal } from './calcular-total.js'

const itens = [{ preco: 800, quantidade: 2 }, { preco: 400, quantidade: 1 }]
console.log(calcularTotal(itens), calcularTotal(itens, { desconto: 0.1 }))
```

```text saída
2000 1800
```

Essa função roda em um teste, em uma página ou em um servidor, sem mudar uma letra.

**Quem pode importar quem**

```fluxo
Tela | Importa as regras e os dados
Dados | Buscam na rede, e importam as regras
Regras | Não importam nada de fora
```

## Três costumes que ajudam

1. **Nome de arquivo** em minúsculas com traços: `calcular-total.js`. O Windows e o Mac costumam não ligar para maiúsculas, mas o servidor Linux liga, e o import quebra só lá.
2. **Uma ideia por arquivo.** Se o nome precisa de "e", são dois.
3. **Cuidado com `utils`.** Vira gaveta de bagunça. Prefira o nome do que faz: `datas.js`, `dinheiro.js`.

> [!nao] O arquivo index.js
>
> Um `index.js` que só repassa exportações (apelidado de *barrel*) deixa os imports curtos. Em excesso, causa ciclos e faz a ferramenta abrir centenas de arquivos para usar um. Use na entrada de um assunto, e não em toda pasta.

> [!atencao] Não copie a estrutura de uma empresa gigante
>
> Vinte pastas para quinze arquivos dão mais trabalho do que ajuda. A boa estrutura aparece quando o projeto cresce. Mover arquivos é barato: o editor corrige os imports.
