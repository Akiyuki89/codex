> [!definicao]
>
> Este é um **roteiro de decisão**. Para cada dado que muda, você responde a cinco perguntas e chega ao lugar onde ele deve morar.

> [!analogia] Guardar as coisas em casa
>
> A chave fica no bolso, porque só você usa. O controle da TV fica na sala, porque a família divide. O leite mora no mercado, e a geladeira só tem **uma cópia que vence**. Ninguém guarda tudo no mesmo armário e ninguém compra um armário novo para uma chave.

```animacao
cada-coisa-no-lugar-react
```

## As cinco perguntas

```fluxo
1. Dá para calcular?: então não guarde
2. Vem do servidor?: cache de servidor
3. A pessoa quer mandar o link?: URL
4. Quem precisa dele?: um componente, uma família ou a casa toda
5. Muda com que frequência?: contexto ou store
```

Pare na primeira que responder. A ordem importa: quem começa pela quarta acaba com respostas de API no estado global.

## Do dado ao lugar

| O dado | Onde | Por quê |
| --- | --- | --- |
| Menu aberto | `useState` | Só um componente usa |
| Total do carrinho | Nenhum: calcule | Sai dos itens |
| Lista de produtos | [TanStack Query](/conceitos/tanstack-query) ou [RTK Query](/conceitos/rtk-query) | É cópia do que está no banco |
| Filtro e página atual | [Search params](/conceitos/search-params) | Sobrevive ao F5 e vai no link |
| Texto do formulário | O formulário, ou o [React Hook Form](/conceitos/react-hook-form) | Morre ao enviar |
| Tema, idioma, usuário | [Contexto](/conceitos/introducao-ao-contexto) | Todos leem, quase nunca muda |
| Itens do carrinho | Uma store, como o [Zustand](/conceitos/zustand) | Telas distantes leem e mudam |
| Posição do cursor em um editor | Uma store com leitura fina | Muda o tempo todo |
| Etapas de um pagamento | [Máquina de estados](/conceitos/maquinas-de-estado-no-react) | Há passos proibidos |

## O mesmo dado, em quatro lugares

Veja como o filtro de uma lista muda de casa conforme a necessidade:

1. **Só a lista usa:** `useState` dentro dela.
2. **O contador do topo também usa:** sobe para o [pai comum](/conceitos/compartilhar-estado-entre-componentes).
3. **Alguém pede “me manda o link dessa busca”:** vai para a URL.
4. **O servidor passa a filtrar:** continua na URL e entra na chave da busca.

Mudar de lugar depois é barato. Por isso, comece pelo mais perto.

## E qual biblioteca global?

Depois das três primeiras perguntas, costuma sobrar pouco. Para esse pouco:

| | Como pensa | Combina com |
| --- | --- | --- |
| **Contexto** | Um valor descendo pela árvore | Valores que mudam raramente |
| **Zustand** | Uma store fora do React, lida em pedaços | A maioria dos aplicativos |
| **Jotai** | Muitos pedacinhos que se combinam | Telas com muitos valores ligados entre si |
| **Redux Toolkit** | Acontecimentos registrados e regras centrais | Times grandes, fluxos auditáveis |
| **XState** | Situações e passos permitidos | Processos com regras de ordem |

> [!sim] Uma combinação comum
>
> TanStack Query para o servidor, a URL para os filtros, `useState` para a tela e uma store pequena para o que sobrar.

> [!nao] Escolher a biblioteca antes de conhecer os dados
>
> “Vamos usar Redux” antes da primeira tela decide a resposta sem ouvir a pergunta.

> [!atencao] O teste do F5
>
> Para cada dado, imagine a pessoa apertando F5. Deveria continuar igual? URL ou armazenamento do navegador. Deveria vir atualizado? Servidor. Pode sumir? `useState`. Em poucos segundos, o lugar aparece.
