> [!definicao]
>
> Uma análise tem três partes: o scanner **se prepara** (baixa programas e cache), **lê o código** e envia; depois o servidor **processa**, em uma fila. Cada uma tem um conserto diferente, e mexer na errada não adianta nada.

> [!analogia] A fila do almoço
>
> "O almoço demora uma hora." Onde? Se é **andar até lá**, mude de restaurante. Se é **escolher o prato**, leve menos opções. Se é a **fila do caixa**, comer mais rápido não resolve. Quem corre com o garfo sem saber disso só ganha uma dor de barriga.

```animacao
fila-do-almoco-sonar
```

## Veja para onde o tempo vai

Trezentos arquivos gerados por uma ferramenta, mais um arquivo seu:

```bash
time sonar-scanner -Dsonar.sources=src
```

```text com tudo
tempo total: 23 s
linhas: 18001
```

```bash
time sonar-scanner -Dsonar.sources=src -Dsonar.exclusions='src/gerado/**'
```

```text sem o que é gerado
tempo total: 10 s
linhas: 1
```

Esses arquivos não tinham dono, e ninguém ia corrigir nada neles. Além de mais lento, o resultado estava **errado**.

## Os suspeitos de sempre

| Onde | Sinal | Conserto |
| --- | --- | --- |
| Preparo | Baixa tudo de novo a cada execução | Guarde `~/.sonar/cache` no CI |
| Leitura | Pastas `dist`, `vendor`, código gerado | `sonar.exclusions` |
| Leitura | Arquivos de dados de 5 MB | Exclua: não são código |
| Leitura | Java sem as classes compiladas no lugar | Compile antes, no mesmo trabalho |
| Fila | O scanner termina e o resultado demora | Veja as tarefas no servidor |
| Servidor | Tudo lento, inclusive as telas | Memória e disco |

## Guarde o cache

No GitHub Actions, a ação oficial já faz isso. Nos outros, guarde a pasta:

```yaml .gitlab-ci.yml
qualidade:
  image: { name: sonarsource/sonar-scanner-cli, entrypoint: [""] }
  variables:
    SONAR_USER_HOME: "$CI_PROJECT_DIR/.sonar"
    GIT_DEPTH: "0"
  cache:
    key: sonar
    paths: [.sonar/cache]
  script: [sonar-scanner]
```

## A fila do servidor

O servidor processa os relatórios em **fila**, um por vez na edição gratuita. Dez projetos terminando juntos às nove da manhã esperam uns pelos outros. Espalhe os horários das análises agendadas. Aumentar a quantidade ao mesmo tempo é da edição Enterprise.

```ramos
Ainda está lento. Qual é o próximo passo?
O scanner demora -> Rode com -X e veja qual etapa consome o tempo
A fila demora -> Veja quantas tarefas há antes da sua
As telas também demoram -> O servidor está sem memória ou com disco lento
É um repositório gigante -> Separe em projetos por pasta
```

> [!nao] Não troque a análise por pressa
>
> Analisar a branch principal uma vez por dia em vez de a cada merge é rápido, e ninguém mais sabe **qual** mudança trouxe o problema. Primeiro corte o que não é seu. Depois pense em analisar menos.

> [!atencao] Ache a fila certa
>
> Andar, escolher ou pagar? Cronometre as três antes de correr com o garfo.
