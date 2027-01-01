> [!definicao]
>
> O SonarQube instalado vem em quatro **edições**. A **Community Build** é gratuita. **Developer**, **Enterprise** e **Data Center** são pagas, e cada uma tem tudo da anterior e mais alguma coisa. Na gratuita, o limite que mais pesa é analisar **uma branch só**.

> [!analogia] O elevador de cada oficina
>
> A oficina do bairro tem **um elevador**: olha um carro por vez, e olha bem. A da concessionária tem vários, e inspeciona o carro **antes** de ele entrar na garagem. A da frota tem um painel com os trezentos caminhões. A que nunca fecha tem **prédio reserva**, para o dia em que o primeiro ficar sem luz. Trocar pneu, todas trocam.

```animacao
elevador-da-oficina-sonar
```

## O que muda

| | Community Build | Developer | Enterprise | Data Center |
| --- | --- | --- | --- | --- |
| Preço | Gratuita | Paga | Paga | Paga |
| Branch principal | Sim | Sim | Sim | Sim |
| Outras branches e pull requests | Não | **Sim** | Sim | Sim |
| Vulnerabilidade que atravessa vários arquivos | Não | **Sim** | Sim | Sim |
| Aplicações: vários projetos como um | Não | **Sim** | Sim | Sim |
| Portfólios e relatório em PDF | Não | Não | **Sim** | Sim |
| Monorepo ligado ao GitHub | Não | Não | **Sim** | Sim |
| Mais de um relatório processado ao mesmo tempo | Não | Não | **Sim** | Sim |
| Várias máquinas, sem parar | Não | Não | Não | **Sim** |

Login com GitHub, GitLab, LDAP e SAML existe em todas, inclusive na gratuita.

## Quais linguagens vêm na gratuita

A Community Build cobre as mais usadas: Java, JavaScript, TypeScript, Python, C#, PHP, Go, Kotlin, HTML, CSS e arquivos de infraestrutura, entre outras. C, C++, Swift e várias linguagens de empresa ficam nas pagas.

A lista muda. **Ruby, Rust e Scala** saíram da gratuita na versão 26.11, de novembro de 2026. Confira a página de linguagens antes de decidir.

## Como as pagas são cobradas

Pela quantidade de **linhas de código** analisadas, somando a maior branch de cada projeto. Linhas em branco e comentários não contam. O preço muda com o tempo e com a faixa, e a fonte certa é a página de preços da Sonar.

## Dois calendários

| | Community Build | Server (pagas) |
| --- | --- | --- |
| Sai versão nova | Todo mês | A cada dois meses |
| Número | `26.12` = dezembro de 2026 | `2026.6` = a sexta de 2026 |
| Versão de longo prazo (LTA) | Não tem | Uma por ano |
| Correção em versão antiga | Não: atualize para a nova | Sim, na LTA |

O nome mudou no fim de 2024. Antes ela se chamava **Community Edition**, e a numeração era outra: `9.9`, `10.7`. Um tutorial que fala em "SonarQube 9.9 Community" é dessa época.

```ramos
Qual escolher?
Aprender, projeto pessoal ou time pequeno -> Community Build
Quero ver o problema antes do merge -> Developer, ou SonarQube Cloud
A direção quer um painel de todos os projetos -> Enterprise
Parar uma hora custa caro demais -> Data Center
```

> [!nao] Este curso usa a gratuita
>
> Tudo o que é executado aqui roda na Community Build 26.12. Quando um recurso é das edições pagas, o artigo avisa, e a explicação vem da documentação.

> [!atencao] Um elevador já serve
>
> A gratuita inspeciona a branch principal com as mesmas perguntas básicas. Paga-se para olhar antes do merge, para juntar projetos e para nunca parar.
