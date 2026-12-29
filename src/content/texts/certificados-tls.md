> [!definicao]
>
> Um **certificado** é um documento digital que liga um **domínio** a uma **chave pública**. Quem assina embaixo é uma **autoridade certificadora**, a **AC**, em que o seu navegador ou sistema já confia.

> [!analogia] A carteirinha da meia-entrada
>
> Na bilheteria do cinema, a atendente não conhece você. Ela conhece **quem emitiu** a carteirinha. Então confere três coisas: o **nome** bate com o seu, está **na validade**, e a entidade é **reconhecida**. Se a carteirinha foi feita em casa, pode estar linda: não vale. E, se você mostra a da escola, mas a atendente não sabe quem reconhece aquela escola, falta uma **folha** no meio.

```animacao
carteirinha-da-meia-cy
```

## Ler um certificado

```bash
openssl s_client -connect portal.escola.example:443 -servername portal.escola.example </dev/null 2>/dev/null |
  openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```

```text
subject=CN=portal.escola.example
issuer=O=Escola Exemplo, CN=AC Intermediaria de Teste
notBefore=Dec 28 00:00:00 2026 GMT
notAfter=Mar 28 00:00:00 2027 GMT
X509v3 Subject Alternative Name:
    DNS:portal.escola.example, DNS:api.escola.example
```

Os nomes que valem são os do **Subject Alternative Name**. Os navegadores ignoram o `CN`.

## A corrente de confiança

A raiz fica guardada, desligada da rede. Ela assina uma **intermediária**, que assina os sites:

```text openssl s_client (resumido)
Certificate chain
 0 s:CN=portal.escola.example
   i:O=Escola Exemplo, CN=AC Intermediaria de Teste
 1 s:O=Escola Exemplo, CN=AC Intermediaria de Teste
   i:O=Escola Exemplo, CN=AC Raiz de Teste
Verify return code: 0 (ok)
```

`s` é de quem é o certificado, e `i` é quem assinou. O `i` de um é o `s` do próximo. O servidor envia o **0** e o **1**. A raiz não precisa vir: ela já tem de estar no computador de quem acessa.

## Os três erros que você vai encontrar

Montamos um site com cada defeito e pedimos com o `curl`:

| Defeito | Mensagem real | Conserto |
| --- | --- | --- |
| Vencido | `certificate has expired (10)` | Renovar e recarregar o servidor |
| Nome errado | `no alternative certificate subject name matches target hostname` | Emitir com o nome certo no SAN |
| Sem a intermediária | `unable to get local issuer certificate (20)` | Enviar a cadeia completa |

O terceiro engana. Alguns navegadores conseguem buscar ou lembrar a intermediária, e o site “funciona no meu computador”. Um aplicativo ou outro servidor falha. No Nginx, use o arquivo com a cadeia inteira, que o Certbot chama de `fullchain.pem`.

## O prazo está encolhendo

O [CA/Browser Forum](https://cabforum.org/), que reúne ACs e navegadores, aprovou um calendário para os certificados públicos:

| Emitido a partir de | Vale no máximo |
| --- | --- |
| 15 de março de 2026 | 200 dias |
| 15 de março de 2027 | 100 dias |
| 15 de março de 2029 | 47 dias |

A **Let's Encrypt**, gratuita, anunciou que passa de 90 para [64 dias em 10 de fevereiro de 2027 e 45 dias em 16 de fevereiro de 2028](https://letsencrypt.org/2025/12/02/from-90-to-45). Prazo curto limita o estrago de uma chave vazada. Também acaba com a renovação à mão: quem renova é um programa, pelo protocolo **ACME**. Um agendamento fixo de 60 em 60 dias, que hoje serve, vai deixar de servir.

E vigie por fora, porque a renovação automática também falha:

```bash
openssl s_client -connect portal.escola.example:443 -servername portal.escola.example </dev/null 2>/dev/null |
  openssl x509 -noout -checkend $((30*86400))
```

```text
Certificate will not expire
```

A saída é `0` se ele ainda vale daqui a 30 dias, e `1` se não. Pronto para um alerta.

## A falha: a chave que saiu de casa

**Modelo mental.** O certificado é público. O que prova a identidade é a **chave privada**. Quem tem uma cópia pode se passar pelo seu site.

**Como aparece.** Uma chave `.key` no repositório, em um backup aberto, em uma imagem de contêiner. E certificados do seu domínio que você não pediu. Toda AC pública registra o que emite nos diários abertos do **Certificate Transparency**, e há serviços que avisam a cada novo registro.

**Como corrigir:**

- [ ] Chave com permissão `600`, do root, fora do repositório
- [ ] Se vazou: gerar **outra** chave, emitir de novo e revogar o antigo
- [ ] Registro **CAA** no [DNS](/conceitos/dns), dizendo quais ACs podem emitir para o seu domínio
- [ ] Alerta de Certificate Transparency para os seus domínios

> [!nao] Ensinar as pessoas a clicar em “continuar mesmo assim”
>
> Se o sistema interno sempre mostra o aviso, ninguém vai estranhar no dia em que ele for verdadeiro. Crie uma AC interna e instale a raiz nas máquinas da empresa, com o mesmo cuidado que daria a uma chave mestra.

> [!atencao] Os diários também contam os seus planos
>
> Emitiu um certificado para `loja-nova.escola.example`? O nome ficou público na mesma hora. Não ponha segredo em nome de subdomínio, e não conte com um endereço de teste ser desconhecido.
