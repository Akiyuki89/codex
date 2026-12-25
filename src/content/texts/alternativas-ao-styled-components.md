> [!analogia] Cozinhar na hora ou levar marmita
>
> **Com runtime**, a comida é feita na mesa do cliente: fresca e do jeito dele, mas ele espera. **Sem runtime**, já sai pronta da cozinha: rápida, com menos escolha na hora.

## As famílias

| | O CSS nasce | Escreve-se | Estilo por dados |
| --- | --- | --- | --- |
| **Styled Components, Emotion** | No navegador ou no servidor, ao renderizar | Dentro do JavaScript | Livre, com funções |
| **vanilla-extract, Linaria, Panda** | No build | Dentro do JavaScript | Variantes e variáveis CSS |
| **[CSS Modules](/conceitos/css-modules-no-react)** | No build | Em um arquivo CSS | Classes e variáveis CSS |
| **[Tailwind](/conceitos/o-que-e-tailwind)** | No build | Em classes, no HTML | Classes e variáveis CSS |

## Como decidir

```ramos
O seu caso
Muitos Server Components → CSS Modules ou Tailwind
O time ama escrever CSS → CSS Modules
Quer velocidade e padrão pronto → Tailwind
Quer CSS em TypeScript, sem runtime → vanilla-extract ou Panda
Já usa Styled Components → continue, com a versão 6 atualizada
```

> [!sim] Sair aos poucos
>
> Dois sistemas podem conviver. Escreva os componentes **novos** no novo jeito e converta os antigos quando mexer neles. Começar pelas variáveis CSS do tema facilita: os dois lados leem as mesmas.

> [!nao] Reescrever tudo por causa de um artigo
>
> Trocar a biblioteca de estilo não entrega nada para quem usa o produto. Tenha um motivo medido: tempo de carregamento, custo de manutenção, uma limitação real.
