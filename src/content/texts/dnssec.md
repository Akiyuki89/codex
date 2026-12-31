> [!definicao]
>
> **DNSSEC** é um conjunto de assinaturas digitais no DNS. Com ele, quem recebe a resposta consegue conferir que ela veio do dono do domínio e não foi alterada.

> [!analogia] O lacre do remédio
>
> Você compra a caixa na farmácia. O **lacre** intacto prova que ninguém trocou os comprimidos no caminho. E como saber se o lacre é legítimo? O **desenho dele** está publicado no site do fabricante.

```animacao
lacre-do-remedio-cloudflare
```

## O ataque que ele evita

O DNS nasceu nos anos 1980, sem assinatura. Se um golpista consegue enfiar uma resposta falsa na memória de um resolvedor, o visitante digita o endereço certo do banco e cai no site errado. O truque tem nome: [envenenamento de DNS](/conceitos/envenenamento-de-dns-e-arp).

Com DNSSEC, o resolvedor que confere assinaturas joga a resposta falsa fora.

## A corrente de confiança

| Elo | Quem assina | Na analogia |
| --- | --- | --- |
| A raiz da internet | Assina o `.br` | O órgão de saúde |
| O `.br` | Guarda o registro **DS** do seu domínio | O site do fabricante, com o desenho do lacre |
| O seu domínio | A Cloudflare assina cada resposta | O lacre na caixa |

O **DS** é um resumo da sua chave, guardado no andar de cima. Sem ele, ninguém confere nada, e a assinatura fica sem uso.

## Vendo uma assinatura

```bash
dig +short DS cloudflare.com
```

```text o desenho do lacre, guardado no .com
2371 13 2 32996839A6D808AFE3EB4A795A0E6A7A39A76FC52FF228B22B76F6D6 3826F2B9
```

O segundo número, `13`, é o tipo de assinatura que a Cloudflare usa: *ECDSA P-256 com SHA-256*. Alguns registradores mostram o nome comprido no lugar do número.

Agora, a resposta conferida:

```bash
dig cloudflare.com @1.1.1.1 +dnssec
```

```text a linha que interessa
;; flags: qr rd ra ad
```

Procure as letras **`ad`**, de *authenticated data*: o resolvedor conferiu a assinatura e ela bateu.

## Ligar na Cloudflare

**Domínio comprado em outro lugar**

```fluxo
A zona precisa estar Active
Abra DNS, Settings
Em DNSSEC, selecione Enable DNSSEC
Copie os dados do DS que aparecem
Entre no registrador e cole no campo DS
Espere até a Cloudflare mostrar que está ativo
```

Se o domínio foi comprado na [própria Cloudflare](/conceitos/registrar-dominio-na-cloudflare), ela cuida dos dois lados e basta ligar. No Registro.br, o campo se chama DNSSEC, na área de DNS do domínio.

## Desligar, na ordem inversa

A queda mais comum acontece na **mudança de provedor**:

```ramos
O que acontece?
DS antigo no registrador e nameserver novo -> As assinaturas não batem. O site some
DS retirado antes, com um dia de espera -> Ninguém confere nada. O site segue no ar
DS novo colocado depois da troca -> Protegido de novo
```

A regra que cabe em um bilhete: **tire o DS, espere um dia, troque, ligue de novo**.

## Sintomas

- Funciona em algumas redes e em outras não. Só os resolvedores que conferem assinatura recusam.
- O `dig` responde `status: SERVFAIL`.
- Com `dig +cd exemplo.com.br`, que pede para **não conferir**, a resposta aparece. Se é assim, o problema é o DNSSEC.

> [!nao] Ligar o DNSSEC no meio da migração
>
> Uma mudança por vez. Primeiro o domínio ativo e estável, depois a assinatura.

> [!atencao] Ele não esconde nada
>
> DNSSEC prova que a resposta é verdadeira. Quem está no caminho continua vendo o que você perguntou. Para esconder a pergunta existe o DNS criptografado, no artigo [1.1.1.1](/conceitos/dns-1-1-1-1).
