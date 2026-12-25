> [!analogia] A padaria que assa por encomenda
>
> A padaria antiga assava **tudo** de manhã e jogava fora o que sobrava, de noite. A nova assa quando o pedido chega. Por isso o cardápio pode ser infinito: `p-13` só existe se alguém pedir.

```animacao
tw-gerador
```

## Passo a passo

```fluxo
Lê os arquivos do projeto como texto
Separa tudo que parece uma classe
Descarta o que não conhece
Gera o CSS de cada uma
Ordena e grava um arquivo só
```

## O que ele escreve

```html
<p class="mt-4 md:mt-8">
```

```css
@layer theme { :root { --spacing: 0.25rem; } }

@layer utilities {
  .mt-4 { margin-top: calc(var(--spacing) * 4); }

  @media (width >= 48rem) {
    .md\:mt-8 { margin-top: calc(var(--spacing) * 8); }
  }
}
```

## Um pouco de história

| Versão | Como era |
| --- | --- |
| 1 e 2 | Gerava milhares de classes. O `purge` removia as que sobravam |
| 2.1 | Surge o modo `jit`, opcional |
| 3 | Sob demanda para todos |
| 4 | Motor novo, configuração em CSS e procura automática dos arquivos |

> [!atencao] `mode: "jit"` e `purge` em tutoriais
>
> Não existem mais. Você não precisa ligar nada.

## As camadas

```text
theme → base → components → utilities → o seu CSS sem camada
fraco ─────────────────────────────────────────────→ forte
```

> [!nao] Um reset antigo solto no CSS
>
> `* { margin: 0; padding: 0; }` fora de uma camada **vence todos os utilitários**, e `p-4` para de funcionar. Apague, porque o [Preflight](/conceitos/preflight) já faz isso, ou coloque dentro de `@layer base`.
