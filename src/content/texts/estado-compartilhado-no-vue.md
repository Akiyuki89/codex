> [!definicao]
>
> Todo dado precisa de **um dono** e de **um lugar**. A regra é guardá-lo **o mais perto possível de quem usa** e só mudá-lo para mais longe quando houver motivo.

> [!analogia] As coisas da casa
>
> A escova de dentes fica no **seu** banheiro. O controle da TV, na **sala**. A chave do portão, no **gancho da entrada**, porque todos usam. Se você pendura a escova no gancho, a casa funciona, mas fica estranha. Se tranca a chave no seu quarto, alguém fica do lado de fora.

```animacao
gancho-da-entrada-vuejs
```

## As perguntas, em ordem

**Onde este dado deve morar?**

```fluxo
Só um componente usa? ref nele mesmo
Pai e filho usam? ref no pai, props e emits
Deve ir junto no link? Na URL
Veio do servidor? Num cache de consultas
Um grupo de componentes trabalha junto? provide e inject
Muitas telas usam? Pinia
```

Pare na **primeira** que responder sim.

## Exemplos da loja

| Dado | Lugar | Por quê |
| --- | --- | --- |
| Menu aberto ou fechado | `ref` local | Ninguém mais quer saber |
| Quantidade no seletor | [v-model](/conceitos/definemodel) com o pai | O pai soma o total |
| Busca e página da lista | [URL](/conceitos/filtros-na-url-com-vue) | Dá para compartilhar |
| Lista de plantas | [TanStack Query](/conceitos/tanstack-query-no-vue) | É uma cópia do que está no servidor |
| Aba escolhida, num grupo de abas | [provide](/conceitos/provide-e-inject) | Só aquele grupo |
| Carrinho, tema | [Pinia](/conceitos/pinia) | Muitas telas leem e mudam |

## Estado compartilhado sem biblioteca

Um `ref` **fora** da função é criado uma vez só, quando o arquivo é importado. Todos os que chamam recebem o mesmo:

```ts useAvisos.ts
import { readonly, ref } from 'vue'

const avisos = ref<string[]>([])

export function useAvisos() {
  function avisar(texto: string) {
    avisos.value.push(texto)
  }
  function limpar() {
    avisos.value = []
  }

  return { avisos: readonly(avisos), avisar, limpar }
}
```

Compare com um [composable](/conceitos/composables) comum, em que o `ref` nasce **dentro** da função:

| `ref` declarado | Resultado |
| --- | --- |
| Dentro da função | Um para cada componente |
| Fora da função | Um para todos |

Para um projeto pequeno, isso pode bastar. O `readonly` garante que todos mudem pelas funções.

## Quando passar para o Pinia

- Você quer ver o estado e o histórico no **DevTools**.
- Os **testes** começam a interferir uns nos outros.
- O projeto tem **[renderização no servidor](/conceitos/ssr-no-vue)**.

> [!nao] Estado solto com SSR
>
> No servidor, o arquivo é importado **uma vez para todos os visitantes**. Um `ref` fora da função pode mostrar o carrinho de uma pessoa para outra. O Pinia cria um estado por visita.

## O erro oposto

> [!nao] Tudo no Pinia por garantia
>
> Se o texto de um campo mora na store, ele continua lá quando a pessoa sai e volta, e duas telas com o mesmo campo brigam. Estado global é estado que **ninguém limpa** por você.

> [!atencao] Não guarde o que dá para calcular
>
> Itens e total são **um** dado e uma conta. Guarde os itens e deixe o total num [computed](/conceitos/computed-no-vue). Dois dados que precisam combinar, um dia não combinam.
