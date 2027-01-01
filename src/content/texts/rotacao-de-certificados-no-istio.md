> [!definicao]
>
> **Rotação** é trocar um certificado por outro antes de ele vencer. No Istio há três documentos com três prazos: o do pod, o da autoridade e o da raiz. O primeiro é automático. Os outros dois podem ser sua responsabilidade.

> [!analogia] Leite, extintor e escritura
>
> Em casa, o leite é trocado toda semana e ninguém marca na agenda. O **extintor vence em um ano**, e quase todo mundo esquece. A escritura dura décadas, e no dia de mudar é preciso ir ao cartório com calma. Três prazos, três cuidados.

```animacao
leite-e-extintor-istio
```

## Os três prazos

| Documento | Vale | Quem troca |
| --- | --- | --- |
| Do pod | 24 horas | O pilot-agent, na metade do prazo |
| Da raiz de fábrica | 10 anos | O istiod, sozinho |
| Da filial (`cacerts`) | O que você escolheu | **Você** |
| Da raiz da empresa | O que você escolheu | **Você**, com plano |

## Ver a troca acontecer

Doze horas é muito para esperar. Neste pod, pedimos um documento de **dois minutos**:

```bash
kubectl patch deployment site -p '{"spec":{"template":{"metadata":{"annotations":{
  "proxy.istio.io/config": "{\"proxyMetadata\":{\"SECRET_TTL\":\"2m\"}}"}}}}}'
```

```bash
for volta in 1 2 3; do
  istioctl proxy-config secret deploy/site | awk '$1=="default" {print $6, "até", $7}'
  sleep 65
done
```

```text número do documento e vencimento
1346cd0e668419bf... até 2026-12-31T18:17:40Z
45688fc0d58514a0... até 2026-12-31T18:18:41Z
ea30124d9413626f... até 2026-12-31T18:19:41Z
```

O número mudou a cada volta. E o pod?

```bash
kubectl get pods -l app=site
```

```text saída
NAME                   READY   STATUS    RESTARTS   AGE
site-5d855fdbd-zxjj7   2/2     Running   0          2m15s
```

Nenhum reinício. O Envoy recebe o documento novo pela conexão que já tem com o agente e usa nas próximas conversas. As conexões abertas seguem até terminar.

**O que acontece na metade do prazo**

```fluxo
O pilot-agent cria uma chave nova dentro do pod
Pede ao istiod uma assinatura
Entrega o par ao Envoy, sem reiniciar
Conexões novas usam o documento novo
```

Repare no aviso escondido aí: se o istiod ficar **fora do ar por doze horas**, os documentos começam a vencer. Ele pode parar por minutos sem problema, por um dia não.

## A filial: marque no calendário

Um teste para deixar na esteira de entrega: falhe se faltarem menos de 60 dias.

```bash
openssl x509 -in ca-cert.pem -noout -enddate -checkend $((60*24*3600))
```

```text saída
notAfter=Dec 30 18:17:55 2028 GMT
Certificate will not expire
```

O istiod também publica a contagem, em segundos, e ela vira [alerta](/conceitos/alertas-para-o-istio):

```bash
kubectl exec deploy/site -- curl -s istiod.istio-system:15014/metrics | grep -E '^citadel_server_(root|cert_chain).*seconds'
```

```text saída
citadel_server_root_cert_expiry_seconds 3.153534127924464e+08
```

Para trocar a filial, mantendo a mesma raiz, atualize o Secret `cacerts`. A documentação diz que o istiod vigia o arquivo e recarrega. Os pods recebem documentos da filial nova nas próximas renovações, e todos continuam se entendendo, porque a raiz é a mesma.

## A raiz: as duas ao mesmo tempo

Se você trocar a raiz de uma vez, metade dos pods não reconhece a outra metade. A saída é um tempo em que **todos aceitam as duas**:

**Troca de raiz em quatro passos**

```fluxo
1. root-cert.pem com a raiz velha E a nova, uma embaixo da outra; a velha ainda assina
2. Esperar todos os pods receberem a lista dupla
3. A filial assinada pela raiz nova passa a assinar
4. Quando todos tiverem documento novo, tirar a raiz velha da lista
```

Uma lista com duas raízes é um arquivo com dois blocos:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 \
  -keyout nova-key.pem -out nova.pem -subj "/O=Floricultura/CN=Raiz 2027" 2>/dev/null
cat root-cert.pem nova.pem > duas-raizes.pem
grep -c BEGIN duas-raizes.pem
```

```text saída
2
```

> [!nao] Encurtar demais o prazo
>
> Documentos de dez minutos parecem mais seguros, e fazem cada pod bater no istiod a cada cinco. Com milhares de pods é muita assinatura, e qualquer parada do istiod vira queda. O padrão de 24 horas é um bom equilíbrio.

> [!atencao] O do pod é automático, o resto é seu
>
> Doze horas é a troca normal dos pods. Vigie a validade da filial com teste e com alerta, e só troque a raiz com um período em que as duas valem.
