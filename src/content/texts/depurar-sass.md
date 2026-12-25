> [!analogia] Luz de leitura, luz amarela e freio
>
> `@debug` é a lanterna para olhar um canto. `@warn` é a luz amarela do painel: dá para seguir. `@error` é o freio: ninguém anda até resolver.

## Os três

```scss _botao.scss
@use "sass:list";
@use "sass:meta";

$tamanhos: pequeno, medio, grande;

@mixin botao($tamanho: medio) {
  @debug "recebi #{$tamanho}, do tipo #{meta.type-of($tamanho)}";

  @if $tamanho == mini {
    @warn "O tamanho mini vai sair. Use pequeno.";
  }

  @if not list.index($tamanhos, $tamanho) {
    @error "Tamanho \"#{$tamanho}\" não existe. Use: #{$tamanhos}.";
  }

  padding: 8px 16px;
}
```

Quem escrever `@include botao(gigante)` vê isto no terminal, com arquivo e linha:

```text
Error: 'Tamanho "gigante" não existe. Use: pequeno, medio, grande.'
```

> [!sim] Uma boa mensagem diz três coisas
>
> O que está errado, qual valor chegou e **o que usar no lugar**.

## O estilo não apareceu

```fluxo
O CSS foi gerado?
A regra está nele?
O valor é o esperado?
Outra regra venceu?
```

1. **Compilou?** Um erro no terminal deixa o CSS antigo no ar.
2. **Está lá?** Procure a classe no `.css`. Uma propriedade ausente costuma ser um valor `null`.
3. **O valor faz sentido?** `#{$n}px`, função com nome errado e `$marca` literal são os suspeitos.
4. **Perdeu para outra?** Aí já é assunto de [cascata](/conceitos/seletores-e-cascata), e não de Sass.
