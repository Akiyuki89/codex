## Definição

> [!definicao]
>
> **Pragmatismo arquitetural** é escolher a arquitetura que resolve bem o problema real, com o time, o prazo e o orçamento que existem, sabendo o que está sendo deixado de lado.

A pergunta deixa de ser “qual é a melhor arquitetura?” e passa a ser “qual é a melhor arquitetura **para este contexto**?”. É o equilíbrio das [cinco variáveis](/conceitos/as-5-variaveis) aplicado ao desenho do sistema.

> [!nao] Não é
>
> - Improvisar e chamar de simplicidade.
> - Ignorar segurança, testes ou qualidade.
> - Recusar toda tecnologia nova.

> [!sim] É
>
> - Partir do problema, e não da ferramenta.
> - Preferir a solução mais simples que atende ao que é necessário.
> - Assumir as limitações da escolha de forma consciente.

## Exemplo

Uma loja virtual nova, com quatro desenvolvedores e poucos pedidos por dia, precisa escolher sua arquitetura.

| Opção | O que ganha | O que custa |
| --- | --- | --- |
| Microsserviços | Partes publicadas e escaladas de forma independente | Rede, monitoramento e várias publicações para um time de quatro pessoas |
| Monólito modular | Uma só publicação, com o código separado por assunto | Todos os módulos são publicados e escalados juntos |

A escolha pragmática é o **monólito modular**. Ele atende ao volume atual, e os limites entre os módulos facilitam separar uma parte depois, se for preciso. Com vinte times e cargas muito diferentes, a resposta poderia ser [microsserviços](/conceitos/monolito-e-microsservicos).

## Quanto tempo gastar em cada decisão

> [!sim] Fácil de voltar atrás
>
> Decida rápido, teste e ajuste. Exemplo: a biblioteca usada para formatar datas.

> [!atencao] Difícil de voltar atrás
>
> Analise com calma, teste em pequena escala e ouça mais pessoas. Exemplo: o banco de dados principal.

## Registre o motivo

Uma boa decisão de hoje pode parecer estranha daqui a dois anos. Um **ADR** (Architecture Decision Record, ou registro de decisão de arquitetura) guarda o motivo em poucas linhas:

```text adr-001-monolito-modular.txt
Título: Usar um monólito modular
Status: aceita
Contexto: quatro desenvolvedores, poucos pedidos e três meses de prazo.
Decisão: uma aplicação só, com módulos para catálogo, pedidos e pagamentos.
Consequências: publicação simples. Todos os módulos escalam juntos.
Quando rever: se um módulo precisar escalar ou ser publicado sozinho.
```

> [!atencao] Quando o pragmatismo vira desculpa
>
> “Depois a gente arruma” só é pragmático quando o “depois” tem um critério e alguém responsável. Sem isso, é dívida técnica acumulando.
