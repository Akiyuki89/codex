> [!definicao]
>
> O **Suricata** lê o tráfego e compara com **regras**. Cada regra descreve, em uma linha, **onde** olhar e **o que** procurar, e diz se é para avisar ou barrar.

> [!analogia] O cão farejador do aeroporto
>
> O **cão farejador** não abre malas. Ele foi treinado em **um cheiro**. Passa por mil malas, senta ao lado de **uma**, e o guarda olha. Se o treino foi com “cheiro de comida”, ele senta em **todas**. Se foi com um único sanduíche, só acha **aquele**. E, antes de ir para o aeroporto, treinou em uma sala com malas **preparadas**: algumas com o cheiro, outras **sem**.

```animacao
cao-farejador-cy
```

## Anatomia

```text lab.rules
alert http any any -> any any (msg:"LAB pasta de administração procurada"; flow:established,to_server; http.uri; content:"/admin"; startswith; sid:1000001; rev:1;)
alert http any any -> any any (msg:"LAB muitas páginas inexistentes"; flow:established,to_client; http.stat_code; content:"404"; threshold:type both, track by_dst, count 10, seconds 60; sid:1000002; rev:1;)
```

| Parte da primeira | Significa |
| --- | --- |
| `alert` | Avise. Seria `drop` para barrar, em modo IPS |
| `http` | Só conversa HTTP, em qualquer porta |
| `any any -> any any` | De qualquer lugar para qualquer lugar |
| `flow:established,to_server` | Conexão de verdade, no sentido do servidor |
| `http.uri; content:"/admin"; startswith` | O caminho pedido **começa** com `/admin` |
| `sid` e `rev` | O número e a versão da regra |

A segunda conta: dez respostas **404** para o mesmo cliente em 60 segundos geram **um** alerta. Alguém procurando páginas às cegas costuma deixar esse rastro.

Números de `1000000` a `1999999` são reservados para regras locais. Assim, a sua não bate com as públicas.

## Fabricar o tráfego e testar

Em `127.0.0.1`, subimos um servidor web simples, gravamos o tráfego e fizemos 16 pedidos: um normal, um a `/admin/` e 14 a páginas que não existem. Depois, o Suricata leu a gravação:

```bash
suricata -T -S lab.rules -l saida            # a regra está bem escrita?
suricata -r captura.pcap -S lab.rules -l saida
```

O resultado, tirado do `eve.json`:

```text saída
"04:13:38" "127.0.0.1" 1000001 "LAB pasta de administração procurada"  "/admin/"
"04:13:38" "127.0.0.1" 1000002 "LAB muitas páginas inexistentes"       "/pagina-1"

      2 alert
     16 http
```

Dezesseis conversas, **dois** alertas. Sem o limite da segunda regra, seriam quinze só para os 404.

## O teste ao contrário

Uma regra que dispara no que deve é metade do trabalho. Rode também contra uma hora de tráfego **normal** da sua rede, e conte. Se tocar 300 vezes, ela não está pronta.

**Antes de ligar**

```fluxo
Escreva
suricata -T
Captura que deve disparar
Captura normal: quantas vezes?
Ajuste e aumente o rev
Ligue como aviso
```

## Escrever para durar

| Frágil | Melhor |
| --- | --- |
| `content:"/admin"` solto no pacote | `http.uri; content:"/admin"; startswith` |
| Um endereço fixo | O **comportamento** do pedido |
| `any any` nos dois lados | `$EXTERNAL_NET any -> $HOME_NET any` |
| Sem limite | `threshold` por origem |

No laboratório usamos `any` porque tudo era local. Na sua rede, defina `HOME_NET` no arquivo de configuração. É o ajuste que mais corta ruído.

## Com tráfego cifrado

Regras de `http.uri` só enxergam HTTP **aberto**. Com TLS, sobram outros campos, como `tls.sni`, `tls.cert_issuer` e `dns.query`. Para ver o caminho pedido, ponha o sensor **depois** do ponto em que o TLS termina, entre o proxy e o servidor.

- [ ] `HOME_NET` descreve a minha rede
- [ ] Regras locais em arquivo próprio, no Git
- [ ] Cada uma tem as duas capturas de teste guardadas
- [ ] As regras públicas se atualizam, e revejo as que desliguei
- [ ] Capturas de teste não têm dado de ninguém

A [documentação das regras](https://docs.suricata.io/en/latest/rules/index.html) lista todos os campos.

> [!nao] Procurar uma palavra curta no pacote inteiro
>
> `content:"admin"` casa com uma imagem, com um texto de aula e com o nome de alguém. Diga **em que campo** e **em que posição**, sempre.

> [!atencao] Regra pesada deixa passar pacote
>
> Expressões regulares sem um `content` antes obrigam a examinar tudo. Com o sensor sobrecarregado, pacotes são descartados sem análise. Acompanhe `capture.kernel_drops` nas estatísticas.
