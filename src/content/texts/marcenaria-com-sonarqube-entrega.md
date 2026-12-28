> [!definicao]
>
> Pôr o portão no ar é metade técnica e metade conversa. Um “não” que aparece do nada, numa sexta-feira, vira inimigo. O mesmo “não”, combinado antes e com o motivo escrito, vira **parte do trabalho**.

> [!analogia] A catraca do trem
>
> Quando a catraca chegou à estação, passou uma semana girando livre, com um funcionário explicando. Na segunda, ela apitava, mas deixava passar. Na terceira, travou, e **ninguém brigou**. Todo mundo já tinha o bilhete na mão.

```animacao
catraca-do-trem-sonarqube
```

## Três semanas

| Semana | O portão | A equipe |
| --- | --- | --- |
| 1 | Analisa e mostra | Desliga as regras que erram, e escreve a primeira da casa |
| 2 | Avisa na revisão, sem travar | Combina o limite de cobertura e quem abre exceção |
| 3 | Trava | Olha a lista de exceções uma vez por mês |

## Na esteira

```yaml esteira.yml
# Exemplo para o GitHub Actions, com o servidor num endereço da empresa. Não foi executado neste projeto.
name: qualidade
on:
  push: { branches: [main] }
permissions: { contents: read }
jobs:
  portao:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
        with: { fetch-depth: 0 } # a história inteira: sem ela, não há data em cada linha
      - uses: actions/setup-node@v7
        with: { node-version: 24, cache: npm }
      - run: npm ci --ignore-scripts
      - run: npm run cobertura
      - run: npm run regras || true
      - uses: SonarSource/sonarqube-scan-action@v9
        env:
          SONAR_HOST_URL: ${{ vars.SONAR_HOST_URL }}
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
        with:
          args: -Dsonar.qualitygate.wait=true -Dsonar.projectVersion=${{ vars.VERSAO }}
```

O `fetch-depth: 0` é o detalhe que mais derruba instalações. A cópia rasa do Git, que é o padrão, traz só a última mudança. Sem as datas antigas, o servidor não sabe separar o velho do novo.

## O que acompanhar

- **A dívida total**, uma vez por mês. No nosso caso, 50 minutos antes do frete e 50 depois.
- **As exceções abertas.** Se crescem, o limite está errado ou o prazo está.
- **O que escapou.** Para cada defeito que chegou ao cliente: uma regra pegaria? Um teste pegaria? Alguém escreveu um dos dois?

A nota de A a E serve de vitrine. Quando ela vira meta, aparecem testes que não conferem nada e problemas marcados como aceitos às pressas.

## Quando mexer no legado

Você vai precisar mudar `calcular` um dia. Nessa hora:

1. Escreva testes para o que ela faz **hoje**, inclusive o que parece errado.
2. Separe a menor parte que resolve o seu problema, como a tabela de preços da madeira.
3. Mude, e deixe o resto. As linhas tocadas contam como novas, e o portão cobra só elas.

## Antes de ligar para todos

- [ ] Servidor atrás de HTTPS, e sem o usuário `admin` no dia a dia
- [ ] Senhas fora do `compose.yaml`, e a chave da esteira guardada no cofre dela
- [ ] Cópia diária do PostgreSQL, com a volta **testada**
- [ ] Memória de sobra: menos de 3 GB, e ele cai no meio da análise
- [ ] Versão fixa da imagem, e um dia marcado para atualizar
- [ ] As opções de fábrica conferidas: conjunto de regras e folga para mudança pequena
- [ ] Um canal onde se possa dizer “esta regra está errada”

## Para ir além

1. **TypeScript.** Converta as doze pegadinhas e analise de novo. Conte quantas das oito aparecem.
2. **Troque os números.** Suba a complexidade permitida de 15 para 40 e veja o legado passar. O que a equipe perdeu?
3. **Outra porta ao lado.** Some as conferências de segredo e de dependência do projeto de [Cybersec e DevSecOps](/dominios/cybersec-devsecops).

> [!atencao] O que ficou de fora
>
> A esteira do GitHub foi escrita e não foi executada: aqui, a análise rodou à mão. Não testamos a volta da cópia do banco, nem o plugin de regras em Java, nem uma edição paga. E o legado é inventado, bem menor do que o seu.
