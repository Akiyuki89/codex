> [!definicao]
>
> **Sass** (*Syntactically Awesome Style Sheets*) é uma linguagem de pré-processamento para folhas de estilo. Ela acrescenta recursos ao CSS e **é compilada para CSS puro** antes de chegar ao navegador.

> [!analogia] A cozinha e o prato
>
> O Sass é a cozinha: tem receita, medida, molho-base já pronto. O CSS é o prato servido. O cliente (o navegador) nunca entra na cozinha. Ele só recebe o prato.

```animacao
sass-vira-css
```

## O que ele acrescenta

- **Variáveis:** guardam um valor para reaproveitar no projeto inteiro.
- **Aninhamento:** uma regra dentro da outra, seguindo a organização do componente.
- **Mixins:** blocos de estilo reutilizáveis, que podem receber parâmetros.
- **Herança:** um seletor aproveita as regras de outro, com `@extend`.
- **Operações:** contas com números, medidas e cores.
- **Módulos:** o código dividido em vários arquivos, ligados com `@use`.

## Na prática

Repare que a variável e o aninhamento somem no resultado:

```scss-vivo
$marca: #0b7a5b;

.aviso {
  padding: 16px;
  border-left: 4px solid $marca;

  strong {
    color: $marca;
  }
}
```
```css-vivo
.aviso {
  padding: 16px;
  border-left: 4px solid #0b7a5b;
}
.aviso strong {
  color: #0b7a5b;
}
```
```html-vivo
<p class="aviso"><strong>Pronto!</strong> O pedido foi enviado.</p>
```

Todo exemplo de Sass desta trilha mostra o CSS que o compilador realmente gerou.

## O que ele não faz

- Não deixa o CSS mais rápido no navegador.
- Não reage a clique, tema ou tamanho de tela por conta própria: quem faz isso é o CSS gerado.
- Não impede conflito de nomes de classes. Para isso, veja [CSS Modules](/conceitos/css-modules-no-react).

> [!atencao] Qual Sass instalar?
>
> O pacote certo se chama `sass` (o **Dart Sass**). O `node-sass`, comum em tutoriais antigos, foi aposentado e não entende os recursos atuais.
