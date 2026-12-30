> [!definicao]
>
> Uma **conta de e-mail invadida** é aquela que outra pessoa consegue usar. O estrago vai além das mensagens: o e-mail recebe o “esqueci minha senha” de quase tudo, e quem fala por ele tem a **confiança** dos colegas.

> [!analogia] O ladrão que copiou a chave
>
> Trocar a fechadura da frente é óbvio. Mas ele passou a tarde lá dentro. Deixou a **janela da lavanderia** destrancada, pediu ao porteiro para mandar as cartas a **outro endereço** e autorizou um “primo” na portaria. Fechadura nova, e tudo isso continua.

```animacao
janela-da-lavanderia
```

## As portas entreabertas

| Onde | O que o invasor faz | Sobrevive à troca de senha? |
| --- | --- | --- |
| **Sessões abertas** | continua logado | às vezes, sim |
| **Regras da caixa** | esconde ou apaga respostas | **sim** |
| **Encaminhamento** | recebe cópia de tudo | **sim** |
| **Aplicativos autorizados** | leem a caixa por um token | **sim** |
| **Segundo fator** | cadastra o celular dele | **sim** |
| **Recuperação** | troca telefone e e-mail reserva | **sim** |
| **Acesso delegado** | outra conta lê esta | **sim** |

## A ordem

1. **Bloquear** a conta. Dez minutos sem e-mail não matam ninguém.
2. **Copiar** os registros e as regras, antes de apagar.
3. **Encerrar** todas as sessões e tokens.
4. **Limpar** regras, encaminhamentos, aplicativos, segundo fator, recuperação.
5. **Senha nova**, feita em computador limpo, e segundo fator resistente a phishing.
6. **Religar**, com alerta nessa conta por 30 dias.

O passo 2 é o que as pessoas pulam. A regra que o invasor criou **conta** o que ele queria esconder.

## O que ele fez?

Os serviços de e-mail para empresas guardam um registro de auditoria. Um trecho, da conta da Lia:

```text auditoria.jsonl
{"hora":"2026-12-28T03:12:07-03:00","ip":"203.0.113.50","acao":"entrou"}
{"hora":"2026-12-28T03:14:40-03:00","ip":"203.0.113.50","acao":"criou regra","detalhe":"assunto contém 'boleto' ou 'suspeito': mover para Itens antigos"}
{"hora":"2026-12-28T03:16:02-03:00","ip":"203.0.113.50","acao":"criou encaminhamento","detalhe":"copia@example.net"}
{"hora":"2026-12-28T03:18:30-03:00","ip":"203.0.113.50","acao":"autorizou aplicativo","detalhe":"Leitor de PDF Rápido: ler toda a caixa"}
{"hora":"2026-12-28T03:21:10-03:00","ip":"203.0.113.50","acao":"pesquisou","detalhe":"boleto"}
{"hora":"2026-12-28T03:40:55-03:00","ip":"203.0.113.50","acao":"enviou","detalhe":"3 destinatários"}
{"hora":"2026-12-28T08:20:11-03:00","ip":"10.0.4.18","acao":"entrou"}
{"hora":"2026-12-28T08:52:00-03:00","ip":"10.0.4.2","acao":"senha trocada","detalhe":"pelo plantão"}
{"hora":"2026-12-28T09:30:18-03:00","ip":"198.51.100.7","acao":"leu","detalhe":"via Leitor de PDF Rápido"}
```

Olhe a última linha. São 9h30, a senha foi trocada às 8h52, e alguém **continua lendo**. O programa procura exatamente isso:

```py portas.py
import ipaddress
import json

NOSSA = ipaddress.ip_network("10.0.0.0/8")
PORTAS = {"criou regra", "criou encaminhamento", "autorizou aplicativo", "cadastrou segundo fator"}

troca = None
for linha in open("auditoria.jsonl"):
    e = json.loads(linha)
    de_fora = ipaddress.ip_address(e["ip"]) not in NOSSA
    if e["acao"] == "senha trocada":
        troca = e["hora"]
    if de_fora and e["acao"] in PORTAS:
        print("FECHAR    ", e["acao"], "->", e["detalhe"])
    if de_fora and e["acao"] == "enviou":
        print("AVISAR    ", e["detalhe"], "receberam mensagem dele")
    if de_fora and troca:
        print("AINDA ABERTO", e["hora"][11:16], e["acao"], e["detalhe"])
```

O resultado:

```text saída
FECHAR     criou regra -> assunto contém 'boleto' ou 'suspeito': mover para Itens antigos
FECHAR     criou encaminhamento -> copia@example.net
FECHAR     autorizou aplicativo -> Leitor de PDF Rápido: ler toda a caixa
AVISAR     3 destinatários receberam mensagem dele
AINDA ABERTO 09:30 leu via Leitor de PDF Rápido
```

Sem revogar o aplicativo, a troca de senha foi teatro.

## O golpe do boleto

A pesquisa por “boleto” entrega o plano. Este golpe tem nome, *business email compromise*: o invasor lê, espera uma conversa sobre pagamento e entra nela com **outros dados bancários**. Não há vírus nem link. Só uma mensagem no lugar certo.

A defesa principal **não** é de tecnologia:

- [ ] Mudança de conta bancária se confirma por **telefone**, no número antigo
- [ ] Pagamento acima de um valor precisa de **duas** pessoas
- [ ] Financeiro sabe que **pode** atrasar para conferir

Se um pagamento já saiu, ligue para o banco **agora**. Nas primeiras horas ainda pode dar para bloquear. No Pix, peça o Mecanismo Especial de Devolução.

## O alcance

- **Outras contas**: quais usam este e-mail para recuperar a senha?
- **Mensagens com senhas**: procure na caixa. Troque o que achar.
- **Dados pessoais** lidos ou copiados: chame o encarregado.
- **Destinatários**: avise por outro canal, com a mensagem exata que receberam.
- **Mesmo endereço, outras contas**: procure `203.0.113.50` em **todas** as caixas.

A última pergunta costuma transformar um caso em três.

## Prevenir

- Segundo fator resistente a phishing, como [passkeys](/conceitos/mfa-e-passkeys).
- Encaminhamento para fora **bloqueado** por padrão.
- Autorização de aplicativos só com aprovação.
- Alerta para regra nova que apaga ou esconde mensagens.

> [!nao] Culpar quem clicou
>
> Se a pessoa for humilhada, a próxima vai esconder. A Lia ligou às 8h45 dizendo “sumiram mensagens”. Agradeça em público: ela encurtou o incidente em semanas.

> [!atencao] Se for a sua, pessoal
>
> Mesma ordem: sair de todos os aparelhos, conferir filtros e encaminhamento, remover aplicativos, atualizar recuperação, trocar a senha, ligar a passkey. As telas de segurança do Google e da Microsoft mostram tudo isso.
