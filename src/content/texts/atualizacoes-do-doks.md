> [!definicao]
>
> O Kubernetes lança versões novas o ano todo. No DOKS, a **correção** (1.36.1 para 1.36.2) pode ser **automática**. A **versão menor** (1.36 para 1.37) você escolhe quando, desde que antes do **fim do suporte**.

> [!analogia] A reforma do hotel aberto
>
> O hotel troca os quartos **um andar por vez**. Antes de fechar um andar, já abriu outro novo, e os hóspedes se mudam com calma. Quem avisou “tenho bebê, preciso de alguém comigo” não é tirado do quarto sozinho. Esse aviso é o **PodDisruptionBudget**.

```animacao
reforma-do-hotel-digitalocean
```

## Prazos

Conferidos em 27/12/2026.

| Versão | Fim do suporte | Atualização obrigatória a partir de |
| --- | --- | --- |
| 1.35 | 28/02/2027 | 28/03/2027 |
| 1.36 | 28/06/2027 | 28/07/2027 |
| 1.37 | 28/10/2027 | 27/11/2027 |

A DigitalOcean avisa por e-mail 30 dias antes, 7 dias antes e na véspera.

## O que acontece na troca

**Uma atualização**

```fluxo
O plano de controle troca de versão: alguns minutos sem kubectl
Os seus contêineres seguem rodando
Nós novos são criados, até 10 por vez
Cada nó velho é esvaziado com respeito ao orçamento de interrupção
O nó velho é apagado
```

Criar os novos **antes** é o *surge upgrade*, ligado por padrão e sem custo extra. Ele precisa de folga no limite de Droplets da conta.

## Rodar

```bash
doctl kubernetes cluster get-upgrades quiosque
doctl kubernetes cluster upgrade quiosque --version latest
doctl kubernetes cluster get quiosque
```

É preciso passar por todas as correções da versão atual antes de subir para a próxima.

## Avisar que não pode ficar sem ninguém

```yaml orcamento.yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  minAvailable: 1
  selector:
    matchLabels:
      app: api
```

Lê-se: ao esvaziar um nó, deixe sempre ao menos um `api` de pé. Para isso funcionar, `api` precisa de **duas réplicas ou mais**.

O esvaziamento tem prazo. Depois de 15 minutos tentando, a plataforma apaga o contêiner; depois de 30, o nó.

## Antes de subir a versão menor

- Leia o que foi **removido** nela. Um manifesto com uma API antiga deixa de ser aceito.
- Rode o verificador do cluster (*cluster linter*) no painel e corrija os avisos.
- Confira se o que você instalou, como cert-manager e Argo CD, aceita a versão.
- Suba primeiro o cluster de testes e espere uns dias.

> [!sim] Automático para correções
>
> Ligue `auto_upgrade` com uma janela em horário calmo. São correções de segurança, e deixar para depois costuma virar “nunca”.

> [!nao] Orçamento impossível
>
> Uma réplica só, com `minAvailable: 1`, proíbe qualquer saída. A troca espera até estourar o prazo, e aí o contêiner cai de uma vez.

> [!atencao] O dado no disco do nó
>
> Nó é descartável. Tudo o que foi gravado nele, como `emptyDir` e `hostPath`, some na atualização. O que importa fica em [PVC](/conceitos/armazenamento-no-doks), no banco ou no Spaces.
