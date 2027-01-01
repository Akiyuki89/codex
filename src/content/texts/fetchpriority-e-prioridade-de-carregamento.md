> [!definicao]
>
> O navegador põe cada download em uma **fila de prioridade**. O atributo **`fetchpriority`** corrige a ordem quando ele não tem como adivinhar: `high` sobe, `low` desce.

> [!analogia] A triagem do hospital
>
> Todos chegam juntos, e o enfermeiro decide quem entra primeiro pelo que **vê de longe**. Uma pulseira vermelha diz: "**este é urgente**, mesmo sem parecer". Mas, se todos usarem pulseira vermelha, ela não quer dizer nada.

```animacao
triagem-do-hospital-js
```

## Ver a prioridade

```html topo.html
<img src="/rodape.svg" width="50" height="50" alt="" fetchpriority="low">
<img src="/principal.svg" width="400" height="300" alt="Sundae" fetchpriority="high">
<script>fetch('/estatisticas', { priority: 'low' })</script>
```

```text a coluna Priority do painel Network
/principal.svg  High
/rodape.svg     Low
/estatisticas   Low
```

## As prioridades de fábrica

| Recurso | Prioridade inicial no Chrome |
| --- | --- |
| HTML, CSS, fontes | A mais alta |
| Script comum no começo | Alta |
| Script com `async` ou `defer` | Baixa |
| Imagem | Baixa; sobe se o navegador vê que está na tela |
| `prefetch` | A mais baixa |

O problema está na linha das imagens: até o navegador descobrir que aquela foto é a principal, já se perdeu tempo.

## O uso que quase sempre compensa

```html
<img src="/hero.avif" width="1200" height="600" alt="..." fetchpriority="high">
```

**Uma** imagem por página: a que ocupa o topo. Em um carrossel, `high` na primeira e `low` nas outras.

> [!nao] Qual a diferença para o preload?
>
> `preload` faz o navegador **descobrir antes**. `fetchpriority` diz **quem passa na frente** entre os já descobertos. Uma imagem que está no HTML já foi descoberta: precisa só da prioridade.

> [!atencao] É uma dica
>
> O navegador pode ignorar, e os mais antigos não conhecem o atributo. Nada quebra. Meça o LCP antes e depois: se não mudou, o gargalo era outro, talvez o servidor.
