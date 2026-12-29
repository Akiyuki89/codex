> [!definicao]
>
> **Modelagem de ameaças** é olhar para o desenho de um sistema e perguntar, com método, **o que pode dar errado**. O **STRIDE** é uma lista de seis tipos de problema, criada na Microsoft, que ajuda a não esquecer nenhum.

> [!analogia] O piquenique no parque
>
> Na véspera do **piquenique**, a família senta e pergunta: o que vamos fazer? O que pode **estragar** o dia? Chuva, formiga, alguém se perder. O que fazemos com cada um? Toalha extra, pote fechado, ponto de encontro. Ninguém cancela o passeio por isso. E, na volta, a pergunta que quase todos esquecem: **deu certo?**

```animacao
piquenique-no-parque-cy
```

## As quatro perguntas

O [Threat Modeling Manifesto](https://www.threatmodelingmanifesto.org/) resume o trabalho inteiro:

**O método**

```fluxo
No que estamos trabalhando?
O que pode dar errado?
O que vamos fazer a respeito?
Fizemos um bom trabalho?
```

## As seis letras

| Letra | Em português | Fere | Pergunta |
| --- | --- | --- | --- |
| **S**poofing | Falsificar identidade | Autenticação | Alguém pode se passar por outro? |
| **T**ampering | Adulterar | Integridade | Alguém pode mudar isto? |
| **R**epudiation | Negar o que fez | Prova | Se negarem, eu consigo mostrar? |
| **I**nformation disclosure | Vazar | Confidencialidade | Alguém vê o que não devia? |
| **D**enial of service | Derrubar | Disponibilidade | Dá para parar isto? |
| **E**levation of privilege | Ganhar poder | Autorização | Alguém consegue fazer mais do que pode? |

## Exercício: “lançar nota”

Fazemos juntos, para **uma** função do portal. Uma função por vez cabe em uma hora.

### 1. No que estamos trabalhando

O professor abre o portal, escolhe a turma e grava a nota. O pedido passa pelo Nginx, chega à API e vai ao banco. A família recebe um e-mail avisando. O desenho completo está em [Desenhar o caminho dos dados](/conceitos/desenhar-o-caminho-dos-dados).

| Ativo | Por que importa | Prioridade |
| --- | --- | --- |
| A nota | Decide aprovação | Integridade |
| A conta do professor | Abre a gravação | Confidencialidade |
| O registro de quem lançou | Resolve disputas | Integridade |
| O portal na semana de fechamento | Prazo do conselho | Disponibilidade |

### 2. O que pode dar errado

| # | Tipo | Ameaça | Onde |
| --- | --- | --- | --- |
| 1 | S | Usar a conta de um professor com senha vazada em outro site | Login |
| 2 | S | Outro programa da rede chamar a API fingindo ser o Nginx | Nginx → API |
| 3 | T | Mudar a nota de um aluno de outra turma, trocando o número no pedido | API |
| 4 | R | “Eu não lancei essa nota” | Registro |
| 5 | I | O e-mail à família mostrar a nota a quem lê a tela bloqueada | E-mail |
| 6 | D | Todos lançarem na última noite, e o portal cair | API e banco |
| 7 | E | Um aluno chamar a rota de lançamento direto | API |

### 3. O que vamos fazer

| # | Controle | Dono | Como saber que funciona |
| --- | --- | --- | --- |
| 1 | [Passkey](/conceitos/mfa-e-passkeys) para professores | Infraestrutura | Login só com senha é recusado |
| 2 | mTLS entre Nginx e API | Infraestrutura | Pedido sem certificado é recusado |
| 3 | Conferir na API se a turma é **deste** professor | Desenvolvimento | Teste com turma alheia dá 404 |
| 4 | [Trilha](/conceitos/assinatura-digital) com valor antigo e novo, em outra máquina | Desenvolvimento | Apagar uma linha gera alerta |
| 5 | E-mail diz só “há nota nova”, com link | Secretaria | Leitura do modelo |
| 6 | Teste de carga e prazo por série | Coordenação | 300 lançamentos por minuto |
| 7 | Papel conferido na API, negando por padrão | Desenvolvimento | Teste com conta de aluno dá 403 |

Repare no item 6: o controle mais barato é **mudar o prazo**. Nem toda resposta é técnica.

### 4. Fizemos um bom trabalho?

Falta uma ameaça, e fica para você: o professor deixa a sala com a **sessão aberta**. Que letra é? Qual controle? Quem é o dono?

---

## Quando fazer

| Momento | Tamanho |
| --- | --- |
| Função nova que mexe em dado ou dinheiro | Uma hora, só dela |
| Integração com outra empresa | Uma hora, com alguém de lá |
| Depois de um incidente | Meia hora: por que não estava na lista? |
| Troca de cor de botão | Não precisa |

Convide quem **usa** o sistema. A frase “na prática, a gente empresta a senha quando alguém falta” vale mais do que dez ferramentas.

- [ ] Existe um desenho, mesmo feito à mão
- [ ] Toda ameaça tem resposta, nem que seja “aceita por fulano”
- [ ] Os controles viraram tarefas, com teste
- [ ] O arquivo mora junto do código

> [!nao] Encher a planilha com cem ameaças
>
> Uma lista enorme cansa, e ninguém volta a ela. Dez ameaças com dono e teste protegem mais. Pare quando as novas começarem a ser variações das antigas.

> [!atencao] STRIDE não vê tudo
>
> Ele pensa em **segurança**. Não pergunta se você **precisava** coletar aquele dado, nem se a função pode ser usada para perseguir alguém. Some as perguntas da [LGPD](/conceitos/lgpd) e uma de bom senso: “como alguém poderia usar isto para machucar outra pessoa?”
