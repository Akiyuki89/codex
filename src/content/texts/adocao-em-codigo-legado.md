> [!definicao]
>
> **Código legado** é o que já existe, funciona e dá medo de mexer. A primeira análise dele costuma trazer **milhares** de problemas. O jeito de dar certo é usar esse número só como **ponto de partida**, e cobrar o que vier depois.

> [!analogia] O primeiro dia na academia
>
> Quem não corre há dez anos não começa com uma maratona. O instrutor **mede**, anota e diz: "hoje, vinte minutos". Quem tenta recuperar dez anos em uma segunda-feira não aparece na terça. O que muda o corpo não é o primeiro dia. É o **trigésimo**.

```animacao
primeiro-dia-na-academia-sonar
```

## As quatro primeiras semanas

**Um começo que dura**

```fluxo
Semana 1: analise a branch principal e não cobre nada
Semana 2: tire da conta o que não é seu, como gerado e bibliotecas copiadas
Semana 3: corrija só as falhas graves de segurança
Semana 4: ligue o quality gate, só para código novo
```

## Veja a régua mudar o resultado

Um sistema antigo, com doze arquivos ruins. E uma mudança nova, limpa:

```text o mesmo projeto, dois olhares
violations = 60
new_violations = 0
software_quality_reliability_rating = 3.0
quality gate: OK
```

Dezenas de problemas, uma nota ruim, e a entrega **passa**. Não é fazer vista grossa: a mudança de hoje não piorou nada.

## Onde gastar o pouco tempo que há

Cruze duas perguntas: o arquivo **muda muito**? E é **difícil**?

| | Muda toda semana | Quase não muda |
| --- | --- | --- |
| **Difícil de entender** | Comece aqui | Deixe, e não encoste |
| **Fácil de entender** | Está ótimo | Está ótimo |

O Git responde a primeira. Os dez arquivos que mais mudaram no último ano:

```bash
git log --since="1 year ago" --name-only --format= | sort | uniq -c | sort -rn | head -10
```

O SonarQube responde a segunda, na aba **Measures**, pela complexidade cognitiva de cada arquivo.

## Armadilhas

```ramos
A ideia que aparece na reunião
"Vamos parar um mês e zerar" -> Um mês sem entregar, e cem mudanças sem teste
"Vamos marcar tudo como aceito" -> A lista some, e a informação também
"Desliga as regras que reclamam muito" -> Só se elas não servirem nem para código novo
"Cada tarefa melhora o que tocar" -> Esta. Devagar, e funciona
```

> [!sim] Correção automática em massa
>
> Um comando que troca três mil `var` por `const` em uma tarde parece um presente. Ele muda três mil linhas, que viram **código novo** de uma vez, e esconde de quem lê o histórico quem escreveu o quê. Faça por pasta, em mudanças só disso, e com testes.

> [!nao] Comemore a direção
>
> O número total vai cair tão devagar que ninguém percebe. Mostre outro: "faz dez semanas que nenhum problema novo entrou".

> [!atencao] Vinte minutos hoje
>
> Meça, anote e siga em frente. O projeto antigo melhora do mesmo jeito que piorou: um dia de cada vez.
