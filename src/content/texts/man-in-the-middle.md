> [!definicao]
>
> No ***man-in-the-middle*** (MITM), alguém se coloca **entre** duas partes que acham estar falando direto uma com a outra. Pode só ler, pode alterar, pode fingir ser cada uma. O ATT&CK chama de *adversary-in-the-middle*, técnica **T1557**.

> [!analogia] O vizinho que leva e traz recados
>
> Você e sua prima só se falam por ele. Ele ouve, ajeita uma palavra aqui e outra ali, e entrega sorrindo. Os dois lados acham a conversa normal. A verdade só aparece quando vocês combinam uma pergunta que ele não sabe responder.

```animacao
vizinho-leva-e-traz
```

## Como alguém chega ao meio

| Lugar | De que jeito |
| --- | --- |
| rede local | [ARP ou DNS adulterados](/conceitos/envenenamento-de-dns-e-arp) |
| Wi-Fi | [ponto de acesso falso](/conceitos/pontos-de-acesso-wi-fi-falsos) |
| roteador | invadido, com DNS trocado |
| o próprio computador | certificado estranho instalado |
| um site espelho | a pessoa abre um link e conversa com uma cópia que repassa tudo |

O último é o mais usado hoje. Dispensa estar na mesma rede.

## O certificado é a pergunta combinada

O TLS faz duas coisas: **cifra** e **prova quem é o outro lado**. Sem a segunda, você teria uma conversa secreta com a pessoa errada. Vamos ver a prova funcionando, com dois servidores locais. Um tem o certificado assinado pela autoridade da escola. O outro diz ter o mesmo nome, com um certificado que fez para si.

```text saída
servidor verdadeiro  conectou, código 200
alguém no meio       curl: (60) SSL certificate problem: self-signed certificate
no meio, com -k      conectou, código 200
```

O nome no certificado falso está **certo**. O que falta é a assinatura de alguém em quem o cliente confia. E a terceira linha é a mais importante da página: com `-k`, o `curl` aceita o impostor **sem dizer nada**. A conversa fica cifrada, com a pessoa errada.

## Os jeitos de estragar

Quase todo MITM que funciona contra TLS passa por alguém que desligou a conferência:

| Onde | O que procurar |
| --- | --- |
| scripts | `curl -k`, `wget --no-check-certificate` |
| Python | `verify=False` |
| Node | `NODE_TLS_REJECT_UNAUTHORIZED=0`, `rejectUnauthorized: false` |
| Java | `TrustManager` que aceita tudo |
| celular | aplicativo que ignora erro de certificado |
| pessoas | “clica em avançado, prosseguir” |

O certo, com autoridade interna, é **ensinar** o programa a confiar nela, como o `--cacert` fez acima.

```bash
grep -rnE 'curl .*(-k|--insecure)|verify=False|REJECT_UNAUTHORIZED' scripts/
```

## A primeira visita

Quem digita só o endereço pode começar por HTTP, sem cifra, e ali o meio pode agir. O **HSTS** diz ao navegador: “neste site, só HTTPS, por um ano”. Com HSTS ativo, some até o botão de prosseguir em caso de erro. Veja a [cola de cabeçalhos](/conceitos/cheat-sheet-de-cabecalhos-e-configuracoes-seguras).

## O site espelho

A pessoa abre um link, vê a tela de entrada verdadeira, repassada em tempo real, digita a senha **e o código** do celular. Quem está no meio fica com a sessão pronta.

O certificado não ajuda, porque o espelho tem um certificado válido **para o endereço dele**. O que resolve:

- **passkey ou chave física**, que assina o endereço que está vendo. No espelho, não há assinatura que sirva;
- **sessão presa ao aparelho**;
- conferir entradas de [lugar ou aparelho inédito](/conceitos/detectar-uma-conta-invadida).

## Além da web

- **SSH**: na primeira conexão ele mostra a impressão digital do servidor. “A identificação mudou” depois disso é alarme até explicação. Publique as impressões, ou use certificados de SSH.
- **E-mail entre servidores**: MTA-STS exige TLS conferido.
- **Entre serviços**: [mTLS](/conceitos/mtls), em que os dois lados provam quem são.

## Reconhecer

- avisos de certificado relatados por várias pessoas, no mesmo lugar;
- certificado do seu domínio que você não pediu, nos registros públicos de transparência;
- o endereço físico do roteador mudou;
- a mesma sessão em dois lugares ao mesmo tempo.

- [ ] HTTPS em tudo, com HSTS.
- [ ] Busca por conferência desligada, no código e nos scripts.
- [ ] Autoridade interna instalada, e não ignorada.
- [ ] Passkey nas contas importantes.
- [ ] Equipe sabe que aviso de certificado se **relata**.

> [!nao] Dois servidores meus
>
> A demonstração rodou só em `127.0.0.1`, com certificados de teste. Não mostro como interceptar a conversa de outras pessoas, o que é crime.

> [!atencao] Uma busca de cinco minutos
>
> Rode o `grep` acima nos repositórios da escola. Quase sempre aparece um `verify=False` com o comentário “tirar depois”.

## Fontes

- [ATT&CK T1557](https://attack.mitre.org/techniques/T1557/)
- [OWASP: proteção da camada de transporte](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html)
- [curl: conferência de certificados](https://curl.se/docs/sslcerts.html)
