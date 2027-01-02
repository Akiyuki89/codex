> [!definicao]
>
> O que se consulta quando um **shader** está aberto na outra janela.

> [!analogia] A fila da pintura
>
> Primeiro, marcar **onde** vai cada furo. Depois, ligar os furos com a linha. Por último, a tinta, ponto por ponto. Tinta torta quase sempre começou em um furo no lugar errado.

## O caminho

**De três pontos a uma cor na tela**

```fluxo
Vértices -> Vertex shader -> Triângulos -> Cortar o que está fora -> Pixels -> Fragment shader -> Profundidade -> Mistura -> Tela
```

## O par mínimo

```glsl trecho: vertex
#version 460 core
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
uniform mat4 uModelo, uCamera, uProjecao;
out vec3 vNormal;
void main() {
    vNormal = mat3(transpose(inverse(uModelo))) * aNormal;
    gl_Position = uProjecao * uCamera * uModelo * vec4(aPos, 1.0);
}
```

```glsl trecho: fragment
#version 460 core
in vec3 vNormal;
uniform vec3 uLuz;                       // direção até a luz, tamanho 1
uniform vec3 uCor;
out vec4 cor;
void main() {
    float d = max(dot(normalize(vNormal), uLuz), 0.0);
    cor = vec4(uCor * (0.1 + 0.9 * d), 1.0);
}
```

O `inverse` por vértice custa. Em um jogo, calcule essa matriz uma vez, no C++.

## Funções que se usam

| Função | Faz |
| --- | --- |
| `mix(a, b, t)` | Mistura. É o lerp |
| `step(b, x)` | 0 antes de `b`, 1 depois |
| `smoothstep(a, b, x)` | O mesmo, com borda macia |
| `clamp`, `max`, `min`, `abs` | |
| `fract(x)` | Só a parte depois da vírgula. Repete padrões |
| `mod(x, n)` | Resto |
| `dot`, `cross`, `normalize`, `length`, `reflect` | Vetores |
| `texture(t, uv)` | Cor da textura, já filtrada |
| `texelFetch(t, ivec2(p), 0)` | O pixel exato |
| `dFdx`, `dFdy`, `fwidth` | Quanto mudou até o pixel vizinho |

## Receitas

| Efeito | Linha |
| --- | --- |
| Cinza | `dot(c, vec3(0.2126, 0.7152, 0.0722))` |
| Xadrez | `mod(floor(uv.x * 8.) + floor(uv.y * 8.), 2.)` |
| Círculo macio | `smoothstep(r, r - fwidth(d), d)`, com `d = length(uv - 0.5)` |
| Contorno de luz | `pow(1.0 - max(dot(n, olhar), 0.0), 3.0)` |
| Rolar a textura | `texture(t, uv + vec2(tempo * 0.1, 0))` |
| Linear para tela | `pow(c, vec3(1.0 / 2.2))`, aproximado |
| Brilho alto para tela | `c / (1.0 + c)` |
| Piscar | `0.5 + 0.5 * sin(tempo * 6.28)` |

## GLSL e HLSL

| GLSL | HLSL |
| --- | --- |
| `vec3`, `mat4` | `float3`, `float4x4` |
| `mix`, `fract` | `lerp`, `frac` |
| `M * v` | `mul(M, v)` |
| `texture(t, uv)` | `t.Sample(s, uv)` |
| `dFdx` | `ddx` |
| `gl_Position` | `SV_Position` |

## Custa caro

| Gasto | Alívio |
| --- | --- |
| Muitas chamadas de desenho | Lotes, instâncias, atlas |
| Pixels pintados várias vezes | Opacos da frente para trás, menos transparência |
| Muitas leituras de textura | Mipmaps, juntar canais em uma textura |
| Shader comprido | Passar conta para o vértice, ou pré-calcular |
| Resolução alta | Desenhar menor e ampliar |

## A tela está preta

1. Troque a saída do fragment por `vec4(1, 0, 1, 1)`. Apareceu rosa? O problema é a cor.
2. Leia o registro de compilação do shader. Sempre.
3. A câmera está **dentro** do objeto, ou olhando para o outro lado?
4. Desligue o corte de faces e o teste de profundidade.
5. O nome do `uniform` está certo? Um que não é usado some, e devolve -1.
6. Matriz transposta: linhas e colunas trocadas.
7. Abra no **RenderDoc**, e veja em que etapa o triângulo sumiu.

> [!atencao] NaN é contagioso
>
> Uma divisão por zero em um pixel vira um quadrado preto que cresce com o desfoque. `max(x, 0.0001)` no divisor evita a caça.
