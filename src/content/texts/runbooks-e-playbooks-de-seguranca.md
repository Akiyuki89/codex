> [!definicao]
>
> Um **playbook** descreve como lidar com um **tipo de situação**: perguntas, decisões, quem chamar. Um **runbook** descreve como fazer **uma tarefa**: comandos, telas e como conferir. O primeiro aponta para vários do segundo.

> [!analogia] A cola do cantor
>
> O **cantor** sabe a música de cor. Mesmo assim, há uma folha grudada no chão do palco com a **primeira palavra** de cada verso. Com o coração disparado e vinte mil pessoas olhando, a memória **some**. A folha não ensina a cantar. Ela só impede que o susto **mande**. E está em letra **grande**, porque ninguém lê letra miúda no meio do refrão.

```animacao
cola-do-cantor-cy
```

## A diferença, com um exemplo

| Playbook “conta invadida” | Runbook “encerrar sessões” |
| --- | --- |
| Quando usar e quando não usar | O que precisa estar aberto |
| O que perguntar primeiro | Passo 1, passo 2, passo 3 |
| Quem decide bloquear a diretora | Como conferir que funcionou |
| Quando chamar o jurídico | O que fazer se deu erro |

## Um playbook que cabe em uma página

```text playbook-conta-invadida.md
QUANDO USAR   Login que a pessoa não reconhece, ou regra de e-mail estranha
NÃO USAR      Senha esquecida, celular perdido sem sinal de uso

DECIDE        Plantonista bloqueia QUALQUER conta sem pedir licença
              Contas de administrador: bloqueia e avisa a Marta

1. Ligar para a pessoa, pelo telefone do cadastro
2. Encerrar sessões e bloquear ............. runbook R-03
3. Guardar os logs de 30 dias .............. runbook R-07
4. Procurar o que foi feito: regras, senhas, aparelhos novos
5. Dados pessoais foram vistos? Chamar o encarregado NA HORA
6. Devolver o acesso ....................... runbook R-04

FECHAR QUANDO a origem é conhecida e nada ficou para trás
```

A linha **DECIDE** é a mais valiosa. Às três da manhã, dúvida sobre autoridade custa mais do que dúvida técnica.

## E um runbook

```text R-03-encerrar-sessoes.md
ANTES   Anote a hora. Guarde a lista de sessões abertas (R-07).
1       Painel de contas > pessoa > "Encerrar todas as sessões"
2       "Bloquear entrada" > motivo: número do caso
3       CONFIRA: tente abrir o portal com a sessão de teste. Deve pedir login.
4       CONFIRA: a lista de sessões está vazia.
DEU ERRO?  Servidor de identidade fora: ligar para Leo, ramal 21
DESFAZER   "Permitir entrada". Só depois do R-04.
```

Todo passo que muda algo tem um **CONFIRA**. E existe um **DESFAZER**.

## Os cinco primeiros

- [ ] Conta invadida
- [ ] Programa malicioso em um computador
- [ ] E-mail suspeito relatado
- [ ] Aparelho perdido ou roubado
- [ ] Dado pessoal enviado para o lugar errado

## Testar é parte de escrever

**Uma tarde por mês**

```fluxo
Sorteie um playbook
Dê a quem NÃO escreveu
Observe em silêncio
Anote onde a pessoa parou
Corrija o texto hoje
```

Se a pessoa precisou perguntar, o texto é que falhou.

> [!atencao] Imprima os principais
> No dia do ataque, o sistema onde moram os playbooks pode estar fora do ar. Uma pasta de papel, com os telefones, resolve.

> [!nao] Escrever vinte páginas
>
> Ninguém lê um livro no susto. Se passou de uma página, provavelmente são dois playbooks, ou há runbooks misturados no meio.

> [!atencao] Automatize só o que já funciona à mão
>
> Um passo que a equipe executa bem há meses é um bom candidato a virar botão. Automatizar algo confuso produz confusão **mais rápido**.
