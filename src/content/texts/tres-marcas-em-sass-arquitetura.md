> [!definicao]
>
> Aqui, **arquitetura limpa** quer dizer controlar quem conhece quem. No Sass, conhecer é escrever `@use`. As contas ficam no centro e não conhecem ninguém. As marcas ficam na borda, e nada depende delas.

> [!analogia] O caixa eletrônico
>
> Você vê uma tela e alguns botões. Atrás há cofre, motores e contadores de notas. O banco troca o motor **sem mudar a tela**, e ninguém precisa reaprender a sacar. O arquivo `_biblioteca.scss` é a tela. O que está atrás só interessa a quem abre a máquina.

```animacao
caixa-eletronico-sass
```

## As camadas

| Pasta | Pergunta que responde | Pode usar |
| --- | --- | --- |
| `nucleo/` | Esta cor se lê? Esta marca está completa? | Ninguém |
| `_tema.scss` | Qual é o valor deste token agora? | O núcleo |
| `componentes/` | Como é um botão? | O tema e o núcleo |
| `marcas/` | Quais são os sete valores? | Ninguém |
| `saidas/` | Que marca vai em que arquivo? | Marcas e biblioteca |

Um **token** é um valor com nome de função: `cor-marca`, `espaco`, `raio`.

## A porta do núcleo

```scss src/nucleo/_index.scss
// Só contas. Nenhum arquivo desta pasta escreve CSS.
@forward 'cor' show contraste, legivel, sobre, vizinha, lavada;
@forward 'contrato' show completar, $pedidos;
@forward 'medida' show fluido, a-partir-de, $pontos;
```

O `show` é uma lista de convidados. A função `-luminancia` existe lá dentro, mas quem está fora não consegue chamá-la. Nomes que começam com `-` já são privados do arquivo, e o `show` cuida dos outros.

## A porta da biblioteca

```scss src/_biblioteca.scss
// O que as equipes das marcas enxergam. Vem primeiro: é aqui que a marca escolhida
// entra em "tema", antes que algum componente o carregue sem ela.
@forward 'tema' show $marcas, token;

@use 'sass:list';
@use 'sass:meta';
@use 'componentes';
@use 'tema';

$-todos: 'navegacao' 'botao' 'campo' 'cartao' 'aviso' 'etiqueta';

/// Escreve o CSS dos componentes pedidos, ou de todos.
@mixin componentes($pedidos: $-todos) {
  @include tema.decisoes;
  @include componentes.base;
  @each $nome in $pedidos {
    @if not list.index($-todos, $nome) {
      @error 'Não existe o componente "#{$nome}". Há: #{$-todos}.';
    }
    @include meta.apply(meta.get-mixin($nome, $module: 'componentes'));
  }
}
```

Quem usa enxerga três coisas: `$marcas`, `token()` e o mixin `componentes`. Podemos renomear todo o resto numa tarde sem avisar ninguém.

O mixin aceita uma lista. Uma página que só tem botão e campo pede só os dois:

```scss
@include biblioteca.componentes('botao' 'campo');
```

`meta.get-mixin` acha o mixin pelo nome, e `meta.apply` o executa. Assim não existe um `@if` para cada componente.

## O lugar que monta as peças

Cada arquivo de `saidas/` junta uma marca e a biblioteca. É o único lugar em que as duas se encontram.

```scss src/saidas/aurora.scss
@use '../marcas/aurora';
@use '../biblioteca' with ($marcas: ('aurora': aurora.$marca));

@include biblioteca.componentes;
```

`mare.scss` e `pipoca.scss` são iguais, com o nome trocado. O quarto arquivo junta as três:

```scss src/saidas/juntas.scss
@use '../marcas';
@use '../biblioteca' with ($marcas: marcas.$todas);

@include biblioteca.componentes;
```

## O erro que cometemos

Na primeira versão, os `@use` de `_biblioteca.scss` vinham **antes** do `@forward`. A compilação parou, dizendo que faltava a marca, embora ela estivesse escrita ali.

**Por que a marca não chegava**

```fluxo
A saída pede a biblioteca com a marca Aurora
A biblioteca carrega os componentes primeiro
Os componentes carregam o tema, ainda sem marca
Um módulo só roda uma vez: o tema ficou vazio
O @forward com a marca chegou tarde
```

Cada módulo do Sass é executado **uma vez**, na primeira vez que alguém o carrega. Quem traz a configuração precisa ser o primeiro da fila. Por isso o comentário no topo do arquivo.

> [!nao] Importar a marca no componente
>
> `@use '../marcas/aurora'` dentro do botão resolve o pedido de hoje e prende o botão ao café. Um dos testes do projeto lê os arquivos de `componentes/` e reprova quem cita `marcas` ou escreve uma cor à mão.

> [!atencao] Para um site só, é demais
>
> Se você tem uma marca e nenhuma previsão de outra, variáveis CSS num arquivo resolvem. Esta divisão compensa quando **pessoas diferentes** mexem na marca e no componente, em dias diferentes.
