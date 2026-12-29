> [!definicao]
>
> **Ameaça** é algo que pode causar dano: uma pessoa, um programa, um raio. **Vulnerabilidade** é a fraqueza por onde ela entra. **Risco** é a combinação dos dois, com o estrago: qual a **chance** de acontecer, e **quanto dói**?

> [!analogia] O guarda-chuva furado
>
> A **chuva** é a ameaça, e você não manda nela. O **furo** no guarda-chuva é a vulnerabilidade, e esse dá para remendar. O **risco** depende do dia: com o caderno da prova na mão e o céu preto, é grande. No sertão, em agosto, com as mãos vazias, o mesmo furo quase não importa.

```animacao
guarda-chuva-furado-cy
```

## No portal da escola

| Ameaça | Vulnerabilidade | Impacto |
| --- | --- | --- |
| Alguém que tenta senhas vazadas de outros sites | Professor repete a senha, e não há segundo fator | Notas alteradas |
| Disco que queima | O backup nunca foi testado | Ano letivo perdido |
| Pressa em dia de matrícula | Preenchimento automático do e-mail | Lista de alunos na caixa errada |

Repare que só a primeira linha tem alguém **mal-intencionado**. Boa parte dos incidentes é acidente.

A mesma vulnerabilidade muda de risco conforme o lugar. Uma falha no servidor que atende a internet é urgente. A mesma, em uma máquina de laboratório sem rede, espera a próxima janela.

## Uma matriz que cabe em uma folha

Dê de 1 a 5 para a **chance** e para o **estrago**, e multiplique. O nosso exercício usou estas faixas: 12 ou mais é **alto**, de 6 a 11 é **médio**, e abaixo disso, **baixo**.

| Risco | Hoje | Resposta | Depois |
| --- | --- | --- | --- |
| Conta de professor invadida por senha repetida | 4 × 4 = **16, alto** | [Passkey](/conceitos/mfa-e-passkeys) obrigatória | 1 × 4 = 4, baixo |
| Lista de alunos no e-mail errado | 4 × 3 = **12, alto** | Enviar link com acesso controlado | 2 × 3 = 6, médio |
| Banco apagado sem backup testado | 2 × 5 = 10, médio | Cópia fora do ar e teste mensal | 2 × 2 = 4, baixo |
| Portal fora no dia da matrícula | 3 × 3 = 9, médio | Teste de carga e página de espera | 2 × 2 = 4, baixo |
| Página institucional pichada | 2 × 2 = 4, baixo | Aceitar, com backup | 4, baixo |

O que a coluna “Depois” mostra é o **risco residual**. Ele quase nunca chega a zero. Repare também que o controle age em lados diferentes: a passkey diminui a **chance**, e o backup diminui o **estrago**.

## Números que enganam

Multiplicar notas de 1 a 5 não é ciência exata. A conta serve para **ordenar a conversa**. Três cuidados:

- **Combine o que cada nota significa.** “Chance 4” pode ser “esperamos uma vez por ano”. Sem isso, cada um usa a sua régua.
- **Não confie só na multiplicação.** Um evento raro que fecha a escola (1 × 5) recebe a mesma nota de um aborrecimento frequente (5 × 1).
- **Gravidade não é risco.** A nota CVSS de uma falha mede a **gravidade técnica**. Falta saber se ela existe no seu ambiente, se está exposta e se já há gente explorando.

Para priorizar correções, faça nesta ordem:

**O que corrigir primeiro**

```fluxo
Está em uso no nosso ambiente?
Alguém de fora alcança?
Já está sendo explorada no mundo?
O que se perde se der errado?
Só então olhe a nota
```

## O registro que evita a frase “eu não sabia”

```text riscos.md
R-07   Conta de professor invadida por senha repetida
Dono:        coordenação pedagógica
Hoje:        4 x 4 = 16
Resposta:    reduzir, com passkey obrigatória
Até:         30/01/2027
Depois:      1 x 4 = 4
Aceito por:  direção, em 04/01/2027
Rever em:    06/2027, ou se houver incidente parecido
```

As quatro respostas possíveis, evitar, reduzir, transferir e aceitar, estão em [Gestão de riscos](/conceitos/risk-management).

- [ ] Cada risco tem **uma** pessoa responsável
- [ ] A escala está escrita, com exemplos
- [ ] Risco aceito tem assinatura e data para rever

> [!nao] Aceitar o risco dos outros
>
> “A gente aceita” dito pela TI não vale, se quem sofre é o aluno. Quem aceita precisa ter autoridade sobre a perda. E obrigação legal, como proteger dados pessoais, não se aceita descumprir.

> [!atencao] Lista parada envelhece
>
> Um sistema novo, uma mudança de equipe ou uma falha recém-divulgada mudam as notas. Reveja a lista a cada semestre e **depois de todo susto**. O susto é a melhor informação de graça que existe.
