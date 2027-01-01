> [!definicao]
>
> **SonarQube for IDE** é uma extensão gratuita para o seu editor. Ela sublinha o problema **na hora em que você escreve**. Chamava-se **SonarLint** até 2024, e muita gente ainda usa esse nome.

> [!analogia] O corretor do celular
>
> Ele sublinha a palavra errada **antes** de você enviar. Descobrir o erro depois que a mensagem chegou custa um pedido de desculpas. E se o corretor tiver o **dicionário da empresa**, ele também conhece os nomes dos produtos: esse é o modo conectado.

```animacao
corretor-do-celular-sonar
```

## Onde existe

| Editor | Onde instalar |
| --- | --- |
| VS Code, Cursor e parecidos | Loja de extensões: `SonarSource.sonarlint-vscode` |
| IntelliJ, PyCharm, WebStorm | Marketplace da JetBrains |
| Visual Studio | Marketplace do Visual Studio |
| Eclipse | Marketplace do Eclipse |

```bash
code --install-extension SonarSource.sonarlint-vscode
```

## Sozinha ou conectada

| | Sozinha | Conectada ao servidor |
| --- | --- | --- |
| Regras | As padrão | As do **perfil do time** |
| Falso positivo marcado no servidor | Aparece de novo | Já vem escondido |
| Exclusões do projeto | Não conhece | Respeita |
| Precisa de token | Não | Sim, um por pessoa |

Sem conectar, acontece a briga clássica: o editor diz que está tudo certo, e o CI reprova. Não é defeito. São listas de regras diferentes.

## Conectar o time todo de uma vez

Um arquivo no repositório faz o editor **oferecer** a ligação a quem abre o projeto:

```json .sonarlint/connectedMode.json
{
  "sonarQubeUri": "https://sonar.exemplo.com",
  "projectKey": "oficina-site"
}
```

O token **não** vai aí. Cada pessoa entra com a própria conta, e o editor guarda o token dela.

## Onde cada um entra

**O mesmo problema, cada vez mais caro**

```fluxo
No editor: você conserta em dez segundos
No commit: um gancho do Git pode avisar
No CI: o time inteiro vê, e a fila espera
No ar: o cliente vê primeiro
```

Regras que precisam olhar **o projeto inteiro** podem aparecer só na análise completa. Por isso o CI continua necessário.

```ramos
A extensão não mostra nada
O arquivo é de uma linguagem que ela não analisa -> Confira a lista na loja
Java, e nada aparece -> Ela precisa do projeto importado, com as bibliotecas
Conectada, e as regras não batem -> Peça para atualizar a ligação
```

Este artigo segue a documentação da extensão. Ela roda dentro do editor, e não foi executada no laboratório.

> [!atencao] Antes de enviar
>
> O erro mais barato é o que o corretor sublinha enquanto você digita. Com o dicionário do time, melhor ainda.
