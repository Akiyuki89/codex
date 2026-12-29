> [!definicao]
>
> São três **referências** de segurança. A **ISO/IEC 27001** diz como **gerir** o assunto, e uma empresa pode ser certificada nela. O **NIST CSF** é um **mapa** de resultados. Os **CIS Controls** são uma **lista de ações**, em ordem de prioridade.

> [!analogia] O campeonato da escola
>
> Para organizar o **campeonato**, a escola precisa de três papéis. O **regulamento**, que diz quem decide, como se registra e como se corrige, e um **juiz de fora** que confere. O **mapa** do evento, com as áreas: inscrição, quadra, socorro, encerramento. E a **lista do dia**: encher a bola, marcar a quadra, levar água. Quem só tem o regulamento joga com a bola murcha.

```animacao
campeonato-da-escola-cy
```

## Lado a lado

| | ISO/IEC 27001:2022 | NIST CSF 2.0 | CIS Controls v8.1 |
| --- | --- | --- | --- |
| Pergunta | Como **gerimos** a segurança? | **Onde** estamos e aonde queremos ir? | O que **fazer** primeiro? |
| Formato | Requisitos de um sistema de gestão, o SGSI | 6 funções e 22 categorias | 18 controles e 153 ações |
| Certificado | Sim, por auditoria externa | Não | Não |
| Preço do texto | Pago | Gratuito | Gratuito, com cadastro |
| Bom para | Clientes que exigem prova | Conversar com a direção | Equipe pequena, começando |

## ISO/IEC 27001: a gestão

O coração da norma é um **ciclo**: entender o contexto, avaliar riscos, tratar, medir, corrigir, repetir. O **Anexo A** traz 93 controles de referência, em quatro temas:

| Tema | Controles | Exemplo |
| --- | --- | --- |
| Organizacionais | 37 | Classificação, fornecedores |
| Pessoas | 8 | Conscientização |
| Físicos | 14 | Entrada em áreas restritas |
| Tecnológicos | 34 | Backup, registro, código seguro |

Ninguém é obrigado a aplicar os 93. A organização escreve uma **Declaração de Aplicabilidade**: quais usa, quais não usa, e **por quê**. Em 2024, uma emenda acrescentou à norma a pergunta sobre mudanças climáticas no contexto da organização.

## NIST CSF 2.0: o mapa

A versão 2.0, de fevereiro de 2024, ganhou uma sexta função, **Governar**, que fica no centro e orienta as outras:

| Função | Pergunta | No portal da escola |
| --- | --- | --- |
| **Governar** | Quem decide, e com que regra? | Direção aprova a lista de riscos |
| **Identificar** | O que temos, e o que pode dar errado? | Inventário e STRIDE |
| **Proteger** | O que evita? | Passkey, papéis, treinamento |
| **Detectar** | Como percebemos? | Log central, alarme de teste |
| **Responder** | O que fazemos na hora? | Plano com nomes e telefones |
| **Recuperar** | Como voltamos? | Backup restaurado em teste |

Faça dois retratos: o **perfil atual** e o **perfil desejado**. A diferença entre eles é o plano do ano.

## CIS Controls v8.1: a lista de segunda-feira

As ações se dividem em três grupos. O primeiro, **IG1**, tem **56 ações** e é chamado de higiene essencial. Cabe em uma organização pequena. Os seis primeiros controles já mudam muita coisa:

- [ ] **1.** Lista de equipamentos
- [ ] **2.** Lista de programas
- [ ] **3.** Proteção dos dados
- [ ] **4.** Configuração segura
- [ ] **5.** Gestão de contas
- [ ] **6.** Gestão de acessos

Começa pelas **listas**. Não dá para proteger o computador que ninguém sabe que existe. Não confunda com os [CIS Benchmarks](/conceitos/cis-benchmarks), que são guias para configurar um produto específico.

## Como a escola usaria

**Sem se afogar em papel**

```fluxo
Mês 1: inventário e contas (CIS 1, 2, 5)
Mês 2: MFA, atualização e backup testado
Mês 3: retrato no CSF, em uma página, para a direção
Mês 6: o que falta do IG1
Depois: ISO 27001, se alguém precisar do certificado
```

Uma única ação conta nas três. “Desativar contas de quem saiu” está nos CIS Controls, na função Proteger do CSF e nos controles de acesso da ISO. Faça **uma vez**, guarde a evidência, e aponte para ela nos três lugares.

## Ler um certificado

Quando um fornecedor mostra o certificado ISO 27001, pergunte:

| Pergunta | Por quê |
| --- | --- |
| Qual é o **escopo**? | Pode cobrir só o escritório, e não o sistema que você usa |
| Quem certificou, e até quando? | O organismo deve ser acreditado |
| Posso ver a Declaração de Aplicabilidade? | Mostra o que ficou de fora |

## Fontes

- [NIST CSF 2.0](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf), texto completo
- [Lista dos CIS Controls](https://www.cisecurity.org/controls/cis-controls-list) e [grupos de implementação](https://www.cisecurity.org/controls/implementation-groups)
- [ISO/IEC 27001](https://www.iso.org/standard/27001), página oficial. No Brasil, a ABNT publica como ABNT NBR ISO/IEC 27001. O texto é pago, e aqui o descrevemos por fontes públicas

> [!nao] Implantar as três ao mesmo tempo
>
> O resultado são três planilhas e nenhuma proteção nova. Escolha **uma** para trabalhar e use as outras como tradução.

> [!atencao] Conforme não quer dizer seguro
>
> Uma auditoria olha uma amostra, em alguns dias do ano. Quem ataca olha todos os dias. Use a norma para criar **hábito**, e desconfie quando o papel está perfeito e ninguém sabe onde fica o backup.
