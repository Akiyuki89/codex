> [!definicao]
>
> **SOC 2** é um **relatório** em que um auditor independente descreve os controles de uma empresa de serviços e diz se eles funcionam. Os critérios são da AICPA, a associação dos contadores americanos. Quem pede costuma ser cliente dos Estados Unidos.

> [!analogia] A foto do quarto e a babá eletrônica
>
> A mãe pede uma **foto** do quarto arrumado. Você arruma, fotografa e manda. Isso é o Tipo 1. Outra mãe pede para olhar pela **câmera**, quando quiser, por seis meses. Isso é o Tipo 2. As duas viram um quarto arrumado, e só uma sabe se ele **fica** arrumado.

```animacao
foto-e-camera
```

## Os dois tipos

| | Tipo 1 | Tipo 2 |
| --- | --- | --- |
| Pergunta | os controles existem e fazem sentido? | funcionaram durante todo o período? |
| Olha | um dia | em geral, de 3 a 12 meses |
| Prova | desenho e documento | amostras: 25 desligamentos, 12 restaurações |
| Vale para | começar | quem leva a sério |

Peça o Tipo 2. Aceite o Tipo 1 de quem está no primeiro ano e diz quando sai o outro.

## Os cinco assuntos

| Critério | Trata de | |
| --- | --- | --- |
| **Segurança** | acesso, mudanças, vigilância, riscos | sempre |
| Disponibilidade | ficar no ar, recuperar | se você promete isso |
| Confidencialidade | dados do negócio | se guarda segredos dos clientes |
| Integridade do processamento | contas certas | pagamentos, cálculos |
| Privacidade | dados pessoais | menos comum |

Quem escolhe é a **empresa auditada**. Um SOC 2 só de segurança nada diz sobre ficar no ar.

## SOC 2 ou ISO?

| | SOC 2 | ISO 27001 |
| --- | --- | --- |
| Resultado | relatório longo, sob sigilo | certificado de uma página |
| Mostra os testes? | sim, um por um | não |
| Onde pedem mais | Estados Unidos | resto do mundo |
| Prazo | renova todo ano | 3 anos, com visitas |

Boa parte do trabalho serve para os dois. Escolha pelo **cliente**.

## Ler um SOC 2 em vinte minutos

Você é a escola, e o fornecedor do portal mandou 90 páginas. Quatro perguntas:

1. **De quando a quando?** Se o período acabou há dez meses, peça a carta que cobre o intervalo (*bridge letter*).
2. **Qual a opinião do auditor?** “Sem ressalvas” (*unqualified*) é a boa. “Com ressalva” (*qualified*) tem história para contar.
3. **Quais exceções?** Na tabela de testes, procure onde o resultado **não** foi “sem exceções”, e leia a resposta da empresa.
4. **O que ficou para mim?** A lista de controles do cliente (*CUECs*). Exemplo: “o cliente deve remover o acesso de quem sai”.

A quarta é a mais ignorada. O relatório está perfeito **supondo** que você faça a sua parte.

Um resumo, que cabe na ficha do [fornecedor](/conceitos/risco-de-fornecedores):

```text ficha-soc2.md
FORNECEDOR   Portal Fácil (inventado)          Lido por: Eva, 2026-12-30
Tipo         2, período 2025-10-01 a 2026-09-30      Critérios: segurança, disponibilidade
Opinião      sem ressalvas
Exceções     2 de 25 desligamentos levaram mais de 24 h. Resposta: aviso automático
             desde julho. Aceitamos; conferir no próximo.
Fora do relatório  o serviço de envio de mensagens (é de outro fornecedor)
Nossa parte  segundo fator para a secretaria; revisar contas a cada trimestre
Próximo      pedir em janeiro de 2028
```

## Se quem precisa é você

**O primeiro ano**

```fluxo
escolher | só segurança; o serviço que o cliente usa
comparar | o que falta em relação aos critérios
consertar | três a seis meses
Tipo 1 | opcional, para mostrar que começou
Tipo 2 | três a seis meses de observação, depois o relatório
```

Existem programas que colhem provas sozinhos, ligados à nuvem e ao repositório. Ajudam bastante, e não substituem os hábitos: eles provam que o controle falhou, com a mesma facilidade.

## O que vem aí

Os critérios em uso são os de 2017, com pontos de atenção revistos em 2022. Em outubro de 2026, a AICPA abriu para comentários uma proposta de revisão, com itens sobre inteligência artificial. Até ser aprovada, valem os atuais.

- [ ] Tipo, período e opinião conferidos
- [ ] Exceções lidas e respondidas
- [ ] A parte do cliente virou tarefa
- [ ] O serviço que uso está **dentro** do relatório
- [ ] Data marcada para o próximo

> [!nao] “Somos certificados SOC 2”
>
> Não existe certificado. Quem fala assim talvez não tenha lido o próprio relatório. Peça o documento, assinado pelo auditor, sob sigilo.

> [!atencao] Pergunte antes de investir
>
> O cliente aceitaria um questionário bem respondido, com provas, neste primeiro ano? Muitas vezes, sim. E você ganha doze meses.

## Fontes

- [Critérios da AICPA](https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2)
