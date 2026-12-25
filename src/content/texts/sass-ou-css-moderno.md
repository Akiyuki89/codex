> [!analogia] O GPS do carro
>
> O aparelho de GPS era indispensável. Depois, o celular passou a fazer quase tudo. Quem dirige caminhão ainda usa o aparelho, porque ele sabe a altura das pontes. A pergunta é: **você precisa das pontes?**

## O que o CSS já faz

| Recurso | CSS | Sass |
| --- | --- | --- |
| Variáveis | ✓ e mudam na tela | ✓ fixas |
| Aninhamento | ✓ sem `&__nome` | ✓ com `&__nome` |
| Contas | ✓ `calc()`, `clamp()` | ✓ |
| Misturar cores | ✓ `color-mix()` | ✓ |
| Camadas | ✓ `@layer` | Usa a do CSS |
| Laços e mapas | ✗ | ✓ |
| Mixins com parâmetros | Ainda chegando aos navegadores | ✓ |
| Dividir em arquivos sem custo | Precisa de um empacotador | ✓ |
| Erro quando o nome não existe | ✗ falha em silêncio | ✓ |

## Como decidir

```ramos
O seu projeto…
É novo e pequeno → CSS, com CSS Modules se for React
Gera muitas variações → Sass
Usa uma biblioteca feita em Sass → Sass
Já tem milhares de linhas em Sass → fique e atualize
Usa Tailwind 4 → sem Sass: os dois não foram feitos para andar juntos
```

> [!dominio] Aprender ainda compensa?
>
> Sim. Há muito projeto em Sass para manter, e várias ideias dele viraram CSS. Quem entende um entende o outro.
